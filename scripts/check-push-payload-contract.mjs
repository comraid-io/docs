#!/usr/bin/env node
/**
 * Assert the Notification attribution Reserved-key table matches the vendored
 * Push payload contract (ADR 0017). CI reads only the committed copy.
 *
 * Seam: content/docs/reference/notification-attribution.mdx table ↔
 * contracts/push-payload/contract.json
 */

import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {resolvePushPayloadContractPaths} from './resolve-planning.mjs';

const {docsRoot, vendoredPath} = resolvePushPayloadContractPaths();
const pagePath = join(
	docsRoot,
	'content/docs/reference/notification-attribution.mdx',
);

const KIND_LABEL = {
	presentation_hint: 'Presentation hint',
	attribution_key: 'Attribution key',
	live_activity: 'Live activity key',
};

function fail(msg) {
	console.error(`Push payload contract: ${msg}`);
	process.exit(1);
}

if (!existsSync(vendoredPath)) {
	fail(
		`vendored contract missing at ${vendoredPath}. Run: pnpm run sync:push-payload-contract`,
	);
}
if (!existsSync(pagePath)) {
	fail(`reference page missing at ${pagePath}`);
}

let contract;
try {
	contract = JSON.parse(readFileSync(vendoredPath, 'utf8'));
} catch (err) {
	fail(`vendored contract is not valid JSON: ${err.message}`);
}

if (!Array.isArray(contract.keys) || contract.keys.length === 0) {
	fail('vendored contract.keys must be a non-empty array');
}

const page = readFileSync(pagePath, 'utf8');

/** Parse the first markdown table whose header includes Key + Kind + Encoding + presence columns. */
function parseReservedKeyTable(md) {
	const lines = md.split(/\r?\n/);
	let headerIdx = -1;
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (
			/^\|/.test(line) &&
			/\bKey\b/i.test(line) &&
			/\bKind\b/i.test(line) &&
			/\bMeaning\b/i.test(line) &&
			/\bEncoding\b/i.test(line) &&
			/FCM/i.test(line) &&
			/APNs alert/i.test(line) &&
			/APNs data-only/i.test(line)
		) {
			headerIdx = i;
			break;
		}
	}
	if (headerIdx < 0) {
		return null;
	}

	const headerCells = splitRow(lines[headerIdx]);
	const col = {
		key: findCol(headerCells, /^key$/i),
		kind: findCol(headerCells, /^kind$/i),
		meaning: findCol(headerCells, /^meaning$/i),
		encoding: findCol(headerCells, /^encoding$/i),
		fcm: findCol(headerCells, /fcm/i),
		apnsAlert: findCol(headerCells, /apns\s*alert/i),
		apnsDataOnly: findCol(headerCells, /apns\s*data-only/i),
	};
	for (const [name, idx] of Object.entries(col)) {
		if (idx < 0) {
			fail(`Reserved-key table header missing column for ${name}`);
		}
	}

	const sep = lines[headerIdx + 1];
	if (!sep || !/^\|[\s:|-]+\|/.test(sep)) {
		fail('Reserved-key table missing markdown separator row');
	}

	const rows = [];
	for (let i = headerIdx + 2; i < lines.length; i++) {
		const line = lines[i];
		if (!/^\|/.test(line)) break;
		if (/^\|[\s:|-]+\|$/.test(line.trim())) continue;
		const cells = splitRow(line);
		const name = stripTicks(cells[col.key] ?? '');
		if (!name) continue;
		rows.push({
			name,
			kind: stripTicks(cells[col.kind] ?? ''),
			meaning: stripTicks(cells[col.meaning] ?? ''),
			encoding: stripTicks(cells[col.encoding] ?? ''),
			presence: {
				fcm_data: stripTicks(cells[col.fcm] ?? ''),
				apns_alert: stripTicks(cells[col.apnsAlert] ?? ''),
				apns_data_only: stripTicks(cells[col.apnsDataOnly] ?? ''),
			},
		});
	}
	return rows;
}

function splitRow(line) {
	const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
	// A literal pipe inside a cell is written \| in the table.
	return trimmed
		.split(/(?<!\\)\|/)
		.map((c) => c.trim().replace(/\\\|/g, '|'));
}

function findCol(cells, re) {
	return cells.findIndex((c) => re.test(c.trim()));
}

/** Strip a single layer of surrounding markdown code ticks from a cell. */
function stripTicks(s) {
	const t = s.trim();
	const m = t.match(/^`([\s\S]*)`$/);
	return m ? m[1] : t;
}

const tableRows = parseReservedKeyTable(page);
if (!tableRows) {
	fail(
		'reference/notification-attribution.mdx must include a Reserved-key markdown table with columns Key, Kind, Meaning, Encoding, FCM data, APNs alert, APNs data-only',
	);
}

const byName = new Map(tableRows.map((r) => [r.name, r]));
const contractNames = contract.keys.map((k) => k.name);

if (tableRows.length !== contract.keys.length) {
	fail(
		`table has ${tableRows.length} keys, contract has ${contract.keys.length}`,
	);
}

for (const name of contractNames) {
	if (!byName.has(name)) {
		fail(`table missing Reserved key ${name}`);
	}
}
for (const name of byName.keys()) {
	if (!contractNames.includes(name)) {
		fail(`table has unknown Reserved key ${name}`);
	}
}

for (const key of contract.keys) {
	const row = byName.get(key.name);
	const expectedKind = KIND_LABEL[key.kind];
	if (!expectedKind) {
		fail(`contract key ${key.name} has unknown kind ${key.kind}`);
	}
	if (row.kind !== expectedKind) {
		fail(
			`${key.name}: kind expected ${JSON.stringify(expectedKind)}, got ${JSON.stringify(row.kind)}`,
		);
	}
	if (row.meaning !== key.meaning) {
		fail(
			`${key.name}: meaning expected ${JSON.stringify(key.meaning)}, got ${JSON.stringify(row.meaning)}`,
		);
	}
	if (row.encoding !== key.encoding) {
		fail(
			`${key.name}: encoding expected ${JSON.stringify(key.encoding)}, got ${JSON.stringify(row.encoding)}`,
		);
	}
	for (const payloadKind of ['fcm_data', 'apns_alert', 'apns_data_only']) {
		const expected = key.presence[payloadKind];
		const got = row.presence[payloadKind];
		if (got !== expected) {
			fail(
				`${key.name}: ${payloadKind} presence expected ${JSON.stringify(expected)}, got ${JSON.stringify(got)}`,
			);
		}
	}
}

// Order must match the contract (single source of truth).
for (let i = 0; i < contract.keys.length; i++) {
	if (tableRows[i].name !== contract.keys[i].name) {
		fail(
			`table order drift at index ${i}: expected ${contract.keys[i].name}, got ${tableRows[i].name}`,
		);
	}
}

console.log(
	`Push payload contract: Reserved-key table matches vendored contract v${contract.version} (${contract.keys.length} keys).`,
);
