#!/usr/bin/env node
/**
 * Stub route presence: every IA URL from the Fumadocs migration spec must map
 * to an MDX file under content/docs (section-prefixed kebab-case paths).
 */

import {existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contentRoot = join(root, 'content', 'docs');

/** @type {Array<{url: string, file: string}>} */
const required = [
	{url: '/', file: 'index.mdx'},
	{url: '/get-started/quickstart', file: 'get-started/quickstart.mdx'},
	{url: '/get-started/authentication', file: 'get-started/authentication.mdx'},
	{url: '/get-started/push-providers', file: 'get-started/push-providers.mdx'},
	{
		url: '/dashboard/import-contacts',
		file: 'dashboard/import-contacts.mdx',
	},
	{
		url: '/get-started/migrate-from-rnfirebase',
		file: 'get-started/migrate-from-rnfirebase.mdx',
	},
	{url: '/sdks/node', file: 'sdks/node.mdx'},
	{url: '/sdks/android', file: 'sdks/android.mdx'},
	{url: '/sdks/ios', file: 'sdks/ios.mdx'},
	{url: '/sdks/react-native', file: 'sdks/react-native.mdx'},
	{url: '/guides/contacts', file: 'guides/contacts.mdx'},
	{url: '/guides/contact-attributes', file: 'guides/contact-attributes.mdx'},
	{url: '/guides/endpoints', file: 'guides/endpoints.mdx'},
	{url: '/guides/logout-and-offboarding', file: 'guides/logout-and-offboarding.mdx'},
	{url: '/guides/notifications', file: 'guides/notifications.mdx'},
	{url: '/guides/scheduling', file: 'guides/scheduling.mdx'},
	{url: '/guides/categories', file: 'guides/categories.mdx'},
	{url: '/guides/identity-verification', file: 'guides/identity-verification.mdx'},
	{url: '/guides/deep-linking', file: 'guides/deep-linking.mdx'},
	{url: '/guides/local-notifications', file: 'guides/local-notifications.mdx'},
	{url: '/guides/segments', file: 'guides/segments.mdx'},
	{url: '/guides/replacing-fcm-topics', file: 'guides/replacing-fcm-topics.mdx'},
	{url: '/guides/acknowledgements', file: 'guides/acknowledgements.mdx'},
	{url: '/guides/best-practices', file: 'guides/best-practices.mdx'},
	{url: '/guides/troubleshooting', file: 'guides/troubleshooting.mdx'},
	{url: '/dashboard', file: 'dashboard/index.mdx'},
	{url: '/dashboard/auth', file: 'dashboard/auth.mdx'},
	{url: '/dashboard/push-setup', file: 'dashboard/push-setup.mdx'},
	{url: '/dashboard/push', file: 'dashboard/push.mdx'},
	{url: '/dashboard/audience', file: 'dashboard/audience.mdx'},
	{url: '/dashboard/test-devices', file: 'dashboard/test-devices.mdx'},
	{url: '/dashboard/segments', file: 'dashboard/segments.mdx'},
	{url: '/dashboard/keys', file: 'dashboard/keys.mdx'},
	{url: '/reference/api', file: 'reference/api.mdx'},
	{url: '/reference/errors', file: 'reference/errors.mdx'},
	{url: '/reference/rate-limits', file: 'reference/rate-limits.mdx'},
	{
		url: '/reference/notification-attribution',
		file: 'reference/notification-attribution.mdx',
	},
	{url: '/reference/changelog', file: 'reference/changelog.mdx'},
];

/** Accept either `path.mdx` or `path/index.mdx` (folder hubs for child pages). */
function resolveContentFile(file) {
	const direct = join(contentRoot, file);
	if (existsSync(direct)) return file;
	if (file.endsWith('.mdx')) {
		const asIndex = join(file.slice(0, -'.mdx'.length), 'index.mdx');
		if (existsSync(join(contentRoot, asIndex))) return asIndex;
	}
	return null;
}

const missing = required.filter(({file}) => !resolveContentFile(file));

if (missing.length > 0) {
	console.error('Stub routes: missing MDX content for IA URLs:');
	for (const {url, file} of missing) {
		console.error(`  ${url}  →  content/docs/${file} (or ${file.replace(/\.mdx$/, '/index.mdx')})`);
	}
	process.exit(1);
}

console.log(`Stub routes: ok (${required.length} IA paths present under content/docs).`);
