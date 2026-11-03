/**
 * Shared Fumadocs OpenAPI Reference generation options.
 *
 * Used by lib/openapi.ts (shipping Next app) and
 * scripts/check-openapi-reference.mjs (coverage gate). Keep these in sync by
 * importing this module from both sides — do not duplicate the options object.
 */

/** Virtual content dir so generated operation pages sit under `/reference/api/...`. */
export const openapiReferenceBaseDir = 'reference/api';

/**
 * Stable schema id (URL-safe). Prefer a named record over a bare path so the
 * document id is `openapi`, not an absolute filesystem path.
 */
export const openapiSchemaId = 'openapi';

/** Relative to docs repo root; Next also serves this at `/openapi.yaml`. */
export const openapiPublicRelativePath = 'public/openapi.yaml';

/** Options passed to `openapi.staticSource()` / equivalent generation. */
export const openapiReferenceSourceOptions = /** @type {const} */ ({
	baseDir: openapiReferenceBaseDir,
	per: 'operation',
	groupBy: 'tag',
	meta: true,
});
