import {createOpenAPI} from 'fumadocs-openapi/server';
import {
	openapiPublicRelativePath,
	openapiReferenceSourceOptions,
	openapiSchemaId,
} from '../scripts/openapi-reference-config.mjs';

/**
 * Fumadocs OpenAPI server for the synced public contract.
 * Schema file is also served at `/openapi.yaml` via `public/`.
 *
 * Generation options come from `scripts/openapi-reference-config.mjs`
 * (shared with the coverage gate).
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
	const source = await openapi.staticSource(openapiReferenceSourceOptions);
	return {
		files: source.files.filter(
			(file) =>
				file.path !== `${openapiReferenceSourceOptions.baseDir}/meta.json`,
		),
	};
}
