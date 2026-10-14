#!/usr/bin/env node
/**
 * Sync OpenAPI into docs/public for the docs site.
 *
 * Authoritative source: server/openapi/openapi.yaml (comraid server repo).
 * Standalone docs checkouts keep the checked-in public copy when the server
 * path is missing.
 *
 * Stamp file public/.openapi-source.sha256 records the last synced server hash.
 *
 * Overwrite rules when server and public differ:
 * - public still matches the stamp → public is stale; copy server → public (normal).
 * - public differs from the stamp → public was edited independently; refuse unless
 *   FORCE_OPENAPI_SYNC=1 (prevents silent discard of public-only edits).
 * - no stamp yet → require FORCE_OPENAPI_SYNC=1 once to bootstrap.
 */

import {copyFileSync, existsSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {publicPath, serverPath, docsRoot} = resolveOpenapiPaths();
const stampPath = join(docsRoot, 'public', '.openapi-source.sha256');

function sha256(buf) {
	return createHash('sha256').update(buf).digest('hex');
}

if (!serverPath || !existsSync(serverPath)) {
	if (!existsSync(publicPath)) {
		console.error(
			'OpenAPI: server openapi.yaml missing and public/openapi.yaml is absent.'
		);
		process.exit(1);
	}
	console.log(
		'OpenAPI: standalone docs build — using checked-in public/openapi.yaml (server not found).'
	);
	process.exit(0);
}

const serverBuf = readFileSync(serverPath);
const serverHash = sha256(serverBuf);
const force = process.env.FORCE_OPENAPI_SYNC === '1';
const stamp = existsSync(stampPath)
	? readFileSync(stampPath, 'utf8').trim()
	: null;

if (existsSync(publicPath)) {
	const publicHash = sha256(readFileSync(publicPath));
	if (publicHash === serverHash) {
		writeFileSync(stampPath, `${serverHash}\n`, 'utf8');
		console.log('OpenAPI: public already matches server (stamp updated).');
		process.exit(0);
	}

	const publicMatchesStamp = stamp !== null && publicHash === stamp;
	if (!force && !publicMatchesStamp) {
		if (stamp === null) {
			console.error(`OpenAPI: public and server differ, and no sync stamp exists yet.
Bootstrap once with:
  FORCE_OPENAPI_SYNC=1 npm run sync:openapi`);
		} else {
			console.error(`OpenAPI drift: docs/public/openapi.yaml was changed independently of
server/openapi/openapi.yaml (public no longer matches .openapi-source.sha256).

Merge those edits into server/openapi/openapi.yaml, then re-run sync.
To discard public-only edits and overwrite from server:
  FORCE_OPENAPI_SYNC=1 npm run sync:openapi`);
		}
		process.exit(1);
	}
}

copyFileSync(serverPath, publicPath);
writeFileSync(stampPath, `${serverHash}\n`, 'utf8');
console.log(`OpenAPI: copied ${serverPath} → docs/public/openapi.yaml`);
