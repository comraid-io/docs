/**
 * Scalar single-document hash deep links for `/api-reference`.
 *
 * With one OpenAPI source, Scalar strips the document slug from the URL. Default
 * operation ids are `{doc}/tag/{tagSlug}/{METHOD}{path}` → hash
 * `#tag/{tagSlug}/{METHOD}{path}` (e.g. `#tag/media/POST/media`).
 *
 * @see @scalar/workspace-store get-navigation-options (getMethodId + path)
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
