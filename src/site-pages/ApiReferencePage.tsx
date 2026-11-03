import {Link} from 'react-router-dom';
import {DocPage, H2, InlineCode, P} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

/** Absolute path on the docs host — never a monorepo-relative GitHub path. */
const OPENAPI_SPEC_PATH = '/openapi.yaml';

/**
 * Legacy Vite SPA stub. Shipping Docs use Fumadocs OpenAPI under `/reference/api`
 * (Next). Scalar is removed from Docs dependencies.
 */
export function ApiReferencePage() {
	return (
		<DocPage
			title="API reference"
			description="Browse every public HTTP operation from the synced OpenAPI contract. Use Guides for how and when to call them."
		>
			<section className="space-y-3">
				<H2>Reference vs Guides</H2>
				<P>
					The interactive API Reference ships on the Fumadocs Docs app at{' '}
					<InlineCode>/reference/api</InlineCode> (run{' '}
					<InlineCode>pnpm run dev</InlineCode>
					). This legacy Vite page no longer embeds Scalar.
				</P>
				<P>
					The machine-readable contract remains at{' '}
					<a
						className="font-medium text-foreground underline-offset-4 hover:underline"
						href={OPENAPI_SPEC_PATH}
					>
						{OPENAPI_SPEC_PATH}
					</a>{' '}
					(same origin). Production server URL in the spec is{' '}
					<InlineCode>{API_BASE}</InlineCode>.
				</P>
				<P>
					<strong>Guides</strong> (sidebar) explain workflows — Authentication,
					Contacts, Notifications, Segments, and related topics. SDK install and
					method docs live under{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/sdks/node"
					>
						SDKs
					</Link>
					.
				</P>
			</section>
		</DocPage>
	);
}
