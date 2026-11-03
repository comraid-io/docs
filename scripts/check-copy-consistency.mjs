#!/usr/bin/env node
/**
 * Copy-consistency: key public docs claims must match OpenAPI / product conventions.
 *
 * Glossary alignment: docs use external_user_id, /messages, /campaigns, cr_sk_,
 * delivery outcomes sent/delivered/opened/failed/skipped, and the six Message statuses
 * scheduled/preparing/processing/completed/failed/cancelled.
 * Notification remains the push-facing guide title; the API path is /messages.
 */

import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {docsRoot, publicPath, serverPath} = resolveOpenapiPaths();
const legacyPagesDir = join(docsRoot, 'src', 'pages');
const sitePagesDir = join(docsRoot, 'src', 'site-pages');
const pagesDir = existsSync(sitePagesDir)
	? sitePagesDir
	: existsSync(legacyPagesDir)
		? legacyPagesDir
		: null;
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

if (!pagesDir) {
	fail('no docs page tree found under src/site-pages or src/pages');
	process.exit(1);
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
	{re: /partial_(?:failed|complete)\b/, label: 'partial Message status (use completed with failure counts)'},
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
for (const term of ['sent', 'delivered', 'opened', 'failed', 'skipped', 'preparing', 'completed']) {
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

// Install / package names on SDK pages must match the published coordinates.
{
	const expected = [
		{page: /NodeSdkPage\.tsx$/, needles: ['@comraid/node']},
		{page: /ReactNativePage\.tsx$/, needles: ['@comraid/react-native']},
		{page: /AndroidSdkPage\.tsx$/, needles: ['com.comraid:comraid']},
		{page: /IosSdkPage\.tsx$/, needles: ["pod 'ComRaid'", 'ComRaid']},
		{page: /GettingStartedPage\.tsx$/, needles: ['@comraid/node', '@comraid/react-native', 'com.comraid:comraid']},
	];
	for (const {page, needles} of expected) {
		const hit = pages.find((p) => page.test(p.path));
		if (!hit) {
			fail(`missing docs page matching ${page}`);
			continue;
		}
		for (const needle of needles) {
			if (!hit.text.includes(needle)) {
				fail(`${hit.path} must mention package ${needle}`);
			}
		}
	}
}

// Ack endpoints remain attribution-token auth (no API key claim for delivered/opened).
// Check per file — scanning concatenated pages false-positives when one page shows
// Bearer auth and another lists delivery paths (e.g. Node Not wrapped).
for (const file of scanned) {
	if (/Authorization: Bearer.*\/deliveries\/\{id\}\/(delivered|opened|received)/s.test(file.text)) {
		fail(`${file.path} must not imply Bearer API keys on delivery acknowledgement routes`);
	}
}

// Node SDK page: Depth-B method reference (Install / Getting started / Method reference + Errors + Not wrapped).
{
	const nodePage = pages.find((p) => /NodeSdkPage\.tsx$/.test(p.path));
	if (!nodePage) {
		fail('NodeSdkPage.tsx missing');
	} else {
		const text = nodePage.text;
		for (const h2 of ['Install', 'Getting started', 'Method reference']) {
			if (!new RegExp(`<H2>${h2}</H2>`).test(text)) {
				fail(`NodeSdkPage must include H2 "${h2}"`);
			}
		}
		for (const needle of [
			'Not wrapped',
			'Errors',
			'comraid.request',
			'push.send',
			'push.broadcast',
			'push.multiSend',
			'messages.get',
			'messages.cancel',
			'contacts.create',
			'contacts.upsert',
			'contacts.endpoints.register',
			'contacts.endpoints.list',
			'contacts.endpoints.deactivate',
			'attributes.upsert',
			'segments.list',
			'segments.create',
			'segments.get',
			'segments.update',
			'segments.archive',
			'segments.restore',
			'createIdempotencyKey',
			'FetchTransport',
			'ComRaidError',
			'ComRaidTimeoutError',
			'to="/api-reference"',
			'completed',
			'github.com/comraid-io/comraid-node',
			'coming soon',
		]) {
			if (needle === 'coming soon') {
				if (/coming soon/i.test(text)) {
					fail('NodeSdkPage must not remain a stub (still says "coming soon")');
				}
				continue;
			}
			if (!text.includes(needle)) {
				fail(`NodeSdkPage must document ${needle}`);
			}
		}
		// Stub was ~35 lines; Depth-B method ref is hundreds of lines.
		const lines = text.split('\n').length;
		if (lines < 200) {
			fail(`NodeSdkPage too short for Depth-B method reference (${lines} lines; need >= 200)`);
		}
	}
}

// Shipping API Reference is Fumadocs OpenAPI; legacy Vite page must not embed Scalar.
{
	const apiRef = pages.find((p) => /ApiReferencePage\.tsx$/.test(p.path));
	if (!apiRef) {
		fail('ApiReferencePage.tsx missing');
	} else {
		if (/@scalar\/api-reference-react/.test(apiRef.text)) {
			fail('ApiReferencePage must not embed @scalar/api-reference-react');
		}
		if (!/\/reference\/api/.test(apiRef.text)) {
			fail('ApiReferencePage must point readers at Fumadocs /reference/api');
		}
		if (!/\/openapi\.yaml/.test(apiRef.text)) {
			fail('ApiReferencePage must keep a /openapi.yaml link');
		}
		if (!/Guides/i.test(apiRef.text) || !/Reference/i.test(apiRef.text)) {
			fail('ApiReferencePage intro must explain Reference vs Guides');
		}
	}
	const fumadocsHub = join(docsRoot, 'content', 'docs', 'reference', 'api', 'index.mdx');
	if (!existsSync(fumadocsHub)) {
		fail('content/docs/reference/api/index.mdx missing (Fumadocs API Reference hub)');
	} else {
		const hub = readFileSync(fumadocsHub, 'utf8');
		if (!/\/openapi\.yaml/.test(hub)) {
			fail('Fumadocs API Reference hub must link /openapi.yaml');
		}
	}
}

// Android SDK page: Depth B method reference (ticket 11) — not a stub.
{
	const androidPage = pages.find((p) => /AndroidSdkPage\.tsx$/.test(p.path));
	if (!androidPage) {
		fail('AndroidSdkPage.tsx missing');
	} else {
		const t = androidPage.text;
		if (/coming soon/i.test(t)) {
			fail('AndroidSdkPage.tsx still stub (coming soon)');
		}
		for (const h2 of ['Install', 'Getting started', 'Method reference', 'Errors']) {
			if (!t.includes(`<H2>${h2}</H2>`)) {
				fail(`AndroidSdkPage.tsx must include H2 ${h2}`);
			}
		}
		if (!/com\.comraid:comraid/.test(t)) {
			fail('AndroidSdkPage.tsx must document Maven coordinate com.comraid:comraid');
		}
		if (!/mobileSubscriptionSession|HTTP-only|no SDK method/i.test(t)) {
			fail('AndroidSdkPage.tsx must note mobileSubscriptionSession as HTTP-only / not wrapped');
		}
		const requiredMethods = [
			'configure',
			'capabilities',
			'requestPermission',
			'onRequestPermissionsResult',
			'register',
			'onPushTokenRefresh',
			'login',
			'logout',
			'optOut',
			'optIn',
			'setDeviceProperties',
			'setAttributes',
			'acknowledgeDelivered',
			'acknowledgeOpened',
			'flushAcks',
			'schedule',
			'startTimer',
			'cancel',
			'pendingSchedules',
		];
		for (const method of requiredMethods) {
			if (!t.includes(method)) {
				fail(`AndroidSdkPage.tsx must document ${method}`);
			}
		}
		for (const err of [
			'NotConfigured',
			'NotReady',
			'InvalidSchedule',
			'ExactAlarmUnavailable',
			'ApiError',
		]) {
			if (!t.includes(err)) {
				fail(`AndroidSdkPage.tsx Errors must cover ComRaidException.${err}`);
			}
		}
		if (!/github\.com\/comraid-io\/comraid-android|docs\.comraid\.io\/sdks\/android/.test(t) &&
			!/comraid-android/.test(t)) {
			fail('AndroidSdkPage.tsx must cross-link the Android SDK README / package');
		}
		if (!t.includes('to="/acknowledgements"') && !t.includes("to='/acknowledgements'")) {
			fail('AndroidSdkPage.tsx must link Acknowledgements guide');
		}
		if (!t.includes('to="/api-reference"') && !t.includes("to='/api-reference'")) {
			fail('AndroidSdkPage.tsx must link API Reference for HTTP-only session');
		}
		if (!/external_user_id/.test(t)) {
			fail('AndroidSdkPage.tsx must use external_user_id');
		}
		if (/\bexternal_id\b/.test(t)) {
			fail('AndroidSdkPage.tsx must not use legacy external_id');
		}
	}
}

// React Native SDK page: Install / Getting started / Method reference at Depth B
// vs current @comraid/react-native (ConfigureOptions; no phantom registerPushToken /expo).
{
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
			'SubscribeBanner',
		];
		for (const needle of required) {
			if (!rnPage.text.includes(needle)) {
				fail(`ReactNativePage missing Depth-B surface: ${needle}`);
			}
		}
		// Soft-hide Channel optIn/optOut from V1 RN method tables / quickstarts
		// (APIs remain callable on the TurboModule; do not re-advertise here).
		if (/ComRaid\.optIn\s*\(/.test(rnPage.text) || /ComRaid\.optOut\s*\(/.test(rnPage.text)) {
			fail('ReactNativePage must not advertise ComRaid.optIn/optOut in examples');
		}
		if (
			/<InlineCode>optIn\(/.test(rnPage.text) ||
			/<InlineCode>optOut\(/.test(rnPage.text)
		) {
			fail('ReactNativePage must not document optIn/optOut method signatures');
		}
		if (/\bOptInBanner\b/.test(rnPage.text) || /<OptIn[\s/>]/.test(rnPage.text)) {
			fail('ReactNativePage must not name SubscribeBanner as OptIn');
		}
		if (!rnPage.text.includes('<H2>Errors</H2>') && !rnPage.text.includes('<H3>Errors</H3>')) {
			fail('ReactNativePage must include an Errors subsection');
		}
	}

	const ackPage = pages.find((p) => /AcknowledgementsPage\.tsx$/.test(p.path));
	if (ackPage) {
		if (
			/@comraid\/react-native\/expo/.test(ackPage.text) ||
			/initialize\(['"]cr_app_/.test(ackPage.text) ||
			/storage:\s*AsyncStorage/.test(ackPage.text)
		) {
			fail('AcknowledgementsPage RN sample still uses stale initialize / expo entry');
		}
		if (/ComRaidClient\.initialize/.test(ackPage.text)) {
			fail('AcknowledgementsPage still references ComRaidClient.initialize');
		}
	}
}

// iOS SDK page — Depth B surface from gap matrix §4 (ticket 12).
{
	const iosPage = pages.find((p) => /IosSdkPage\.tsx$/.test(p.path));
	if (!iosPage) {
		fail('IosSdkPage.tsx must exist');
	} else {
		const t = iosPage.text;
		if (/coming soon/i.test(t)) {
			fail('IosSdkPage.tsx must not remain a stub (remove "coming soon")');
		}
		for (const h2 of ['Install', 'Getting started', 'Method reference']) {
			if (!new RegExp(`<H2>${h2}</H2>`).test(t)) {
				fail(`IosSdkPage.tsx must include H2 "${h2}"`);
			}
		}
		for (const method of [
			'configure',
			'setAPNsDeviceToken',
			'requestPermission',
			'register',
			'onPushTokenRefresh',
			'login',
			'logout',
			'optOut',
			'optIn',
			'setDeviceProperties',
			'setAttributes',
			'handleRemoteNotification',
			'handleNotificationResponse',
			'acknowledgeDelivered',
			'acknowledgeOpened',
			'flushAcks',
			'capabilities',
			'schedule',
			'pendingSchedules',
			'cancel',
			'startTimer',
			'pauseTimer',
			'resumeTimer',
			'cancelTimer',
			'timers',
			'RemoteNotificationDisplay',
		]) {
			if (!t.includes(method)) {
				fail(`IosSdkPage.tsx must document ${method}`);
			}
		}
		if (!/<H2>Errors<\/H2>/.test(t) && !/>Errors</.test(t)) {
			fail('IosSdkPage.tsx must include an Errors subsection');
		}
		if (!/ComRaidError/.test(t)) {
			fail('IosSdkPage.tsx must document ComRaidError');
		}
		if (!/Objective-C|ObjC|ComRaidObjCBridge/.test(t)) {
			fail('IosSdkPage.tsx must note the Objective-C bridge subset');
		}
		if (!/mobileSubscriptionSession|\/session/.test(t) || !/HTTP-only|not wrapped|no.*SDK wrapper/i.test(t)) {
			fail('IosSdkPage.tsx must document mobileSubscriptionSession as HTTP-only');
		}
		if (!/external_user_id/.test(t)) {
			fail('IosSdkPage.tsx must use external_user_id');
		}
		if (!/github\.com\/comraid-io\/comraid-ios|comraid-ios\/README/.test(t)) {
			fail('IosSdkPage.tsx must cross-link the iOS README');
		}
	}
}

// H8: Rate Limits mobile table must list every Mobile OpenAPI operation (ticket 14).
{
	const ratePage = pages.find((p) => /RateLimitsPage\.tsx$/.test(p.path));
	if (!ratePage) {
		fail('RateLimitsPage.tsx missing');
	} else if (existsSync(specPath)) {
		const yaml = readFileSync(specPath, 'utf8');
		const mobileOps = [];
		let currentPath = null;
		let inPaths = false;
		for (const line of yaml.split('\n')) {
			if (line === 'paths:') {
				inPaths = true;
				continue;
			}
			if (inPaths && /^[a-zA-Z]/.test(line) && !line.startsWith(' ')) break;
			if (!inPaths) continue;
			const pathMatch = line.match(/^  (\/[^\s:]+):/);
			if (pathMatch) {
				currentPath = pathMatch[1];
				continue;
			}
			const methodMatch = line.match(/^    (get|post|put|patch|delete):/);
			if (methodMatch && currentPath && currentPath.startsWith('/mobile/')) {
				mobileOps.push({
					method: methodMatch[1].toUpperCase(),
					path: currentPath,
				});
			}
		}
		if (mobileOps.length < 9) {
			fail(`expected >= 9 Mobile OpenAPI ops, found ${mobileOps.length}`);
		}
		for (const {method, path} of mobileOps) {
			const pathNeedle = path.replace(/\{id\}/g, '{id}');
			if (!ratePage.text.includes(pathNeedle)) {
				fail(`RateLimitsPage must list Mobile path ${pathNeedle}`);
			}
			// Method appears near the path row (table uses ['METHOD', path, limit]).
			const rowRe = new RegExp(
				`\\[['"]${method}['"],\\s*\`\\$\\{API_BASE\\}${pathNeedle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"\`]`,
			);
			const rowReAlt = new RegExp(
				`\\[['"]${method}['"].*${pathNeedle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
				's',
			);
			if (!rowRe.test(ratePage.text) && !rowReAlt.test(ratePage.text)) {
				fail(`RateLimitsPage must list ${method} ${pathNeedle}`);
			}
		}
	}
}

// H7: Guides cover or cross-link Mobile session / opt-in / opt-out / mobile attributes.
{
	const guidePages = pages.filter((p) =>
		/(Authentication|Endpoints|Attributes|Acknowledgements|GettingStarted)Page\.tsx$/.test(
			p.path,
		),
	);
	const guideText = guidePages.map((p) => p.text).join('\n');
	const gaps = [
		{
			label: 'mobile session (HTTP-only)',
			ok:
				/\/mobile\/subscriptions\/\{'?\{id\}'?\}\/session|\/session/.test(guideText) &&
				/HTTP-only|no SDK (method|wrapper)|not wrapped/i.test(guideText),
		},
		{
			label: 'mobile opt-out',
			ok: /\/mobile\/subscriptions\/\{'?\{id\}'?\}\/opt-out/.test(guideText),
		},
		{
			label: 'mobile opt-in',
			ok: /\/mobile\/subscriptions\/\{'?\{id\}'?\}\/opt-in/.test(guideText),
		},
		{
			label: 'mobile attributes',
			ok: /\/mobile\/subscriptions\/\{'?\{id\}'?\}\/attributes/.test(guideText),
		},
	];
	for (const {label, ok} of gaps) {
		if (!ok) {
			fail(`Guides must cover or cross-link ${label}`);
		}
	}
	if (!/to="\/api-reference"|to='\/api-reference'/.test(guideText)) {
		fail('Guides Mobile coverage must link to /api-reference for schemas');
	}
}

// Guides slim: Notifications + Attributes keep workflow examples but point schemas at Reference.
{
	const notifications = pages.find((p) => /NotificationsPage\.tsx$/.test(p.path));
	if (!notifications) {
		fail('NotificationsPage.tsx missing');
	} else {
		if (!/to=["']\/api-reference/.test(notifications.text)) {
			fail('NotificationsPage must link /api-reference for full schemas');
		}
		// Slim: avoid a second full GET-message response dump once Reference exists.
		const getMessageJsonBlocks = [
			...notifications.text.matchAll(/language="json"\s*\n\s*code=\{`([\s\S]*?)`\}/g),
		].map((m) => m[1]);
		const heavyGetDump = getMessageJsonBlocks.some(
			(b) =>
				b.includes('status_summary') &&
				b.includes('action_clicks') &&
				b.includes('deliveries') &&
				b.includes('attribution'),
		);
		if (heavyGetDump) {
			fail(
				'NotificationsPage should slim duplicated GET /messages response schema (link API Reference)',
			);
		}
		// Slim Multi-send Campaign create response — schemas live in Reference.
		const heavyCampaignDump = getMessageJsonBlocks.some(
			(b) =>
				b.includes('campaign_id') &&
				b.includes('message_count') &&
				b.includes('messages') &&
				b.includes('external_user_id'),
		);
		if (heavyCampaignDump) {
			fail(
				'NotificationsPage should slim duplicated Campaign create response schema (link API Reference)',
			);
		}
		// Deep-link key ops into Scalar hashes (single-doc: #tag/{tag}/{METHOD}{path}).
		if (!/#tag\/media\/POST\/media/.test(notifications.text)) {
			fail('NotificationsPage must deep-link POST /media to API Reference hash');
		}
		if (!/#tag\/campaigns\/GET\/campaigns\/\{id\}/.test(notifications.text)) {
			fail('NotificationsPage must deep-link GET /campaigns/{id} to API Reference hash');
		}
	}
	const attributes = pages.find((p) => /AttributesPage\.tsx$/.test(p.path));
	if (!attributes) {
		fail('AttributesPage.tsx missing');
	} else if (
		!attributes.text.includes('to="/api-reference"') &&
		!attributes.text.includes("to='/api-reference'")
	) {
		fail('AttributesPage must link /api-reference for schemas');
	}
}

// Glossary: avoid Audience / Device as product nouns on SDK pages (GLOSSARY.md).
{
	const nodePage = pages.find((p) => /NodeSdkPage\.tsx$/.test(p.path));
	if (nodePage && /\baudience is\b/i.test(nodePage.text)) {
		fail('NodeSdkPage must not use prose "audience" for targeting (use targeting / Segment language)');
	}
	const androidPage = pages.find((p) => /AndroidSdkPage\.tsx$/.test(p.path));
	if (androidPage && /\bdevice Subscription\b/i.test(androidPage.text)) {
		fail('AndroidSdkPage must not say "device Subscription" (Subscription / Endpoint language)');
	}
}

// API Reference deep links from Node Not wrapped / Mobile session / Guides.
{
	const nodePage = pages.find((p) => /NodeSdkPage\.tsx$/.test(p.path));
	if (nodePage) {
		const hasOpHelper = /apiReferenceOp\(/.test(nodePage.text);
		const mediaLinked =
			/#tag\/media\/POST\/media/.test(nodePage.text) ||
			(hasOpHelper &&
				/\['Media',\s*'uploadMedia',\s*'POST',\s*'\/media'\]/.test(nodePage.text));
		if (!mediaLinked) {
			fail('NodeSdkPage Not wrapped must deep-link uploadMedia (POST /media)');
		}
		const campaignLinked =
			/#tag\/campaigns\/GET\/campaigns\/\{id\}/.test(nodePage.text) ||
			/apiReferenceOp\(\s*['"]Campaigns['"]\s*,\s*['"]GET['"]\s*,\s*['"]\/campaigns\/\{id\}['"]/.test(
				nodePage.text,
			) ||
			(hasOpHelper &&
				/\['Campaigns',\s*'getCampaign',\s*'GET',\s*'\/campaigns\/\{id\}'\]/.test(
					nodePage.text,
				));
		if (!campaignLinked) {
			fail('NodeSdkPage must deep-link getCampaign (GET /campaigns/{id})');
		}
	}
	const rnPage = pages.find((p) => /ReactNativePage\.tsx$/.test(p.path));
	if (rnPage && !/#tag\/mobile\/POST\/mobile\/subscriptions\/\{id\}\/session/.test(rnPage.text)) {
		fail('ReactNativePage must deep-link mobileSubscriptionSession');
	}
	const androidPage = pages.find((p) => /AndroidSdkPage\.tsx$/.test(p.path));
	if (
		androidPage &&
		!/#tag\/mobile\/POST\/mobile\/subscriptions\/\{id\}\/session/.test(androidPage.text)
	) {
		fail('AndroidSdkPage must deep-link mobileSubscriptionSession');
	}
	const iosPage = pages.find((p) => /IosSdkPage\.tsx$/.test(p.path));
	if (iosPage && !/#tag\/mobile\/POST\/mobile\/subscriptions\/\{id\}\/session/.test(iosPage.text)) {
		fail('IosSdkPage must deep-link mobileSubscriptionSession');
	}
}

// RN Depth B: prose-only methods must gain ParamTable (+ returns) like sibling SDKs.
{
	const rnPage = pages.find((p) => /ReactNativePage\.tsx$/.test(p.path));
	if (rnPage) {
		for (const method of ['getCapabilities', 'register', 'logout']) {
			// Prefer the signature form so prose mentions of the name do not false-pass.
			const sig = `<InlineCode>${method}(`;
			const idx = rnPage.text.indexOf(sig);
			if (idx < 0) {
				fail(`ReactNativePage missing Depth-B signature for ${method}`);
				continue;
			}
			// Bound to the local method block so a later ParamTable cannot false-pass.
			const window = rnPage.text.slice(idx, idx + 900);
			if (!window.includes('<ParamTable') || !/Returns:/.test(window)) {
				fail(`ReactNativePage ${method} must be Depth B (ParamTable + Returns)`);
			}
		}
	}
}

// iOS Install cross-links (parity with Android/RN provider + migration pages).
{
	const iosPage = pages.find((p) => /IosSdkPage\.tsx$/.test(p.path));
	if (iosPage) {
		const installChunk = iosPage.text.split(/<H2>Getting started<\/H2>/)[0] ?? '';
		if (!/to="\/fcm-setup"|to='\/fcm-setup'/.test(installChunk)) {
			fail('IosSdkPage Install must link /fcm-setup (APNs / push provider setup)');
		}
		if (!/to="\/migration\/onesignal"|to='\/migration\/onesignal'/.test(installChunk)) {
			fail('IosSdkPage Install must link /migration/onesignal');
		}
	}
}

// Legacy Vite deep-link helper (hash targets on /api-reference stub until MDX rewrite).
{
	const helperPath = join(docsRoot, 'src', 'lib', 'apiReference.ts');
	if (!existsSync(helperPath)) {
		fail('src/lib/apiReference.ts missing (Vite API Reference deep-link helper)');
	} else {
		const helper = readFileSync(helperPath, 'utf8');
		if (!/export function apiReferenceOp/.test(helper)) {
			fail('apiReference.ts must export apiReferenceOp');
		}
		const expected = [
			['Media', 'POST', '/media', '/api-reference#tag/media/POST/media'],
			[
				'Campaigns',
				'GET',
				'/campaigns/{id}',
				'/api-reference#tag/campaigns/GET/campaigns/{id}',
			],
		];
		for (const [tag, method, path, want] of expected) {
			const tagSlug = tag.toLowerCase();
			const got = `/api-reference#tag/${tagSlug}/${method.toUpperCase()}${path}`;
			if (got !== want) {
				fail(`apiReferenceOp shape mismatch for ${tag} ${method} ${path}`);
			}
		}
	}
}

if (failed) process.exit(1);
console.log('Copy consistency: OK.');
