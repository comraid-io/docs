/**
 * Legacy Vite SPA deep links for `/api-reference` (stub until content cutover).
 *
 * Shipping Docs use Fumadocs OpenAPI under `/reference/api/{tag}/{operationId}`.
 * These hash links remain for temporary Vite pages only.
 */
export function apiReferenceOp(tag: string, method: string, path: string): string {
	const tagSlug = tag
		.trim()
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, '-')
		.replace(/^-+|-+$/g, '');
	const verb = method.trim().toUpperCase();
	const opPath = path.startsWith('/') ? path : `/${path}`;
	return `/api-reference#tag/${tagSlug}/${verb}${opPath}`;
}
