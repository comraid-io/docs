import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function ContactsPage() {
	return (
		<DocPage
			title="Contacts"
			description="Contacts are end recipients identified by your product’s external_user_id."
		>
			<section className="space-y-3">
				<H2>Create contact</H2>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/contacts
Authorization: Bearer cr_sk_...
Content-Type: application/json

{
  "external_user_id": "user_123",
  "name": "Jane Doe",
  "locale": "en-US",
  "timezone": "America/New_York",
  "attributes": {
    "plan": "premium",
    "plan_tier": "gold",
    "favorite_category": "electronics"
  },
  "metadata": {
    "debug_note": "optional opaque JSON"
  }
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Upsert contact</H2>
				<P>
					Prefer <InlineCode>PUT</InlineCode> whenever profile or audience state changes. Safe to
					call repeatedly from your product backend. Include{' '}
					<InlineCode>attributes</InlineCode> in the same request — no separate attributes call
					required.
				</P>
				<CodeBlock
					language="http"
					code={`PUT ${API_BASE}/contacts/{external_user_id}
Authorization: Bearer cr_sk_...
Content-Type: application/json

{
  "name": "Jane Doe",
  "locale": "en-US",
  "timezone": "America/New_York",
  "attributes": {
    "plan": "silver",
    "plan_tier": "gold",
    "favorite_category": "electronics"
  }
}`}
				/>
				<Ul>
					<li>
						<InlineCode>external_user_id</InlineCode> is your stable user identifier within the
						project (path param on PUT).
					</li>
					<li>
						<InlineCode>attributes</InlineCode> are free-form messaging audience key/value pairs
						used for segments. Omitted keys are left unchanged. See{' '}
						<Link className="underline underline-offset-4" to="/attributes">
							attributes
						</Link>
						.
					</li>
					<li>
						<InlineCode>metadata</InlineCode> is opaque product JSON for debugging — not used for
						segmentation.
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
