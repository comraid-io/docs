#!/usr/bin/env node
/**
 * Copy-consistency: key public docs claims must match OpenAPI / product conventions.
 *
 * Glossary alignment: docs use external_user_id, /messages, /campaigns, cr_sk_,
 * and delivery outcomes sent/delivered/opened/failed/skipped/partial_complete.
 * Notification remains the push-facing guide title; the API path is /messages.
 */

import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {docsRoot, publicPath, serverPath} = resolveOpenapiPaths();
const pagesDir = join(docsRoot, 'src', 'pages');
const examplePath = join(docsRoot, 'examples', 'comraid.ts');
const specPath =
	serverPath && existsSync(serverPath) ? serverPath : publicPath;

function walkTsx(dir) {
	const out = [];
	for (const ent of readdirSync(dir, {withFileTypes: true})) {
		const p = join(dir, ent.name);
		if (ent.isDirectory()) out.push(...walkTsx(p));
		else if (ent.name.endsWith('.tsx') || ent.name.endsWith('.ts')) out.push(p);
	}
	return out;
}

let failed = false;
function fail(msg) {
	console.error(`Copy consistency: ${msg}`);
	failed = true;
}

const pages = walkTsx(pagesDir).map((p) => ({path: p, text: readFileSync(p, 'utf8')}));
const allPageText = pages.map((p) => p.text).join('\n');
const exampleText = existsSync(examplePath) ? readFileSync(examplePath, 'utf8') : '';
const scanned = [
	...pages.map((p) => ({path: p.path, text: p.text})),
	...(exampleText ? [{path: examplePath, text: exampleText}] : []),
];

// Must not advertise /v1 public product paths in docs pages.
for (const page of pages) {
	if (/\/v1\/(contacts|notifications|messages|media|segments|deliveries|endpoints|campaigns)/.test(page.text)) {
		fail(`${page.path} still documents /v1/... product paths`);
	}
}

