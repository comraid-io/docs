import {ApiReferenceReact} from '@scalar/api-reference-react';
import {Link} from 'react-router-dom';
import {DocPage, H2, InlineCode, P} from '@/components/DocPage';
import {useTheme} from '@/components/theme-provider';
import {API_BASE} from '@/lib/nav';

/** Absolute path on the docs host — never a monorepo-relative GitHub path. */
const OPENAPI_SPEC_PATH = '/openapi.yaml';

export function ApiReferencePage() {
	const {resolvedTheme} = useTheme();

	return (
		<DocPage
			className="max-w-none"
			title="API reference"
			description="Browse every public HTTP operation from the synced OpenAPI contract. Use Guides for how and when to call them."
		>
			<section className="space-y-3">
				<H2>Reference vs Guides</H2>
				<P>
					This page is the machine-readable <strong>Reference</strong>: every
					operation in{' '}
					<a
						className="font-medium text-foreground underline-offset-4 hover:underline"
						href={OPENAPI_SPEC_PATH}
					>
						{OPENAPI_SPEC_PATH}
					</a>{' '}
					(same origin), grouped by OpenAPI tags. Production server URL in the
					spec is <InlineCode>{API_BASE}</InlineCode>.
				</P>
				<P>
					<strong>Guides</strong> (sidebar) explain workflows — Authentication,
					Contacts, Notifications, Segments, and related topics — with narrative
					examples. Prefer Guides for integration decisions; use this Reference
					for exact paths, schemas, and status codes. SDK install and method
					docs live under{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/sdks/node"
					>
						SDKs
					</Link>
					.
				</P>
			</section>

			<section className="api-reference-scalar -mx-2 min-h-[70vh] sm:-mx-4">
				<ApiReferenceReact
					configuration={{
						url: OPENAPI_SPEC_PATH,
						withDefaultFonts: false,
						hideDarkModeToggle: true,
						forceDarkModeState: resolvedTheme,
						theme: 'none',
						layout: 'modern',
					}}
				/>
			</section>
		</DocPage>
	);
}
