/**
 * Resolve the ComRaid planning tree for Push payload contract sync.
 *
 * Search order:
 * 1. COMRAID_PLANNING_ROOT (explicit override)
 * 2. Walk up from the docs root looking for sibling `planning/contracts/push-payload`
 *    (covers `docs/` and `docs/.worktrees/<ticket>/` checkouts)
 */

import {existsSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const docsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function candidateRoots() {
	const roots = [];
	if (process.env.COMRAID_PLANNING_ROOT) {
		roots.push(resolve(process.env.COMRAID_PLANNING_ROOT));
	}
	let dir = docsRoot;
	for (let i = 0; i < 6; i++) {
		roots.push(resolve(dir, '../planning'));
		const parent = resolve(dir, '..');
		if (parent === dir) break;
		dir = parent;
	}
	return roots;
}

export function resolvePlanningRoot() {
	for (const root of candidateRoots()) {
		if (existsSync(join(root, 'contracts/push-payload/contract.json'))) {
			return root;
		}
	}
	return null;
}

export function resolvePushPayloadContractPaths() {
	const vendoredPath = join(
		docsRoot,
		'contracts',
		'push-payload',
		'contract.json',
	);
	const planningRoot = resolvePlanningRoot();
	const sourcePath = planningRoot
		? join(planningRoot, 'contracts/push-payload/contract.json')
		: null;
	return {docsRoot, vendoredPath, planningRoot, sourcePath};
}
