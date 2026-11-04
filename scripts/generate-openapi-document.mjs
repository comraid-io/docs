#!/usr/bin/env node
/**
 * Generate lib/openapi-document.generated.json from public/openapi.yaml.
 *
 * Cloudflare Workers have no filesystem at request time, so the Fumadocs
 * OpenAPI server must receive the parsed document (bundled into the Worker),
 * not a path to public/openapi.yaml.
 *
 *   node scripts/generate-openapi-document.mjs           # write
 *   node scripts/generate-openapi-document.mjs --check   # fail if stale
 */

import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import SwaggerParser from '@apidevtools/swagger-parser';
import {openapiPublicRelativePath} from './openapi-reference-config.mjs';

const docsRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const yamlPath = join(docsRoot, openapiPublicRelativePath);
export const generatedRelativePath = 'lib/openapi-document.generated.json';
const outPath = join(docsRoot, generatedRelativePath);

// parse() reads YAML without dereferencing; Fumadocs resolves internal $refs.
const document = await SwaggerParser.parse(yamlPath);
const next = `${JSON.stringify(document, null, '\t')}\n`;

if (process.argv.includes('--check')) {
	const current = existsSync(outPath) ? readFileSync(outPath, 'utf8') : null;
	if (current !== next) {
		console.error(
			`OpenAPI document: ${generatedRelativePath} is stale vs ${openapiPublicRelativePath}. Run: pnpm run sync:openapi`,
		);
		process.exit(1);
	}
	console.log(`OpenAPI document: ${generatedRelativePath} matches ${openapiPublicRelativePath}.`);
} else {
	writeFileSync(outPath, next, 'utf8');
	console.log(`OpenAPI document: wrote ${generatedRelativePath}.`);
}
