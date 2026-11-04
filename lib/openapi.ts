import {createOpenAPI} from 'fumadocs-openapi/server';
import {
	openapiReferenceBaseDir,
	openapiSchemaId,
} from '../scripts/openapi-reference-config.mjs';
// Generated from public/openapi.yaml by `pnpm run sync:openapi`. Imported (not
// read from disk) so the spec is bundled into the Cloudflare Worker, which has
// no filesystem at request time.
import openapiDocument from './openapi-document.generated.json';

/**
 * Fumadocs OpenAPI server for the synced public contract.
 * Schema file is also served at `/openapi.yaml` via `public/`.
 *
 * Generation options must stay aligned with
 * `scripts/openapi-reference-config.mjs` (coverage gate).
 */
type SchemaInput = Exclude<
	NonNullable<NonNullable<Parameters<typeof createOpenAPI>[0]>['input']>,
	string[]
>[string];

export const openapi = createOpenAPI({
	input: {
		[openapiSchemaId]: openapiDocument as unknown as SchemaInput,
	},
});

/**
 * Virtual OpenAPI pages under `/reference/api/{tag}/{operationId}`.
 * Root `meta.json` is omitted so `content/docs/reference/api/meta.json`
 * can keep the hub `index` page first in the sidebar.
 */
export async function createOpenAPISource() {
	const source = await openapi.staticSource({
		baseDir: openapiReferenceBaseDir,
		per: 'operation',
		groupBy: 'tag',
		meta: true,
	});
	return {
		files: source.files.filter(
			(file) => file.path !== `${openapiReferenceBaseDir}/meta.json`,
		),
	};
}
