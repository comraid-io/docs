#!/usr/bin/env node
/**
 * Copy-consistency: key public docs claims must match OpenAPI / product conventions.
 *
 * Scans the Fumadocs MDX tree (content/docs .mdx/.md files) and retained
 * examples/.
 *
 * Glossary alignment: docs use external_user_id, /messages, /campaigns, cr_sk_,
 * delivery outcomes sent/delivered/opened/failed/skipped, and the six Message statuses
 * scheduled/preparing/processing/completed/failed/cancelled.
 * Notification remains the push-facing guide title; the API path is /messages.
 *
 * Stub pages (body starts with `Stub:`) skip Depth-B / package presence checks so
 * content tickets 04–11 can rewrite greenfield MDX while banned-pattern gates stay on.
 * Once a page is no longer a stub, Depth-B expectations apply in MDX form.
 */

import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join, relative, sep} from 'node:path';
import {resolveOpenapiPaths} from './resolve-server.mjs';

const {docsRoot, publicPath, serverPath} = resolveOpenapiPaths();
const contentDir = join(docsRoot, 'content', 'docs');
const examplesDir = join(docsRoot, 'examples');
const examplePath = join(examplesDir, 'comraid.ts');
const specPath =
	serverPath && existsSync(serverPath) ? serverPath : publicPath;

/** Content file extensions scanned under content/docs. */
const CONTENT_EXTS = new Set(['.mdx', '.md']);
/** Example file extensions scanned under examples/. */
const EXAMPLE_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs']);

function walkFiles(dir, exts) {
	const out = [];
	if (!existsSync(dir)) return out;
	for (const ent of readdirSync(dir, {withFileTypes: true})) {
		const p = join(dir, ent.name);
		if (ent.isDirectory()) {
			out.push(...walkFiles(p, exts));
			continue;
		}
		const dot = ent.name.lastIndexOf('.');
		if (dot < 0) continue;
		const ext = ent.name.slice(dot).toLowerCase();
		if (exts.has(ext)) out.push(p);
	}
	return out;
}

/** True when MDX body (after frontmatter) is still a ticket-01 stub. */
function isStubPage(text) {
	const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
	return /^\s*Stub:/m.test(body);
}

function rel(p) {
	return relative(docsRoot, p).split(sep).join('/');
}

function pageBySuffix(pages, suffix) {
	const needle = suffix.split('/').join(sep);
	return pages.find((p) => {
		const r = rel(p.path);
		return (
			r === `content/docs/${suffix}` ||
			p.path.endsWith(`${sep}${needle}`) ||
			p.path.endsWith(suffix)
		);
	});
}

function homePage(pages) {
	return pages.find((p) => rel(p.path) === 'content/docs/index.mdx');
}

