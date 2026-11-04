import {createOpenAPI} from 'fumadocs-openapi/server';
import {
	openapiPublicRelativePath,
	openapiReferenceBaseDir,
	openapiSchemaId,
} from '../scripts/openapi-reference-config.mjs';

/**
 * Fumadocs OpenAPI server for the synced public contract.
 * Schema file is also served at `/openapi.yaml` via `public/`.
 *
 * Generation options must stay aligned with
 * `scripts/openapi-reference-config.mjs` (coverage gate).
 */
export const openapi = createOpenAPI({
	input: {
		[openapiSchemaId]: `./${openapiPublicRelativePath}`,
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