// Legacy model names — forbidden in pages and examples.
const legacyPatterns = [
	{re: /cr_live_/, label: 'cr_live_ (use cr_sk_)'},
	{re: /cr_test_/, label: 'cr_test_ (use cr_sk_; no sandbox/test key prefix)'},
	{re: /contact_endpoints/, label: 'contact_endpoints'},
	{
		// OneSignal dashboard CSV header; allow only on Migrate from OneSignal (with external_user_id alias).
		re: /\bexternal_id\b/,
		label: 'external_id (use external_user_id)',
		allowPath: /MigrationOnesignalPage\.tsx$/,
	},
	{re: /provider_accepted/, label: 'provider_accepted (customer term is sent)'},
	{re: /partial_failed/, label: 'partial_failed (use partial_complete)'},
	{re: /\/deliveries\/\{id\}\/received/, label: '/deliveries/{id}/received (use /delivered)'},
	{
		// API resource path — allow the docs guide route to="/notifications".
		re: /(?:API_BASE\}\/notifications|(?:POST|GET|PUT|PATCH|DELETE)\s+[^\n]*\/notifications|`\/notifications)/,
		label: 'API path /notifications (use /messages)',
	},
];

for (const file of scanned) {
	for (const {re, label, allowPath} of legacyPatterns) {
		if (allowPath && allowPath.test(file.path)) continue;
		if (re.test(file.text)) {
			fail(`${file.path} still mentions ${label}`);
		}
	}
	// Delivery status "dead" as a documented customer outcome.
	if (/<InlineCode>dead<\/InlineCode>|"dead"\s*:|status.*\bdead\b/i.test(file.text)) {
		fail(`${file.path} still teaches delivery status dead (use skipped)`);
	}
}

// Positive glossary claims.
if (!/cr_sk_/.test(allPageText)) {
	fail('docs pages must show cr_sk_ secret API keys');
}
if (!/Single send/.test(allPageText) || !/Broadcast/.test(allPageText) || !/Multi-send/.test(allPageText)) {
	fail('docs must explain Single send, Broadcast, and Multi-send');
}
if (!/\/campaigns/.test(allPageText)) {
	fail('docs must document /campaigns (Multi-send)');
}
for (const term of ['sent', 'delivered', 'opened', 'failed', 'skipped', 'partial_complete']) {
	if (!allPageText.includes(term)) {
		fail(`docs must use delivery/message outcome "${term}"`);
	}
}

// Media hosting: once OpenAPI has POST /media, guides should not claim ComRaid never hosts media.
if (existsSync(specPath)) {
	const spec = readFileSync(specPath, 'utf8');
	if (spec.includes('  /media:') && /ComRaid does not (provide a media hosting service|host media)/i.test(allPageText)) {
		fail('docs still claim ComRaid does not host media, but OpenAPI documents POST /media');
	}
}

// Example must prefer the published SDK.
if (existsSync(examplePath)) {
	const ex = exampleText;
	if (!ex.includes('@comraid/react-native')) {
		fail('docs/examples/comraid.ts must reference @comraid/react-native');
	}
	if (!/prefer|preferred|Prefer/.test(ex)) {
		fail('docs/examples/comraid.ts should state SDK preference');
	}
}

// Ack endpoints remain attribution-token auth (no API key claim for delivered/opened).
if (/Authorization: Bearer.*\/deliveries\/\{id\}\/(delivered|opened|received)/s.test(allPageText)) {
	fail('ack docs must not imply Bearer API keys on delivery acknowledgement routes');
}

// React Native SDK page: Install / Getting started / Method reference at Depth B
// vs current @comraid/react-native (ConfigureOptions; no phantom registerPushToken /expo).
const rnPage = pages.find((p) => /ReactNativePage\.tsx$/.test(p.path));
if (!rnPage) {
	fail('ReactNativePage.tsx missing');
} else {
	for (const h2 of ['Install', 'Getting started', 'Method reference']) {
		if (!rnPage.text.includes(`<H2>${h2}</H2>`)) {
			fail(`ReactNativePage must include H2 "${h2}"`);
		}
	}
	const phantoms = [
		{re: /registerPushToken/, label: 'registerPushToken'},
		{re: /@comraid\/react-native\/expo/, label: '@comraid/react-native/expo'},
		{re: /ComRaidClient/, label: 'ComRaidClient'},
		{re: /Notifications\.scheduleNotificationAsync/, label: 'Expo Notifications.scheduleNotificationAsync'},
		{re: /initialize\(['"]cr_app_/, label: "string-form initialize('cr_app_…')"},
		{re: /storage:\s*AsyncStorage/, label: 'storage: AsyncStorage initialize option'},
	];
	for (const {re, label} of phantoms) {
		if (re.test(rnPage.text)) {
			fail(`ReactNativePage still documents stale surface: ${label}`);
		}
	}
	const required = [
		'getCapabilities',
		'requestNotificationPermission',
		'optIn',
		'optOut',
		'setDeviceProperties',
		'setAttributes',
		'acknowledgeDelivered',
		'acknowledgeOpened',
		'flushAcks',
		'ComRaid.schedule',
		'startTimer',
		'pendingSchedules',
		'ConfigureOptions',
		'apnsEnvironment',
		'plugins',
		'"@comraid/react-native"',
	];
	for (const needle of required) {
		if (!rnPage.text.includes(needle)) {
			fail(`ReactNativePage missing Depth-B surface: ${needle}`);
		}
	}
	if (!rnPage.text.includes('<H2>Errors</H2>') && !rnPage.text.includes('<H3>Errors</H3>')) {
		fail('ReactNativePage must include an Errors subsection');
	}
}

const ackPage = pages.find((p) => /AcknowledgementsPage\.tsx$/.test(p.path));
if (ackPage) {
	if (/@comraid\/react-native\/expo/.test(ackPage.text) || /initialize\(['"]cr_app_/.test(ackPage.text) || /storage:\s*AsyncStorage/.test(ackPage.text)) {
		fail('AcknowledgementsPage RN sample still uses stale initialize / expo entry');
	}
	if (/ComRaidClient\.initialize/.test(ackPage.text)) {
		fail('AcknowledgementsPage still references ComRaidClient.initialize');
	}
}

if (failed) process.exit(1);
console.log('Copy consistency: OK.');