function hasMarkdownHeading(text, title) {
	return new RegExp(`^#{1,3}\\s+${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm').test(
		text,
	);
}

function hasDocsLink(text, path) {
	const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return (
		new RegExp(`\\]\\(${escaped}(?:#[^)]*)?\\)`).test(text) ||
		text.includes(`href="${path}"`) ||
		text.includes(`href='${path}'`) ||
		text.includes(`\`${path}\``)
	);
}

let failed = false;
function fail(msg) {
	console.error(`Copy consistency: ${msg}`);
	failed = true;
}

if (!existsSync(contentDir)) {
	fail('content/docs missing — copy scanner requires the Fumadocs MDX tree');
	process.exit(1);
}

const pages = walkFiles(contentDir, CONTENT_EXTS).map((p) => ({
	path: p,
	text: readFileSync(p, 'utf8'),
	stub: false,
}));
for (const page of pages) {
	page.stub = isStubPage(page.text);
}

if (pages.length === 0) {
	fail('no MDX/MD files under content/docs');
	process.exit(1);
}

const exampleFiles = walkFiles(examplesDir, EXAMPLE_EXTS).map((p) => ({
	path: p,
	text: readFileSync(p, 'utf8'),
}));
const exampleText = existsSync(examplePath) ? readFileSync(examplePath, 'utf8') : '';

const scanned = [...pages, ...exampleFiles];
const allPageText = pages.map((p) => p.text).join('\n');
const authoredPages = pages.filter((p) => !p.stub);
/** Authored narrative pages (excludes the always-present API Reference hub). */
const authoredNarrative = authoredPages.filter(
	(p) => !rel(p.path).startsWith('content/docs/reference/api/'),
);

console.log(
	`Copy consistency: scanning ${pages.length} MDX/MD files under content/docs` +
		` (${authoredPages.length} authored, ${pages.length - authoredPages.length} stub)` +
		(exampleFiles.length ? ` + ${exampleFiles.length} example file(s)` : ''),
);

// Guard: never treat Vite trees as the scan root.
for (const page of pages) {
	const r = rel(page.path);
	if (r.startsWith('src/site-pages/') || r.startsWith('src/pages/')) {
		fail(`scanner incorrectly included Vite page ${r}`);
	}
}

// Must not advertise /v1 public product paths in docs content.
for (const page of pages) {
	if (/\/v1\/(contacts|notifications|messages|media|segments|deliveries|endpoints|campaigns)/.test(page.text)) {
		fail(`${rel(page.path)} still documents /v1/... product paths`);
	}
}

// Legacy model names — forbidden in MDX and examples.
const legacyPatterns = [
	{re: /cr_live_/, label: 'cr_live_ (use cr_sk_)'},
	{re: /cr_test_/, label: 'cr_test_ (use cr_sk_; no sandbox/test key prefix)'},
	{re: /contact_endpoints/, label: 'contact_endpoints'},
	{
		// Exported CSV header; allow only on Import contacts (with external_user_id mapping).
		re: /\bexternal_id\b/,
		label: 'external_id (use external_user_id)',
		allowPath: /dashboard\/import-contacts\.mdx$/,
	},
	{
		re: /\/get-started\/migrate-from-onesignal/,
		label: 'removed /get-started/migrate-from-onesignal link (use /dashboard/import-contacts)',
	},
	{re: /provider_accepted/, label: 'provider_accepted (customer term is sent)'},
	{re: /partial_(?:failed|complete)\b/, label: 'partial Message status (use completed with failure counts)'},
	{re: /\/deliveries\/\{id\}\/received/, label: '/deliveries/{id}/received (use /delivered)'},
	{
		// API resource path — allow the docs guide route /guides/notifications.
		re: /(?:API_BASE\}\/notifications|(?:POST|GET|PUT|PATCH|DELETE)\s+[^\n]*\/notifications|`\/notifications(?!\/))/,
		label: 'API path /notifications (use /messages)',
	},
];

for (const file of scanned) {
	for (const {re, label, allowPath} of legacyPatterns) {
		if (allowPath && allowPath.test(file.path)) continue;
		if (re.test(file.text)) {
			fail(`${rel(file.path)} still mentions ${label}`);
		}
	}
	if (/<InlineCode>dead<\/InlineCode>|"dead"\s*:|status.*\bdead\b/i.test(file.text)) {
		fail(`${rel(file.path)} still teaches delivery status dead (use skipped)`);
	}
}

// Positive glossary claims — enforced once narrative MDX is authored (content tickets).
if (authoredNarrative.length > 0) {
	if (!/cr_sk_/.test(allPageText)) {
		fail('docs MDX must show cr_sk_ secret API keys');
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
} else {
	console.log(
		'Copy consistency: glossary positives deferred until non-stub MDX lands outside reference/api',
	);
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

// Install / package names on SDK pages — only when the MDX page is authored.
{
	const expected = [
		{suffix: 'sdks/node.mdx', needles: ['@comraid/node']},
		{suffix: 'sdks/react-native.mdx', needles: ['@comraid/react-native']},
		{suffix: 'sdks/android.mdx', needles: ['com.github.comraid-io:comraid-android']},
		{suffix: 'sdks/ios.mdx', needles: ['github.com/comraid-io/comraid-ios', 'ComRaid']},
	];
	for (const {suffix, needles} of expected) {
		const hit = pageBySuffix(pages, suffix);
		if (!hit) {
			fail(`missing docs page matching ${suffix}`);
			continue;
		}
		if (hit.stub) continue;
		for (const needle of needles) {
			if (!hit.text.includes(needle)) {
				fail(`${rel(hit.path)} must mention package ${needle}`);
			}
		}
	}
	const home = homePage(pages);
	if (!home) {
		fail('content/docs/index.mdx missing');
	} else if (!home.stub) {
		for (const needle of ['@comraid/node', '@comraid/react-native', 'com.github.comraid-io:comraid-android']) {
			if (!home.text.includes(needle)) {
				fail(`${rel(home.path)} must mention package ${needle}`);
			}
		}
	}
}

// Ack endpoints remain attribution-token auth (no API key claim for delivered/opened).
for (const file of scanned) {
	if (/Authorization: Bearer.*\/deliveries\/\{id\}\/(delivered|opened|received)/s.test(file.text)) {
		fail(`${rel(file.path)} must not imply Bearer API keys on delivery acknowledgement routes`);
	}
}

// Fumadocs API Reference hub (shipping Reference; no Scalar).
{
	const fumadocsHub = join(contentDir, 'reference', 'api', 'index.mdx');
	const hubPage = pageBySuffix(pages, 'reference/api/index.mdx');
	if (!existsSync(fumadocsHub) || !hubPage) {
		fail('content/docs/reference/api/index.mdx missing (Fumadocs API Reference hub)');
	} else {
		const hub = hubPage.text;
		if (!/\/openapi\.yaml/.test(hub)) {
			fail('Fumadocs API Reference hub must link /openapi.yaml');
		}
		if (!/Guides/i.test(hub) || !/Reference/i.test(hub)) {
			fail('Fumadocs API Reference hub must explain Reference vs Guides');
		}
		if (/@scalar\/api-reference-react/.test(hub)) {
			fail('Fumadocs API Reference hub must not embed @scalar/api-reference-react');
		}
	}
}

// --- Depth-B checks (authored MDX only; content tickets 06–10) ---

{
	const nodePage = pageBySuffix(pages, 'sdks/node.mdx');
	if (!nodePage) {
		fail('content/docs/sdks/node.mdx missing');
	} else if (!nodePage.stub) {
		const text = nodePage.text;
		for (const h2 of ['Install', 'Getting started', 'Method reference']) {
			if (!hasMarkdownHeading(text, h2)) {
				fail(`sdks/node.mdx must include heading "${h2}"`);
			}
		}
		for (const needle of [
			'Not wrapped',
			'Errors',
			'comraid.request',
			'push.send',
			'push.broadcast',
			'push.multiSend',
			'push.uploadMedia',
			'push.get',
			'push.cancel',
			'campaigns.get',
			'campaigns.cancel',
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
			'/reference/api',
			'completed',
			'github.com/comraid-io/comraid-node',
		]) {
			if (!text.includes(needle)) {
				fail(`sdks/node.mdx must document ${needle}`);
			}
		}
		if (/coming soon/i.test(text)) {
			fail('sdks/node.mdx must not remain a stub (still says "coming soon")');
		}
		const lines = text.split('\n').length;
		if (lines < 200) {
			fail(`sdks/node.mdx too short for Depth-B method reference (${lines} lines; need >= 200)`);
		}
		if (/\baudience is\b/i.test(text)) {
			fail('sdks/node.mdx must not use prose "audience" for targeting (use targeting / Segment language)');
		}
		const mediaLinked =
			text.includes('/reference/api/media/uploadMedia') ||
			/#tag\/media\/POST\/media/.test(text);
		if (!mediaLinked) {
			fail('sdks/node.mdx must deep-link uploadMedia (POST /media)');
		}
		const campaignLinked =
			text.includes('/reference/api/campaigns/getCampaign') ||
			/#tag\/campaigns\/GET\/campaigns\/\{id\}/.test(text);
		if (!campaignLinked) {
			fail('sdks/node.mdx must deep-link getCampaign (GET /campaigns/{id})');
		}
	}
}

{
	const androidPage = pageBySuffix(pages, 'sdks/android.mdx');
	if (!androidPage) {
		fail('content/docs/sdks/android.mdx missing');
	} else if (!androidPage.stub) {
		const t = androidPage.text;
		if (/coming soon/i.test(t)) {
			fail('sdks/android.mdx still stub (coming soon)');
		}
		for (const h2 of ['Install', 'Getting started', 'Method reference', 'Errors']) {
			if (!hasMarkdownHeading(t, h2)) {
				fail(`sdks/android.mdx must include heading ${h2}`);
			}
		}
		if (!/com\.github\.comraid-io:comraid-android/.test(t)) {
			fail('sdks/android.mdx must document coordinate com.github.comraid-io:comraid-android');
		}
		if (!/mobileSubscriptionSession|HTTP-only|no SDK method/i.test(t)) {
			fail('sdks/android.mdx must note mobileSubscriptionSession runs automatically (no public method)');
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
			'pauseTimer',
			'resumeTimer',
			'cancelTimer',
			'timers',
			'cancel',
			'pendingSchedules',
		];
		for (const method of requiredMethods) {
			if (!t.includes(method)) {
				fail(`sdks/android.mdx must document ${method}`);
			}
		}
		for (const err of [
			'NotConfigured',
			'NotReady',
			'InvalidSchedule',
			'ExactAlarmUnavailable',
			'TimerNotFound',
			'TimerNotPaused',
			'ApiError',
		]) {
			if (!t.includes(err)) {
				fail(`sdks/android.mdx Errors must cover ComRaidException.${err}`);
			}
		}
		if (!/github\.com\/comraid-io\/comraid-android|docs\.comraid\.io\/sdks\/android/.test(t) &&
			!/comraid-android/.test(t)) {
			fail('sdks/android.mdx must cross-link the Android SDK README / package');
		}
		if (!hasDocsLink(t, '/guides/acknowledgements') && !t.includes('/guides/acknowledgements')) {
			fail('sdks/android.mdx must link Acknowledgements guide');
		}
		if (!hasDocsLink(t, '/reference/api') && !t.includes('/reference/api')) {
			fail('sdks/android.mdx must link API Reference for HTTP-only session');
		}
		if (!/external_user_id/.test(t)) {
			fail('sdks/android.mdx must use external_user_id');
		}
		if (/\bexternal_id\b/.test(t)) {
			fail('sdks/android.mdx must not use legacy external_id');
		}
		if (/\bdevice Subscription\b/i.test(t)) {
			fail('sdks/android.mdx must not say "device Subscription" (Subscription / Endpoint language)');
		}
		if (
			!t.includes('/reference/api/mobile/mobileSubscriptionSession') &&
			!/#tag\/mobile\/POST\/mobile\/subscriptions\/\{id\}\/session/.test(t)
		) {
			fail('sdks/android.mdx must deep-link mobileSubscriptionSession');
		}
	}
}

{
	const rnPage = pageBySuffix(pages, 'sdks/react-native.mdx');
	if (!rnPage) {
		fail('content/docs/sdks/react-native.mdx missing');
	} else if (!rnPage.stub) {
		for (const h2 of ['Install', 'Getting started', 'Method reference']) {
			if (!hasMarkdownHeading(rnPage.text, h2)) {
				fail(`sdks/react-native.mdx must include heading "${h2}"`);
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
				fail(`sdks/react-native.mdx still documents stale surface: ${label}`);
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
			'pauseTimer',
			'resumeTimer',
			'cancelTimer',
			'timers',
			'pendingSchedules',
			'ConfigureOptions',
			'apnsEnvironment',
			'plugins',
			'"@comraid/react-native"',
			'SubscribeBanner',
		];
		for (const needle of required) {
			if (!rnPage.text.includes(needle)) {
				fail(`sdks/react-native.mdx missing Depth-B surface: ${needle}`);
			}
		}
		if (/ComRaid\.optIn\s*\(/.test(rnPage.text) || /ComRaid\.optOut\s*\(/.test(rnPage.text)) {
			fail('sdks/react-native.mdx must not advertise ComRaid.optIn/optOut in examples');
		}
		if (
			/`optIn\(|`optOut\(|optIn\(|optOut\(/.test(rnPage.text) &&
			(/###?\s+optIn\b/.test(rnPage.text) || /###?\s+optOut\b/.test(rnPage.text))
		) {
			fail('sdks/react-native.mdx must not document optIn/optOut method signatures');
		}
		if (/\bOptInBanner\b/.test(rnPage.text) || /<OptIn[\s/>]/.test(rnPage.text)) {
			fail('sdks/react-native.mdx must not name SubscribeBanner as OptIn');
		}
		if (!hasMarkdownHeading(rnPage.text, 'Errors')) {
			fail('sdks/react-native.mdx must include an Errors subsection');
		}
		if (
			!rnPage.text.includes('/reference/api/mobile/mobileSubscriptionSession') &&
			!/#tag\/mobile\/POST\/mobile\/subscriptions\/\{id\}\/session/.test(rnPage.text)
		) {
			fail('sdks/react-native.mdx must deep-link mobileSubscriptionSession');
		}
		for (const method of ['getCapabilities', 'register', 'logout']) {
			const sigRe = new RegExp('`' + method + '\\(');
			const idx = rnPage.text.search(sigRe);
			if (idx < 0) {
				fail(`sdks/react-native.mdx missing Depth-B signature for ${method}`);
				continue;
			}
			const window = rnPage.text.slice(idx, idx + 1200);
			if (!/\|.*Param|\*\*Parameters\*\*|Parameters/i.test(window) || !/Returns:/i.test(window)) {
				fail(`sdks/react-native.mdx ${method} must be Depth B (parameters table + Returns)`);
			}
		}
	}
}

{
	const ackPage = pageBySuffix(pages, 'guides/acknowledgements.mdx');
	if (ackPage && !ackPage.stub) {
		if (
			/@comraid\/react-native\/expo/.test(ackPage.text) ||
			/initialize\(['"]cr_app_/.test(ackPage.text) ||
			/storage:\s*AsyncStorage/.test(ackPage.text)
		) {
			fail('guides/acknowledgements.mdx RN sample still uses stale initialize / expo entry');
		}
		if (/ComRaidClient\.initialize/.test(ackPage.text)) {
			fail('guides/acknowledgements.mdx still references ComRaidClient.initialize');
		}
	}
}

{
	const iosPage = pageBySuffix(pages, 'sdks/ios.mdx');
	if (!iosPage) {
		fail('content/docs/sdks/ios.mdx must exist');
	} else if (!iosPage.stub) {
		const t = iosPage.text;
		if (/coming soon/i.test(t)) {
			fail('sdks/ios.mdx must not remain a stub (remove "coming soon")');
		}
		for (const h2 of ['Install', 'Getting started', 'Method reference']) {
			if (!hasMarkdownHeading(t, h2)) {
				fail(`sdks/ios.mdx must include heading "${h2}"`);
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
			'invalidConfiguration',
		]) {
			if (!t.includes(method)) {
				fail(`sdks/ios.mdx must document ${method}`);
			}
		}
		if (!hasMarkdownHeading(t, 'Errors')) {
			fail('sdks/ios.mdx must include an Errors subsection');
		}
		if (!/ComRaidError/.test(t)) {
			fail('sdks/ios.mdx must document ComRaidError');
		}
		if (!/Objective-C|ObjC|ComRaidObjCBridge/.test(t)) {
			fail('sdks/ios.mdx must note the Objective-C bridge subset');
		}
		if (!/mobileSubscriptionSession|\/session/.test(t) || !/automatically|HTTP-only|not wrapped|no.*SDK wrapper/i.test(t)) {
			fail('sdks/ios.mdx must document that mobileSubscriptionSession runs automatically (no public method)');
		}
		if (!/external_user_id/.test(t)) {
			fail('sdks/ios.mdx must use external_user_id');
		}
		if (!/github\.com\/comraid-io\/comraid-ios|comraid-ios\/README/.test(t)) {
			fail('sdks/ios.mdx must cross-link the iOS README');
		}
		if (
			!t.includes('/reference/api/mobile/mobileSubscriptionSession') &&
			!/#tag\/mobile\/POST\/mobile\/subscriptions\/\{id\}\/session/.test(t)
		) {
			fail('sdks/ios.mdx must deep-link mobileSubscriptionSession');
		}
		const installChunk = t.split(/^##\s+Getting started\s*$/m)[0] ?? '';
		if (
			!hasDocsLink(installChunk, '/get-started/push-providers') &&
			!installChunk.includes('/get-started/push-providers')
		) {
			fail('sdks/ios.mdx Install must link /get-started/push-providers (APNs / push provider setup)');
		}
		if (
			!hasDocsLink(installChunk, '/dashboard/import-contacts') &&
			!installChunk.includes('/dashboard/import-contacts')
		) {
			fail('sdks/ios.mdx Install must link /dashboard/import-contacts');
		}
	}
}

// Rate Limits mobile table — authored reference page only.
{
	const ratePage = pageBySuffix(pages, 'reference/rate-limits.mdx');
	if (!ratePage) {
		fail('content/docs/reference/rate-limits.mdx missing');
	} else if (!ratePage.stub && existsSync(specPath)) {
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
				fail(`reference/rate-limits.mdx must list Mobile path ${pathNeedle}`);
			}
			const rowRe = new RegExp(
				`${method}[^\n]*${pathNeedle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
				'i',
			);
			if (!rowRe.test(ratePage.text)) {
				fail(`reference/rate-limits.mdx must list ${method} ${pathNeedle}`);
			}
		}
	}
}

// Guides: Mobile session / opt-in / opt-out / mobile attributes — when guides are authored.
{
	const guides = [
		pageBySuffix(pages, 'get-started/authentication.mdx'),
		pageBySuffix(pages, 'guides/endpoints.mdx'),
		pageBySuffix(pages, 'guides/contact-attributes.mdx'),
		pageBySuffix(pages, 'guides/acknowledgements.mdx'),
		homePage(pages),
	].filter((p) => p && !p.stub);

	if (guides.length > 0) {
		const guideText = guides.map((p) => p.text).join('\n');
		const gaps = [
			{
				label: 'mobile session (recorded automatically by the SDKs)',
				ok:
					/\/mobile\/subscriptions\/\{'?\{id\}'?\}\/session|\/session/.test(guideText) &&
					/automatically|HTTP-only|no SDK (method|wrapper)|not wrapped/i.test(guideText),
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
		if (!hasDocsLink(guideText, '/reference/api') && !guideText.includes('/reference/api')) {
			fail('Guides Mobile coverage must link to /reference/api for schemas');
		}
	}
}

// Guides slim: Notifications + Contact attributes — authored only.
{
	const notifications = pageBySuffix(pages, 'guides/notifications.mdx');
	if (!notifications) {
		fail('content/docs/guides/notifications.mdx missing');
	} else if (!notifications.stub) {
		if (!hasDocsLink(notifications.text, '/reference/api') && !notifications.text.includes('/reference/api')) {
			fail('guides/notifications.mdx must link /reference/api for full schemas');
		}
		const mediaLinked =
			notifications.text.includes('/reference/api/media/uploadMedia') ||
			/#tag\/media\/POST\/media/.test(notifications.text);
		if (!mediaLinked) {
			fail('guides/notifications.mdx must deep-link POST /media to API Reference');
		}
		const campaignLinked =
			notifications.text.includes('/reference/api/campaigns/getCampaign') ||
			/#tag\/campaigns\/GET\/campaigns\/\{id\}/.test(notifications.text);
		if (!campaignLinked) {
			fail('guides/notifications.mdx must deep-link GET /campaigns/{id} to API Reference');
		}
	}
	const attributes = pageBySuffix(pages, 'guides/contact-attributes.mdx');
	if (!attributes) {
		fail('content/docs/guides/contact-attributes.mdx missing');
	} else if (
		!attributes.stub &&
		!hasDocsLink(attributes.text, '/reference/api') &&
		!attributes.text.includes('/reference/api')
	) {
		fail('guides/contact-attributes.mdx must link /reference/api for schemas');
	}
}

// --- Depth-B: Dashboard + narrative Reference (ticket 10) ---
// Dashboard pages are task-first guides: each must keep its core sections,
// link the guides it summarises, and end with a "From the API" pointer.

const dashboardPageSpecs = [
	{
		file: 'dashboard/index.mdx',
		headings: ['Who uses it', 'Getting started', 'Navigation', 'Roles'],
		needles: [
			'admin',
			'operator',
			'/dashboard/auth',
			'/dashboard/push-setup',
			'/dashboard/push',
			'/dashboard/audience',
			'/dashboard/test-devices',
			'/dashboard/segments',
			'/dashboard/keys',
		],
	},
	{
		file: 'dashboard/push-setup.mdx',
		headings: [
			'Connect Android (FCM)',
			'Connect iOS (APNs)',
			'Copy the App ID',
			'Set up Android notification categories',
			'Set up identity verification',
			'From the API',
		],
		needles: [
			'cr_app_',
			'cr_sk_',
			'/mobile/',
			'.p8',
			'comraid:identity',
			'Test send',
			'/get-started/push-providers',
			'/get-started/authentication',
			'/reference/notification-attribution',
		],
		patterns: [
			[/publishable/i, 'must describe App ID as publishable'],
			[/Admins only/, 'must say Push settings are Admin-only'],
		],
	},
	{
		file: 'dashboard/push.mdx',
		headings: [
			'Send your first Notification',
			'Test before you send',
			'Schedule a Notification',
			'Track delivery',
			'Cancel a Notification',
			'Troubleshooting',
			'From the API',
		],
		needles: [
			'Test send',
			'Single send',
			'Multi-send',
			'/messages',
			'/campaigns',
			'external_user_id',
			'/dashboard/push-setup',
			'/guides/notifications',
			'scheduled',
			'preparing',
			'processing',
		],
	},
	{
		file: 'dashboard/audience.mdx',
		headings: ['Find a Contact', 'Devices', 'Add a Contact', 'Import contacts', 'From the API'],
		needles: [
			'external_user_id',
			'/guides/contacts',
			'/guides/endpoints',
			'/dashboard/test-devices',
			'/dashboard/segments',
			'/dashboard/import-contacts',
		],
	},
	{
		file: 'dashboard/import-contacts.mdx',
		allowExternalId: true,
		headings: [
			'Import modes',
			'Required headers',
			'Column selection',
			'Supported optional columns',
			'Attributes and tags',
			'Opt-out behavior',
		],
		needles: [
			'Import from OneSignal',
			'Import from another ComRaid project',
			'Custom CSV',
			'push_token',
			'identifier',
			'token',
			'platform',
			'device_type',
			'channel',
			'external_user_id',
			'external_id',
			'tags',
			'subscribed',
			'unsubscribed_at',
			'Import',
		],
		patterns: [
			[/preview/i, 'must document the preview step before confirmation'],
			[/checked by default|uncheck/i, 'must document preview column selection'],
			[/queued|processing|background job/i, 'must document the background job flow'],
		],
	},
	{
		file: 'dashboard/test-devices.mdx',
		headings: ['Add your phone', 'Manage the list', 'From the API'],
		needles: ['Test send', 'Add to Test devices', '/guides/endpoints'],
	},
	{
		file: 'dashboard/segments.mdx',
		headings: ['Built-in Segments', 'Create a Segment', 'Edit, archive, and restore', 'From the API'],
		needles: ['Everyone', 'All rules', '/guides/segments'],
	},
	{
		file: 'dashboard/keys.mdx',
		headings: ['Create a key', 'Revoke a key', 'Rotating an API key', 'From the API'],
		needles: ['cr_sk_', 'cr_app_', '/get-started/authentication', '/dashboard/push-setup'],
		patterns: [
			[/Keep secret keys on your server|server secrets|backend-only/i, 'must warn that API keys stay on the server'],
			[/only shown once|shown once/i, 'must say the key is shown once'],
			[
				/do(?:es)? not expire|don't expire|do not expire/i,
				'must say API keys do not expire',
			],
			[
				/Create a new key[\s\S]*[Dd]eploy[\s\S]*[Rr]evoke/,
				'must say rotate by create → deploy → revoke',
			],
		],
	},
	{
		file: 'dashboard/auth.mdx',
		headings: ['Create your account', 'Roles', 'Invite your team', 'Organizations and Projects', 'From the API'],
		needles: ['Invitation', 'Forgot password', 'Admin', 'Operator', '/dashboard/keys'],
	},
];

for (const spec of dashboardPageSpecs) {
	const page = pageBySuffix(pages, spec.file);
	if (!page) {
		fail(`content/docs/${spec.file} missing`);
		continue;
	}
	if (page.stub) continue;
	const t = page.text;
	for (const h2 of spec.headings) {
		if (!hasMarkdownHeading(t, h2)) {
			fail(`${spec.file} must include heading "${h2}"`);
		}
	}
	for (const needle of spec.needles) {
		if (!t.includes(needle)) {
			fail(`${spec.file} must document ${needle}`);
		}
	}
	for (const [pattern, message] of spec.patterns ?? []) {
		if (!pattern.test(t)) {
			fail(`${spec.file} ${message}`);
		}
	}
	if (!spec.allowExternalId && /\bexternal_id\b/.test(t)) {
		fail(`${spec.file} must not use legacy external_id`);
	}
	if (/\*\*Send test\*\*/.test(t)) {
		fail(`${spec.file} must call the composer button "Test send", not "Send test"`);
	}
}

{
	const errors = pageBySuffix(pages, 'reference/errors.mdx');
	if (!errors) {
		fail('content/docs/reference/errors.mdx missing');
	} else if (!errors.stub) {
		const t = errors.text;
		for (const h2 of ['Error shape', 'Status codes', 'Common codes']) {
			if (!hasMarkdownHeading(t, h2)) {
				fail(`reference/errors.mdx must include heading "${h2}"`);
			}
		}
		for (const needle of [
			'"code"',
			'429',
			'rate_limited',
			'Retry-After',
			'/reference/rate-limits',
			'contact_not_found',
			'idempotency_conflict',
		]) {
			if (!t.includes(needle)) {
				fail(`reference/errors.mdx must document ${needle}`);
			}
		}
	}
}

{
	const rate = pageBySuffix(pages, 'reference/rate-limits.mdx');
	if (!rate) {
		fail('content/docs/reference/rate-limits.mdx missing');
	} else if (!rate.stub) {
		const t = rate.text;
		for (const h2 of ['Overview', 'Mobile endpoints', 'Over-limit response']) {
			if (!hasMarkdownHeading(t, h2)) {
				fail(`reference/rate-limits.mdx must include heading "${h2}"`);
			}
		}
		for (const needle of [
			'X-ComRaid-App-Id',
			'rate_limited',
			'Retry-After',
			'/reference/api',
			'/reference/errors',
		]) {
			if (!t.includes(needle)) {
				fail(`reference/rate-limits.mdx must document ${needle}`);
			}
		}
	}
}

{
	const attribution = pageBySuffix(pages, 'reference/notification-attribution.mdx');
	if (!attribution) {
		fail('content/docs/reference/notification-attribution.mdx missing');
	} else if (!attribution.stub) {
		const t = attribution.text;
		for (const h2 of [
			'Not the same as contact attributes',
			'Reserved keys',
			'Product-owned conversions',
		]) {
			if (!hasMarkdownHeading(t, h2)) {
				fail(`reference/notification-attribution.mdx must include heading "${h2}"`);
			}
		}
		for (const needle of [
			'cr_message_id',
			'cr_delivery_id',
			'cr_attribution_token',
			'cr_message_recipient_id',
			'Presentation hint',
			'Attribution key',
			'/guides/contact-attributes',
			'/guides/acknowledgements',
			'/deliveries/',
		]) {
			if (!t.includes(needle)) {
				fail(`reference/notification-attribution.mdx must document ${needle}`);
			}
		}
	}
}

// Ticket npc-06: SDK pages + acknowledgements link to the single Reserved-key table.
{
	for (const suffix of [
		'sdks/android.mdx',
		'sdks/ios.mdx',
		'sdks/react-native.mdx',
		'guides/acknowledgements.mdx',
	]) {
		const page = pageBySuffix(pages, suffix);
		if (!page) {
			fail(`content/docs/${suffix} missing`);
			continue;
		}
		if (page.stub) continue;
		if (
			!hasDocsLink(page.text, '/reference/notification-attribution') &&
			!page.text.includes('/reference/notification-attribution')
		) {
			fail(`${suffix} must link to /reference/notification-attribution Reserved-key table`);
		}
	}
}

// --- Ticket 12: RS256 identity snippet + API key rotation ---
{
	const auth = pageBySuffix(pages, 'get-started/authentication.mdx');
	if (!auth) {
		fail('content/docs/get-started/authentication.mdx missing');
	} else if (!auth.stub) {
		const t = auth.text;
		if (!/openssl\s+genrsa[\s\S]*2048/i.test(t)) {
			fail(
				'get-started/authentication.mdx must show openssl genrsa for an RS256 key pair (2048+ bits)',
			);
		}
		if (!/openssl\s+rsa[\s\S]*-pubout/i.test(t)) {
			fail('get-started/authentication.mdx must show openssl rsa -pubout for the public key');
		}
		if (!/only RS256 is supported in V1|RS256 only in V1|V1 supports only RS256/i.test(t)) {
			fail('get-started/authentication.mdx must say only RS256 is supported in V1');
		}
		if (!/\bkid\b/.test(t) || !/comraid:identity/.test(t)) {
			fail(
				'get-started/authentication.mdx must document JWT kid and audience comraid:identity',
			);
		}
		if (
			!/identity\.createToken|jsonwebtoken|jose|SignJWT|jwt\.sign/.test(t) ||
			!/external_user_id/.test(t)
		) {
			fail(
				'get-started/authentication.mdx must include a Node signing example with kid/aud/claims',
			);
		}
		if (!hasMarkdownHeading(t, 'Rotating an API key')) {
			fail('get-started/authentication.mdx must include heading "Rotating an API key"');
		}
		if (!/do(?:es)? not expire|don't expire|do not expire/i.test(t)) {
			fail('get-started/authentication.mdx must say API keys do not expire');
		}
		if (!/Create a new key[\s\S]*[Dd]eploy[\s\S]*[Rr]evoke/.test(t)) {
			fail(
				'get-started/authentication.mdx must say rotate by create → deploy → revoke',
			);
		}
	}

	const pushSetup = pageBySuffix(pages, 'dashboard/push-setup.mdx');
	if (pushSetup && !pushSetup.stub) {
		const t = pushSetup.text;
		if (!/openssl\s+genrsa[\s\S]*2048/i.test(t)) {
			fail(
				'dashboard/push-setup.mdx must show openssl genrsa for an RS256 key pair (2048+ bits)',
			);
		}
		if (
			!/identity\.createToken|jsonwebtoken|jose|SignJWT|jwt\.sign/.test(t) ||
			!/comraid:identity/.test(t)
		) {
			fail(
				'dashboard/push-setup.mdx must include a Node signing example with kid/aud claims',
			);
		}
	}
}

if (failed) process.exit(1);
console.log('Copy consistency: OK.');
