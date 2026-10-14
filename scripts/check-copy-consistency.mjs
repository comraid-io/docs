#!/usr/bin/env node
/**
 * Copy-consistency: key public docs claims must match OpenAPI / product conventions.
 */

import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {docsRoot, publicPath, serverPath} = resolveOpenapiPaths();
const pagesDir = join(docsRoot, 'src', 'pages');
const examplePath = join(docsRoot, 'examples', 'comraid.ts');
const specPath =
	serverPath && existsSync(serverPath) ? serverPath : publicPath;

function walkTsx(dir) {
	const out = [];
	for (const ent of readdirSync(dir, {withFileTypes: true})) {
		const p = join(dir, ent.name);
		if (ent.isDirectory()) out.push(...walkTsx(p));
		else if (ent.name.endsWith('.tsx') || ent.name.endsWith('.ts')) out.push(p);
	}
	return out;
}

let failed = false;
function fail(msg) {
	console.error(`Copy consistency: ${msg}`);
	failed = true;
}

const pages = walkTsx(pagesDir).map((p) => ({path: p, text: readFileSync(p, 'utf8')}));
const allPageText = pages.map((p) => p.text).join('\n');

// Must not advertise /v1 public product paths in docs pages.
for (const page of pages) {
	if (/\/v1\/(contacts|notifications|media|segments|deliveries|endpoints)/.test(page.text)) {
		fail(`${page.path} still documents /v1/... product paths`);
	}
}

// Media hosting: once OpenAPI has POST /media, guides should not claim ComRaid never hosts media.
if (existsSync(specPath)) {
	const spec = readFileSync(specPath, 'utf8');
	if (spec.includes('  /media:') && /ComRaid does not (provide a media hosting service|host media)/i.test(allPageText)) {
		fail('docs still claim ComRaid does not host media, but OpenAPI documents POST /media');
	}
}

// Example must prefer the published SDK.
if (existsSync(examplePath)) {
	const ex = readFileSync(examplePath, 'utf8');
	if (!ex.includes('@comraid/react-native')) {
		fail('docs/examples/comraid.ts must reference @comraid/react-native');
	}
	if (!/prefer|preferred|Prefer/.test(ex)) {
		fail('docs/examples/comraid.ts should state SDK preference');
	}
}

// Ack endpoints remain attribution-token auth (no API key claim for received/opened).
if (/Authorization: Bearer.*\/deliveries\/\{id\}\/(received|opened)/s.test(allPageText)) {
	fail('ack docs must not imply Bearer API keys on delivery acknowledgement routes');
}

if (failed) process.exit(1);
console.log('Copy consistency: OK.');
