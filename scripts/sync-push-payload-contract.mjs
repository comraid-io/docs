#!/usr/bin/env node
/**
 * Sync the Push payload contract into docs/contracts for the Reserved-key table.
 *
 * Authoritative source: planning/contracts/push-payload/contract.json
 * Committed copy: docs/contracts/push-payload/contract.json
 *
 *   pnpm run sync:push-payload-contract           # refresh from sibling planning
 *   pnpm run sync:push-payload-contract -- --check  # fail if committed copy drifts
 *
 * Override source with COMRAID_PLANNING_ROOT. CI never runs --check (no planning
 * checkout); it reads only the committed copy via check:push-payload-contract.
 */

import {copyFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {resolvePushPayloadContractPaths} from './resolve-planning.mjs';

const checkOnly = process.argv.includes('--check');
const {vendoredPath, sourcePath, planningRoot} = resolvePushPayloadContractPaths();

if (!sourcePath || !existsSync(sourcePath)) {
	console.error(
		`Push payload contract: planning source missing.
Set COMRAID_PLANNING_ROOT or clone sibling planning/ with contracts/push-payload/contract.json.`,
	);
	process.exit(1);
}

const sourceBuf = readFileSync(sourcePath);

if (checkOnly) {
	if (!existsSync(vendoredPath)) {
		console.error(
			`Push payload contract: committed copy missing at ${vendoredPath}.
Run: pnpm run sync:push-payload-contract`,
		);
		process.exit(1);
	}
	const vendoredBuf = readFileSync(vendoredPath);
	if (!vendoredBuf.equals(sourceBuf)) {
		console.error(
			`Push payload contract drift: committed copy differs from planning.
Source: ${sourcePath}
Vendored: ${vendoredPath}
Run: pnpm run sync:push-payload-contract`,
		);
		process.exit(1);
	}
	console.log(
		`Push payload contract: committed copy matches planning (${planningRoot}).`,
	);
	process.exit(0);
}

mkdirSync(dirname(vendoredPath), {recursive: true});
copyFileSync(sourcePath, vendoredPath);
console.log(`Push payload contract: copied ${sourcePath} → ${vendoredPath}`);
