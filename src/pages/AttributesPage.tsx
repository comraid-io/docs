import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function AttributesPage() {
	return (
		<DocPage
			title="Contact attributes"
			description="Store latest-state audience data on Contacts for targeting and segments."
		>
			<section className="space-y-3">
				<H2>What contact attributes are for</H2>
				<P>
					Contact attributes describe who someone is for messaging: plan, region, stage, or any
					other latest-state fields your product supplies. Use them to build segments and target
					Notifications. They are not delivery or conversion IDs — those belong to{' '}
					<Link className="underline underline-offset-4" to="/attribution">
						notification attribution
					</Link>
					.
				</P>
				<P>
					Example: a Contact with <InlineCode>plan=premium</InlineCode> and{' '}
					<InlineCode>region=us-east-1</InlineCode> can match a “premium US” segment. When that
					Contact receives a push, ComRaid still injects separate <InlineCode>cr_*</InlineCode>{' '}
					attribution keys into the payload for acknowledgements and product-owned reporting.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Preferred: upsert with the contact</H2>
				<P>
					Send attributes together with the Contact. Keys are free-form. The first time a
					project receives a given key, ComRaid registers a project-level attribute
					definition; later upserts reuse that definition and store the per-Contact value.
				</P>
				<CodeBlock
					language="http"
					code={`PUT ${API_BASE}/contacts/{external_user_id}
Authorization: Bearer cr_sk_...
Content-Type: application/json

{
  "name": "Jane Doe",
  "attributes": {
    "plan": "premium",
    "plan_tier": "gold",
    "region": "us-east-1",
    "favorite_category": "electronics",
    "stage": "active_user"
  }
}`}
				/>
				<P>
					Successful responses echo the Contact and which attribute keys changed. Full
					response schemas live in the{' '}
					<Link className="underline underline-offset-4" to="/api-reference">
						API Reference
					</Link>
					.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Optional: attributes-only alias</H2>
				<P>
					If you only need to refresh audience state, you can still call the dedicated endpoint.
					Prefer the{' '}
					<Link className="underline underline-offset-4" to="/contacts">
						contact upsert
					</Link>{' '}
					when updating profile and attributes together.
				</P>
				<CodeBlock
					language="http"
					code={`PUT ${API_BASE}/contacts/{external_user_id}/attributes
Authorization: Bearer cr_sk_...
Content-Type: application/json

{
  "attributes": {
    "plan": "silver"
  }
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>From the mobile app</H2>
				<P>
					Logged-in Subscriptions can upsert the same Contact attributes with{' '}
					<InlineCode>PUT /mobile/subscriptions/{'{id}'}/attributes</InlineCode> (
					<InlineCode>mobileSubscriptionUpsertAttributes</InlineCode>) using the App ID and{' '}
					<InlineCode>subscription_credential</InlineCode>. Anonymous Subscriptions are
					rejected — login first. JWT is not accepted on this call. Semantics match the
					server attributes-only route above; SDKs expose this as{' '}
					<InlineCode>setAttributes</InlineCode>. See the{' '}
					<Link className="underline underline-offset-4" to="/api-reference">
						API Reference
					</Link>{' '}
					for the Mobile request body.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Behavior</H2>
				<Ul>
					<li>
						Upserts/creates the Contact if needed in the authenticated project (
						<InlineCode>external_user_id</InlineCode> from the path).
					</li>
					<li>
						Infers simple types from JSON values: string, number, boolean, datetime string, or
						JSON.
					</li>
					<li>
						Call again on downgrade, expiry, refund, or any other audience-state change. Unspecified
						keys are not deleted.
					</li>
					<li>
						The dashboard segment builder lists attribute keys from project definitions (including
						keys that currently have no Contact values). Definitions are not seeded — products
						must supply keys through the API. Combined audience sizes for multiple filters are
						computed when you preview targeting, not stored ahead of time.
					</li>
				</Ul>
				<Callout>
					Do <strong className="text-foreground">not</strong> store purchases, subscriptions,
					entitlements, refunds, revenue, or order state in ComRaid. Keep those in your product
					database. Contact attributes are for messaging audience state only.
				</Callout>
			</section>
		</DocPage>
	);
}
