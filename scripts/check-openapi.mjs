#!/usr/bin/env node
/**
 * Fail if server and docs OpenAPI copies diverge when a server tree is present.
 * Standalone docs (no server) pass when public/openapi.yaml exists.
 */

import {existsSync, readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {publicPath, serverPath} = resolveOpenapiPaths();

function sha256(path) {
	return createHash('sha256').update(readFileSync(path)).digest('hex');
}

if (!existsSync(publicPath)) {
	console.error('OpenAPI check: docs/public/openapi.yaml is missing.');
	process.exit(1);
}

if (!serverPath || !existsSync(serverPath)) {
	console.log(
		'OpenAPI check: standalone docs — public/openapi.yaml present; server not found.'
	);
	process.exit(0);
}

const serverHash = sha256(serverPath);
const publicHash = sha256(publicPath);
if (serverHash !== publicHash) {
	console.error(`OpenAPI check failed: server and docs public copies differ.
Authoritative file: ${serverPath}
Docs copy:          ${publicPath}

Edit the server spec, then run:
  FORCE_OPENAPI_SYNC=1 npm run sync:openapi
from docs/.`);
	process.exit(1);
}

console.log('OpenAPI check: server and docs/public copies match.');
