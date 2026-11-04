#!/usr/bin/env node
/**
 * Cloudflare Next deploy path: wrangler must target OpenNext Worker output
 * (not Vite SPA dist + single-page-application fallback).
 *
 * Optional --artifacts: also require `.open-next/worker.js` and
 * `.open-next/assets` from `opennextjs-cloudflare build`.
 */

import {existsSync, readFileSync, statSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const requireArtifacts = process.argv.includes('--artifacts');

/** Strip JSONC line/block comments enough for JSON.parse of wrangler.jsonc. */
function parseJsonc(text) {
	const withoutBlock = text.replace(/\/\*[\s\S]*?\*\//g, '');
	const withoutLine = withoutBlock.replace(/^\s*\/\/.*$/gm, '');
	return JSON.parse(withoutLine);
}

const wranglerPath = join(root, 'wrangler.jsonc');
if (!existsSync(wranglerPath)) {
	console.error('Cloudflare deploy path: missing wrangler.jsonc');
	process.exit(1);
}

/** @type {Record<string, unknown>} */
let config;
try {
	config = parseJsonc(readFileSync(wranglerPath, 'utf8'));
} catch (err) {
	console.error(`Cloudflare deploy path: failed to parse wrangler.jsonc: ${err}`);
	process.exit(1);
}

const errors = [];

const main = config.main;
if (main !== '.open-next/worker.js') {
	errors.push(`main must be ".open-next/worker.js" (got ${JSON.stringify(main ?? null)})`);
}

const assets = /** @type {Record<string, unknown> | undefined} */ (config.assets);
if (!assets || typeof assets !== 'object') {
	errors.push('assets must be an object pointing at OpenNext output');
} else {
	if (assets.directory !== '.open-next/assets') {
		errors.push(
			`assets.directory must be ".open-next/assets" (got ${JSON.stringify(assets.directory ?? null)})`,
		);
	}
	if (assets.binding !== 'ASSETS') {
		errors.push(`assets.binding must be "ASSETS" (got ${JSON.stringify(assets.binding ?? null)})`);
	}
	if (assets.not_found_handling === 'single-page-application') {
		errors.push(
			'assets.not_found_handling must not be "single-page-application" (SPA-only Workers Assets path)',
		);
	}
	if (assets.directory === 'dist') {
		errors.push('assets.directory must not be Vite SPA "dist"');
	}
}

const flags = /** @type {unknown} */ (config.compatibility_flags);
if (!Array.isArray(flags) || !flags.includes('nodejs_compat')) {
	errors.push('compatibility_flags must include "nodejs_compat"');
}

if (config.name !== 'docs') {
	errors.push(`name should remain "docs" for docs.comraid.io Worker continuity (got ${JSON.stringify(config.name ?? null)})`);
}

const openNextConfig = join(root, 'open-next.config.ts');
if (!existsSync(openNextConfig)) {
	errors.push('missing open-next.config.ts (OpenNext Cloudflare adapter config)');
}

const headersPath = join(root, 'public', '_headers');
if (!existsSync(headersPath)) {
	errors.push('missing public/_headers (OpenNext static asset cache headers)');
} else {
	const headers = readFileSync(headersPath, 'utf8');
	if (!headers.includes('/_next/static/*') || !headers.includes('Cache-Control')) {
		errors.push('public/_headers must cache /_next/static/* with Cache-Control');
	}
}

if (requireArtifacts) {
	const worker = join(root, '.open-next', 'worker.js');
	const assetsDir = join(root, '.open-next', 'assets');
	if (!existsSync(worker)) {
		errors.push('missing .open-next/worker.js — run `pnpm run build:cloudflare` first');
	}
	if (!existsSync(assetsDir) || !statSync(assetsDir).isDirectory()) {
		errors.push('missing .open-next/assets/ — run `pnpm run build:cloudflare` first');
	} else {
		const openapi = join(assetsDir, 'openapi.yaml');
		const logo = join(assetsDir, 'comraid-logo.png');
		if (!existsSync(openapi)) {
			errors.push('missing .open-next/assets/openapi.yaml (public OpenAPI must ship with adapter assets)');
		}
		if (!existsSync(logo)) {
			errors.push('missing .open-next/assets/comraid-logo.png (public logo must ship with adapter assets)');
		}
	}
}

if (errors.length > 0) {
	console.error('Cloudflare deploy path: failed');
	for (const e of errors) console.error(`  - ${e}`);
	process.exit(1);
}

console.log(
	requireArtifacts
		? 'Cloudflare deploy path: ok (wrangler OpenNext shape + build artifacts).'
		: 'Cloudflare deploy path: ok (wrangler OpenNext shape).',
);
