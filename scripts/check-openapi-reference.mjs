#!/usr/bin/env node
/**
 * Fail if any public OpenAPI operation is missing from the Fumadocs OpenAPI
 * Reference surface (same generation options as the shipping Next app).
 *
 * Also guards the shipping path: shared config must be wired into lib/openapi.ts
 * + lib/source.ts, and @scalar/api-reference-react must not ship on the Docs app.
 */

import {existsSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createOpenAPI} from 'fumadocs-openapi/server';
import {loader} from 'fumadocs-core/source';
import {resolveOpenapiPaths} from './resolve-server.mjs';
import {
	openapiPublicRelativePath,
	openapiReferenceSourceOptions,
	openapiSchemaId,
} from './openapi-reference-config.mjs';

const docsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const {publicPath, serverPath} = resolveOpenapiPaths();
const specPath =
	serverPath && existsSync(serverPath) ? serverPath : publicPath;

if (!existsSync(specPath)) {
	console.error('OpenAPI reference check: openapi.yaml missing.');
	process.exit(1);
}

if (!existsSync(publicPath)) {
	console.error(
		'OpenAPI reference check: docs/public/openapi.yaml missing (public fetch URL /openapi.yaml).',
	);
	process.exit(1);
}

/** @param {string} yaml */
function parseOpenAPIOperations(yaml) {
	const ops = new Set();
	let currentPath = null;
	let inPaths = false;
	for (const line of yaml.split('\n')) {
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

const expected = parseOpenAPIOperations(readFileSync(specPath, 'utf8'));
if (expected.size === 0) {
	console.error('OpenAPI reference check: no operations found in OpenAPI paths.');
	process.exit(1);
}

const openapi = createOpenAPI({
	input: {
		[openapiSchemaId]: publicPath,
	},
});
const openapiSource = await openapi.staticSource(openapiReferenceSourceOptions);
// Drop generated root meta so the hand-written hub meta (with `index`) can own
// `/reference/api` folder ordering — same filter as lib/openapi.ts.
const filteredSource = {
	files: openapiSource.files.filter(
		(file) => file.path !== `${openapiReferenceSourceOptions.baseDir}/meta.json`,
	),
};
const source = loader(
	{openapi: filteredSource},
	{baseUrl: '/', plugins: [openapi.loaderPlugin()]},
);

const covered = new Set();
const referenceUrls = [];
for (const page of source.getPages()) {
	if (page.type !== 'openapi') continue;
	referenceUrls.push(page.url);
	const props = page.data.getOpenAPIPageProps();
	for (const op of props.operations ?? []) {
		covered.add(`${String(op.method).toUpperCase()} ${op.path}`);
	}
}

const missing = [...expected].filter((op) => !covered.has(op)).sort();
const extra = [...covered].filter((op) => !expected.has(op)).sort();

if (missing.length > 0 || extra.length > 0) {
	if (missing.length > 0) {
		console.error(
			'OpenAPI reference check: public operations missing from Fumadocs Reference:',
		);
		for (const op of missing) console.error(`  - ${op}`);
	}
	if (extra.length > 0) {
		console.error(
			'OpenAPI reference check: Reference lists operations not in OpenAPI:',
		);
		for (const op of extra) console.error(`  - ${op}`);
	}
	process.exit(1);
}

// Shipping-path wiring: Next app must import the shared config (not a fork).
const openapiLibPath = join(docsRoot, 'lib', 'openapi.ts');
const sourceLibPath = join(docsRoot, 'lib', 'source.ts');
for (const path of [openapiLibPath, sourceLibPath]) {
	if (!existsSync(path)) {
		console.error(`OpenAPI reference check: missing ${path}`);
		process.exit(1);
	}
}
const openapiLib = readFileSync(openapiLibPath, 'utf8');
const sourceLib = readFileSync(sourceLibPath, 'utf8');
if (!openapiLib.includes('openapi-document.generated.json')) {
	console.error(
		'OpenAPI reference check: lib/openapi.ts must import the bundled openapi-document.generated.json (Workers have no filesystem; do not pass a file path)',
	);
	process.exit(1);
}
if (!openapiLib.includes('openapi-reference-config')) {
	console.error(
		'OpenAPI reference check: lib/openapi.ts must import scripts/openapi-reference-config.mjs',
	);
	process.exit(1);
}
if (!sourceLib.includes("from './openapi'") && !sourceLib.includes('from "./openapi"')) {
	console.error(
		'OpenAPI reference check: lib/source.ts must import the openapi server from ./openapi',
	);
	process.exit(1);
}
if (
	!sourceLib.includes('createOpenAPISource') &&
	!sourceLib.includes('staticSource')
) {
	console.error(
		'OpenAPI reference check: lib/source.ts must attach the OpenAPI source (createOpenAPISource / staticSource) to the loader',
	);
	process.exit(1);
}

// Scalar must not ship on the Docs (Fumadocs) dependency tree.
const pkg = JSON.parse(readFileSync(join(docsRoot, 'package.json'), 'utf8'));
const shippingDeps = {
	...(pkg.dependencies ?? {}),
	...(pkg.optionalDependencies ?? {}),
};
if (shippingDeps['@scalar/api-reference-react']) {
	console.error(
		'OpenAPI reference check: @scalar/api-reference-react must not be a shipping Docs dependency (use Fumadocs OpenAPI).',
	);
	process.exit(1);
}

// Public document path stays tool-friendly.
const expectedPublic = join(docsRoot, openapiPublicRelativePath);
if (resolve(publicPath) !== resolve(expectedPublic)) {
	console.error(
		`OpenAPI reference check: public OpenAPI path drifted (expected ${openapiPublicRelativePath}).`,
	);
	process.exit(1);
}

console.log(
	`OpenAPI reference check: ok (${expected.size} operations on Fumadocs Reference; sample ${referenceUrls[0] ?? 'n/a'}).`,
);
