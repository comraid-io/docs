#!/usr/bin/env node
/**
 * Structural OpenAPI 3 validation for the public product API.
 * Authoritative source: server/openapi/openapi.yaml when a server tree is present.
 *
 * Prefers @apidevtools/swagger-parser or @redocly/cli when installed.
 * Always runs a lightweight YAML + required-fields check so CI fails closed
 * even without those deps.
 */

import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {docsRoot, publicPath, serverPath} = resolveOpenapiPaths();
const specPath =
	serverPath && existsSync(serverPath) ? serverPath : publicPath;

if (!existsSync(specPath)) {
	console.error('OpenAPI validate: no openapi.yaml found.');
	process.exit(1);
}

const yaml = readFileSync(specPath, 'utf8');

function lightweightStructuralCheck() {
	const requiredTop = ['openapi:', 'info:', 'paths:', 'components:'];
	for (const key of requiredTop) {
		if (!yaml.includes(key)) {
			console.error(`OpenAPI validate (lightweight): missing top-level ${key}`);
			process.exit(1);
		}
	}
	if (!/^openapi:\s*['"]?3\./m.test(yaml)) {
		console.error('OpenAPI validate (lightweight): expected OpenAPI 3.x');
		process.exit(1);
	}

	const requiredSnippets = [
		'  /media:',
		'MediaUploadResponse',
		'asset_id:',
		'TargetingSpec',
		'TargetingPreviewRequest',
		'BuiltinSegmentId',
		'IdempotencyConflict',
		'ValidationError',
		'seg_sys_subscribed',
		'seg_sys_android',
		'idempotency_conflict',
		'idempotency_in_progress',
		'multipart/form-data',
	];
	for (const snip of requiredSnippets) {
		if (!yaml.includes(snip)) {
			console.error(`OpenAPI validate (lightweight): missing expected content: ${snip}`);
			process.exit(1);
		}
	}

	// Media response must document both fields.
	const mediaIdx = yaml.indexOf('MediaUploadResponse:');
	if (mediaIdx < 0) {
		console.error('OpenAPI validate (lightweight): MediaUploadResponse schema missing');
		process.exit(1);
	}
	const mediaBlock = yaml.slice(mediaIdx, mediaIdx + 500);
	if (!mediaBlock.includes('required: [asset_id, url]') && !(mediaBlock.includes('asset_id') && mediaBlock.includes('url'))) {
		console.error('OpenAPI validate (lightweight): MediaUploadResponse must include asset_id and url');
		process.exit(1);
	}

	if (/\n  \/dashboard\//.test(yaml)) {
		console.error('OpenAPI validate (lightweight): public spec must not document /dashboard/* path entries');
		process.exit(1);
	}

	console.log(`OpenAPI validate (lightweight): OK — ${specPath}`);
}

async function validateWithSwaggerParser() {
	let SwaggerParser;
	try {
		SwaggerParser = (await import('@apidevtools/swagger-parser')).default;
	} catch {
		return false;
	}
	await SwaggerParser.validate(specPath);
	console.log(`OpenAPI validate (swagger-parser): OK — ${specPath}`);
	return true;
}

function validateWithRedocly() {
	const bin = resolve(docsRoot, 'node_modules/.bin/redocly');
	if (!existsSync(bin)) {
		return false;
	}
	const result = spawnSync(bin, ['lint', specPath, '--skip-rule=no-unused-components'], {
		cwd: docsRoot,
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'pipe'],
	});
	if (result.stdout) process.stdout.write(result.stdout);
	if (result.stderr) process.stderr.write(result.stderr);
	if (result.status !== 0) {
		process.exit(result.status ?? 1);
	}
	console.log(`OpenAPI validate (redocly): OK — ${specPath}`);
	return true;
}

lightweightStructuralCheck();
const deep = (await validateWithSwaggerParser()) || validateWithRedocly();
if (!deep) {
	console.log('OpenAPI validate: deep validator not installed; lightweight check passed.');
}
