/**
 * Resolve the ComRaid server tree for OpenAPI sync/checks.
 *
 * Search order:
 * 1. COMRAID_SERVER_ROOT (explicit override)
 * 2. Walk up from the docs root looking for sibling `server/src` or `comraid/src`
 *    (covers `docs/` and `docs/.worktrees/<ticket>/` checkouts)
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
	let dir = docsRoot;
	for (let i = 0; i < 6; i++) {
		roots.push(resolve(dir, '../server/src'));
		roots.push(resolve(dir, '../comraid/src'));
		const parent = resolve(dir, '..');
		if (parent === dir) break;
		dir = parent;
	}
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
