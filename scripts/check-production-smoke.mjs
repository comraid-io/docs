/**
 * Docs HTTP smoke: representative IA URLs (+ /openapi.yaml) succeed and look
 * like Fumadocs (not the old Vite SPA / Scalar).
 *
 * Default base: https://docs.comraid.io
 * Override for local verify: DOCS_BASE_URL=http://127.0.0.1:3000
 *
 * Seams (ticket 13):
 *   (a) external HTTP behavior of Docs surface
 *   (b) cutover/rollback procedure is documented on the ticket (not this script)
 */

const baseUrl = (process.env.DOCS_BASE_URL ?? 'https://docs.comraid.io').replace(
	/\/$/,
	'',
);

/** @type {Array<{path: string, mustInclude: string[], contentTypeHint?: RegExp}>} */
const checks = [
	{
		path: '/',
		mustInclude: ['Getting started', 'ComRaid', 'api.comraid.io'],
	},
	{
		path: '/get-started/authentication',
		mustInclude: ['Authentication', 'cr_sk_', 'Bearer'],
	},
	{
		path: '/sdks/node',
		mustInclude: ['@comraid/node', 'Node SDK'],
	},
	{
		path: '/guides/contacts',
		mustInclude: ['Contacts', 'external_user_id'],
	},
	{
		path: '/dashboard',
		mustInclude: ['Dashboard', 'operator console'],
	},
	{
		path: '/reference/api',
		mustInclude: ['API reference', 'OpenAPI'],
	},
	{
		path: '/openapi.yaml',
		mustInclude: ['openapi:', 'paths:'],
		contentTypeHint: /yaml|text|octet-stream/i,
	},
];

/** Markers that indicate the old Vite SPA / Scalar stack is still what we hit. */
const spaForbidden = [
	/@scalar\//i,
	/api-reference-react/i,
	/data-scalar/i,
	/id=["']root["'][^>]*>\s*<\/div>/i, // empty Vite root shell
];

/** Soft Fumadocs / Next markers (HTML pages only). */
const fumadocsHints = [/fumadocs/i, /__next/i, /data-theme/i];

/** @type {string[]} */
const errors = [];

/**
 * @param {string} path
 * @returns {Promise<{status: number, body: string, contentType: string}>}
 */
async function fetchPath(path) {
	const url = `${baseUrl}${path}`;
	const res = await fetch(url, {
		redirect: 'follow',
		headers: {accept: '*/*', 'user-agent': 'comraid-docs-smoke/1'},
	});
	const body = await res.text();
	const contentType = res.headers.get('content-type') ?? '';
	return {status: res.status, body, contentType};
}

function assertHttpOk(path, status) {
	if (status < 200 || status >= 400) {
		errors.push(`${path}: expected success status, got ${status}`);
	}
}

/**
 * @param {string} path
 * @param {string} body
 * @param {string[]} mustInclude
 */
function assertMarkers(path, body, mustInclude) {
	for (const needle of mustInclude) {
		if (!body.includes(needle)) {
			errors.push(`${path}: missing expected content marker ${JSON.stringify(needle)}`);
		}
	}
}

/**
 * @param {string} path
 * @param {string} body
 * @param {boolean} isYaml
 */
function assertNotSpa(path, body, isYaml) {
	if (isYaml) return;
	for (const re of spaForbidden) {
		if (re.test(body)) {
			errors.push(`${path}: looks like Vite SPA / Scalar (${re})`);
		}
	}
	const hasHint = fumadocsHints.some((re) => re.test(body));
	if (!hasHint) {
		errors.push(
			`${path}: no Fumadocs/Next marker found (expected fumadocs, __next, or data-theme)`,
		);
	}
}

async function main() {
	console.log(`Docs smoke against ${baseUrl}`);

	for (const check of checks) {
		let result;
		try {
			result = await fetchPath(check.path);
		} catch (err) {
			errors.push(`${check.path}: fetch failed (${err instanceof Error ? err.message : err})`);
			continue;
		}

		assertHttpOk(check.path, result.status);
		if (result.status >= 200 && result.status < 400) {
			assertMarkers(check.path, result.body, check.mustInclude);
			const isYaml = check.path.endsWith('.yaml') || check.path.endsWith('.yml');
			assertNotSpa(check.path, result.body, isYaml);
			if (check.contentTypeHint && !check.contentTypeHint.test(result.contentType)) {
				errors.push(
					`${check.path}: unexpected content-type ${JSON.stringify(result.contentType)}`,
				);
			}
		}
	}

	if (errors.length > 0) {
		console.error('Docs smoke: failed');
		for (const e of errors) console.error(`  ${e}`);
		process.exit(1);
	}

	console.log(`Docs smoke: ok (${checks.length} paths).`);
}

main();
