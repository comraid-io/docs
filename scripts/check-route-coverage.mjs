#!/usr/bin/env node
/**
 * Route coverage: every public OpenAPI path+method must exist in the Go chi router,
 * and every public (non-dashboard, non-website) Go route should appear in OpenAPI.
 * Dashboard session routes and the Website's own form routes are not part of the
 * tenant API.
 */

import {existsSync, readFileSync} from 'node:fs';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {publicPath, serverPath, routerPath} = resolveOpenapiPaths();
const specPath =
	serverPath && existsSync(serverPath) ? serverPath : publicPath;

if (!existsSync(specPath)) {
	console.error('Route coverage: openapi.yaml missing');
	process.exit(1);
}
if (!routerPath || !existsSync(routerPath)) {
	console.log('Route coverage: standalone docs — server router not found; skip.');
	process.exit(0);
}

function parseOpenAPIPaths(yaml) {
	const lines = yaml.split('\n');
	const ops = new Set();
	let currentPath = null;
	let inPaths = false;
	for (const line of lines) {
		if (line === 'paths:') {
			inPaths = true;
			continue;
		}
		if (inPaths && /^[a-zA-Z]/.test(line) && !line.startsWith(' ')) {
			break;
		}
		if (!inPaths) continue;
		const pathMatch = line.match(/^  (\/[^\s:]+):/);
		if (pathMatch) {
			currentPath = pathMatch[1];
			continue;
		}
		const methodMatch = line.match(/^    (get|post|put|patch|delete):/);
		if (methodMatch && currentPath) {
			ops.add(`${methodMatch[1].toUpperCase()} ${currentPath}`);
		}
	}
	return ops;
}

/**
 * Walk Router() source with a stack of frame kinds:
 * - group: chi Group (no path prefix)
 * - route: chi Route(prefix) (adds path prefix)
 */
function parseGoPublicRoutes(src) {
	const start = src.indexOf('func (s *Server) Router() http.Handler {');
	if (start < 0) {
		throw new Error('Router() not found in server.go');
	}
	const rest = src.slice(start);
	const endMatch = rest.match(/\nfunc \(s \*Server\) [A-Za-z]/);
	const body = endMatch ? rest.slice(0, endMatch.index) : rest;

	const ops = new Set();
	/** @type {{kind: 'group'|'route', prefix: string}[]} */
	const stack = [];

	const currentPrefix = () => {
		let p = '';
		for (const frame of stack) {
			if (frame.kind === 'route') p = joinPath(p, frame.prefix);
		}
		return p;
	};

	const underDashboard = () => currentPrefix().startsWith('/dashboard');

	for (const raw of body.split('\n')) {
		const line = raw.trim();

		if (/^r\.Group\(func/.test(line)) {
			stack.push({kind: 'group', prefix: ''});
			continue;
		}

		const routeOpen = line.match(/^r\.Route\("([^"]+)",\s*func/);
		if (routeOpen) {
			stack.push({kind: 'route', prefix: routeOpen[1]});
			continue;
		}

		if (line === '})') {
			stack.pop();
			continue;
		}

		const mount = line.match(/^r\.(Get|Post|Put|Patch|Delete)\("([^"]+)"/);
		if (!mount) continue;

		const method = mount[1].toUpperCase();
		const full = joinPath(currentPrefix(), mount[2]);
		if (full.startsWith('/dashboard') || underDashboard()) continue;
		if (full.startsWith('/website/')) continue;
		// Operator-only Prometheus scrape endpoint (bearer token, 404 when unset); not tenant API.
		if (full === '/metrics') continue;
		ops.add(`${method} ${full}`);
	}

	return ops;
}

function joinPath(prefix, path) {
	if (!prefix) return path;
	if (path === '/') return prefix;
	if (prefix.endsWith('/')) return prefix.slice(0, -1) + path;
	return prefix + path;
}

const yaml = readFileSync(specPath, 'utf8');
const goSrc = readFileSync(routerPath, 'utf8');
const openapiOps = parseOpenAPIPaths(yaml);
const goOps = parseGoPublicRoutes(goSrc);

let failed = false;

for (const op of [...openapiOps].sort()) {
	if (!goOps.has(op)) {
		console.error(`Route coverage: OpenAPI has ${op} but Go public router does not`);
		failed = true;
	}
}

for (const op of [...goOps].sort()) {
	if (!openapiOps.has(op)) {
		console.error(`Route coverage: Go public router has ${op} but OpenAPI does not`);
		failed = true;
	}
}

if (failed) {
	console.error('\nOpenAPI paths:');
	[...openapiOps].sort().forEach((o) => console.error(`  ${o}`));
	console.error('\nGo public routes:');
	[...goOps].sort().forEach((o) => console.error(`  ${o}`));
	process.exit(1);
}

console.log(`Route coverage: OK (${openapiOps.size} public operations match).`);
