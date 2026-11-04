#!/usr/bin/env node
/**
 * Shipping path: Docs must ship only Fumadocs + Next — no Vite SPA / React Router
 * docs shell / Scalar on the maintained path.
 *
 * Asserts package scripts + direct deps, and that obsolete SPA entrypoints are gone.
 */

import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const docsRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(docsRoot, 'package.json'), 'utf8'));
const scripts = pkg.scripts ?? {};
const directDeps = {
	...(pkg.dependencies ?? {}),
	...(pkg.devDependencies ?? {}),
	...(pkg.optionalDependencies ?? {}),
};

/** @type {string[]} */
const errors = [];

function fail(msg) {
	errors.push(msg);
}

// Entry scripts must be Next-only.
for (const name of ['dev:vite', 'build:vite', 'preview:vite']) {
	if (scripts[name]) {
		fail(`package.json scripts must not include obsolete "${name}"`);
	}
}
if (typeof scripts.dev !== 'string' || !scripts.dev.includes('next')) {
	fail('package.json "dev" must run the Next/Fumadocs app');
}
if (typeof scripts['build:next'] !== 'string' || !scripts['build:next'].includes('next build')) {
	fail('package.json "build:next" must run next build');
}
if (typeof scripts.build !== 'string' || !scripts.build.includes('opennextjs-cloudflare build')) {
	fail('package.json "build" must run opennextjs-cloudflare build (Workers Builds deploys .open-next/)');
}
if (typeof scripts['check:all'] !== 'string') {
	fail('package.json must define check:all');
}

// Obsolete SPA / Scalar packages must not be direct dependencies.
for (const name of [
	'vite',
	'@vitejs/plugin-react',
	'@tailwindcss/vite',
	'react-router-dom',
	'@scalar/api-reference-react',
]) {
	if (directDeps[name]) {
		fail(`direct dependency "${name}" must not remain on the Docs shipping path`);
	}
}

// Vite SPA / SPA-host leftovers must be gone.
for (const rel of [
	'vite.config.ts',
	'index.html',
	'tsconfig.vite.json',
	'tsconfig.app.json',
	'tsconfig.node.json',
	'vercel.json',
	'src/main.tsx',
	'src/App.tsx',
	'src/site-pages',
]) {
	if (existsSync(join(docsRoot, rel))) {
		fail(`obsolete shipping-path leftover must be removed: ${rel}`);
	}
}

const agents = readFileSync(join(docsRoot, 'AGENTS.md'), 'utf8');
const readme = readFileSync(join(docsRoot, 'README.md'), 'utf8');

if (!/Fumadocs/i.test(agents) || !/Next\.js/i.test(agents)) {
	fail('AGENTS.md must describe the Fumadocs + Next.js Docs stack');
}
if (/temporary legacy Vite SPA/i.test(agents) || /dev:vite/.test(agents)) {
	fail('AGENTS.md must not document the legacy Vite SPA as part of the Docs stack');
}
if (!/sync:openapi/.test(agents) || !/check:all/.test(agents)) {
	fail('AGENTS.md must document OpenAPI sync and check:all');
}

if (!/pnpm run dev/.test(readme) || !/Fumadocs/i.test(readme)) {
	fail('README.md must document the Fumadocs + Next develop workflow');
}
if (/Legacy Vite SPA/i.test(readme) || /dev:vite/.test(readme) || /build:vite/.test(readme)) {
	fail('README.md must not document legacy Vite SPA scripts');
}
if (!/sync:openapi/.test(readme) || !/check:all/.test(readme)) {
	fail('README.md must document OpenAPI sync and check:all');
}

if (errors.length > 0) {
	console.error('Shipping path check failed:');
	for (const e of errors) console.error(`  - ${e}`);
	process.exit(1);
}

console.log('Shipping path check: ok (Fumadocs + Next only; Vite SPA / Scalar shell removed).');
