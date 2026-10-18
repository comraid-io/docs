/**
 * Resolve the ComRaid server tree for OpenAPI sync/checks.
 *
 * Search order:
 * 1. COMRAID_SERVER_ROOT (explicit override)
 * 2. ../server/src (comraid-io/server cloned next to docs)
 * 3. ../comraid/src (comraid-io workspace layout)
 */

import {existsSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const docsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function candidateRoots() {
	const roots = [];
	if (process.env.COMRAID_SERVER_ROOT) {
		roots.push(resolve(process.env.COMRAID_SERVER_ROOT));
	}
	roots.push(resolve(docsRoot, '../server/src'));
	roots.push(resolve(docsRoot, '../comraid/src'));
	return roots;
}

export function resolveServerRoot() {
	for (const root of candidateRoots()) {
		if (existsSync(join(root, 'openapi/openapi.yaml'))) {
			return root;
		}
	}
	return null;
}

export function resolveOpenapiPaths() {
	const publicPath = join(docsRoot, 'public', 'openapi.yaml');
	const serverRoot = resolveServerRoot();
	const serverPath = serverRoot
		? join(serverRoot, 'openapi/openapi.yaml')
		: null;
	const routerPath = serverRoot
		? join(serverRoot, 'internal/httpserver/server.go')
		: null;
	return {docsRoot, publicPath, serverRoot, serverPath, routerPath};
}
