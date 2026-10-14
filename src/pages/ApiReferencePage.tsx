import {Link} from 'react-router-dom';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

/** Absolute path on the docs host — never a monorepo-relative GitHub path. */
const OPENAPI_SPEC_PATH = '/openapi.yaml';

export function ApiReferencePage() {
	return (
		<DocPage
			title="API reference"
			description="Machine-readable OpenAPI for the unversioned public product API, plus links to narrative guides."
		>
			<section className="space-y-3">
				<H2>OpenAPI specification</H2>
				<P>
					The verified public contract lives at{' '}
					<a
						className="font-medium text-foreground underline-offset-4 hover:underline"
						href={OPENAPI_SPEC_PATH}
					>
						{OPENAPI_SPEC_PATH}
					</a>{' '}
					on this docs site (same origin as docs.comraid.io). Import it into
					Postman, Insomnia, or any OpenAPI 3 tool. Production server URL in the
					spec is <InlineCode>{API_BASE}</InlineCode>; self-host uses the same
					paths on your API base.
				</P>
				<Callout>
					Source of truth in the monorepo is{' '}
					<InlineCode>server/openapi/openapi.yaml</InlineCode>. Docs keep a
					checked-in copy at <InlineCode>docs/public/openapi.yaml</InlineCode>.
					After editing the server spec, run{' '}
					<InlineCode>npm run sync:openapi</InlineCode> in{' '}
					<InlineCode>docs/</InlineCode>. Builds run{' '}
					<InlineCode>check:openapi</InlineCode> so divergent copies fail instead
					of silently overwriting public-only edits.
				</Callout>
				<Ul>
					<li>
						Bearer project API keys (<InlineCode>cr_live_...</InlineCode> /{' '}
						<InlineCode>cr_test_...</InlineCode>) for product routes.
					</li>
					<li>
						Delivery acknowledgements use the per-delivery{' '}
						<InlineCode>attribution_token</InlineCode> only.
					</li>
					<li>
						App SDK routes (<InlineCode>/mobile/*</InlineCode>) use publishable{' '}
						<InlineCode>X-ComRaid-App-Id</InlineCode>.
					</li>
					<li>
						<InlineCode>/healthz</InlineCode> and <InlineCode>/readyz</InlineCode>{' '}
						are unauthenticated operator probes.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>What is not in this OpenAPI</H2>
				<Ul>
					<li>
						Dashboard session routes under <InlineCode>/dashboard/*</InlineCode>{' '}
						— browser/cookie UI only, not a supported backend integration API.
					</li>
					<li>
						Narrative examples and workflow guidance — use the topic pages below.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Guides by resource</H2>
				<Ul>
					<li>
						<Link to="/authentication">Authentication</Link> — API keys and mobile
						app id
					</li>
					<li>
						<Link to="/contacts">Contacts</Link> ·{' '}
						<Link to="/attributes">Contact attributes</Link> ·{' '}
						<Link to="/endpoints">Endpoints</Link>
					</li>
					<li>
						<Link to="/notifications">Notifications</Link> ·{' '}
						<Link to="/segments">Segments</Link>
					</li>
					<li>
						<Link to="/acknowledgements">Acknowledgements</Link> ·{' '}
						<Link to="/attribution">Notification attribution</Link>
					</li>
					<li>
						<Link to="/errors">Errors</Link> ·{' '}
						<Link to="/rate-limits">Rate limits</Link>
					</li>
					<li>
						<Link to="/sdks/react-native">React Native SDK</Link>
					</li>
					<li>
						Operators: <Link to="/self-hosting">Self-hosting</Link> (health,
						queues, recovery)
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Verification notes</H2>
				<P>
					Verified against <InlineCode>server/internal/httpserver/server.go</InlineCode>{' '}
					public route registration (2026-09-12):
				</P>
				<Ul>
					<li>
						Every product, mobile, delivery-ack, and ops probe path in the router
						is listed in the OpenAPI file (or explicitly excluded as dashboard-only).
					</li>
					<li>
						Fixed a broken <InlineCode>components.parameters</InlineCode> indentation
						under <InlineCode>mobileAppId</InlineCode> so the YAML parses as a valid
						OpenAPI document.
					</li>
					<li>
						Remaining intentional gap: dashboard handlers are not published here.
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
