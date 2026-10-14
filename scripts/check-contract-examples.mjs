#!/usr/bin/env node
/**
 * Validate embedded OpenAPI examples against their schemas (lightweight).
 * Also asserts response-contract snippets for media, targeting, and idempotency.
 */

import {existsSync, readFileSync} from 'node:fs';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {publicPath, serverPath} = resolveOpenapiPaths();
const specPath =
	serverPath && existsSync(serverPath) ? serverPath : publicPath;

if (!existsSync(specPath)) {
	console.error('Contract examples: openapi.yaml missing');
	process.exit(1);
}

const yaml = readFileSync(specPath, 'utf8');

function mustInclude(label, snip) {
	if (!yaml.includes(snip)) {
		console.error(`Contract examples: ${label} — missing ${JSON.stringify(snip)}`);
		process.exit(1);
	}
}

// Media upload contract
mustInclude('media path', '  /media:');
mustInclude('media response schema', 'MediaUploadResponse');
mustInclude('asset_id field', 'asset_id:');
mustInclude('url field on media', 'Public URL for content.push.image_url');

// Targeting vs preview-only
mustInclude('targeting create schema', 'TargetingSpec');
mustInclude('preview request', 'TargetingPreviewRequest');
mustInclude('preview-only platforms note', 'Preview-only filter');
mustInclude('builtin segments', 'seg_sys_subscribed');
mustInclude('builtin segments', 'seg_sys_android');

// Idempotency + validation
mustInclude('idempotency conflict response', 'IdempotencyConflict');
mustInclude('idempotency_conflict code', 'idempotency_conflict');
mustInclude('idempotency_in_progress code', 'idempotency_in_progress');
mustInclude('validation error response', 'ValidationError');

// Example payloads present
mustInclude('preview builtin example', 'segment_id: seg_sys_subscribed');
mustInclude('queued notification example', 'status: queued');
mustInclude('media example url', 'asset_id: 33333333-3333-4333-8333-333333333333');

// No dashboard leak
if (/\n  \/dashboard\//.test(yaml) || yaml.includes('operationId: dashboard')) {
	console.error('Contract examples: dashboard routes must stay out of public OpenAPI');
	process.exit(1);
}

// Parse and type-check a few JSON examples with swagger-parser when available.
try {
	const SwaggerParser = (await import('@apidevtools/swagger-parser')).default;
	const api = await SwaggerParser.validate(specPath);
	const mediaSchema = api.components?.schemas?.MediaUploadResponse;
	if (!mediaSchema?.required?.includes('asset_id') || !mediaSchema?.required?.includes('url')) {
		console.error('Contract examples: MediaUploadResponse must require asset_id and url');
		process.exit(1);
	}
	const preview = api.components?.schemas?.TargetingPreviewRequest;
	if (!preview) {
		console.error('Contract examples: TargetingPreviewRequest missing after dereference');
		process.exit(1);
	}
	const accepted = api.paths?.['/notifications']?.post?.responses?.['202'];
	if (!accepted) {
		console.error('Contract examples: POST /notifications 202 response missing');
		process.exit(1);
	}
	const conflict = api.paths?.['/notifications']?.post?.responses?.['409'];
	if (!conflict) {
		console.error('Contract examples: POST /notifications 409 idempotency response missing');
		process.exit(1);
	}
	console.log('Contract examples: swagger-parser dereference OK.');
} catch (err) {
	if (err.code === 'ERR_MODULE_NOT_FOUND') {
		console.log('Contract examples: swagger-parser not installed; string invariants OK.');
	} else {
		console.error('Contract examples: validation failed:', err.message || err);
		process.exit(1);
	}
}

console.log('Contract examples: OK.');
