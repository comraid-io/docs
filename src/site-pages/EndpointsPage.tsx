import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function EndpointsPage() {
	return (
		<DocPage
			title="Endpoints"
			description="Register, list, and deactivate push Endpoints (FCM for Android, APNs for Expo iOS, or FCM for Firebase iOS), and manage Channel opt-outs."
		>
			<section className="space-y-3">
				<H2>Endpoints and Subscriptions</H2>
				<P>
					An <strong className="font-medium text-foreground">Endpoint</strong> is a
					Channel plus an address (for example a push token). A{' '}
					<strong className="font-medium text-foreground">Subscription</strong> is the
					SDK-facing name for a push Endpoint registered by the mobile SDK — same core
					row, different audience.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Register FCM endpoint</H2>
				<Callout>
					React Native apps should register anonymously via{' '}
					<InlineCode>POST /mobile/subscriptions</InlineCode> with{' '}
					<InlineCode>X-ComRaid-App-Id</InlineCode>, then bind the user with{' '}
					<InlineCode>login(externalUserId, jwt)</InlineCode>. See{' '}
					<a className="underline" href="/sdks/react-native">
						React Native SDK
					</a>
					. The endpoint below is for product backends using secret API keys.
				</Callout>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/contacts/{external_user_id}/endpoints
Authorization: Bearer cr_sk_...
Content-Type: application/json

{
  "channel": "push",
  "provider": "fcm",
  "address": "fcm_registration_token",
  "platform": "android",
  "metadata": {
    "device_id": "device_abc",
    "app_version": "5.2.0"
  }
}`}
				/>
				<Ul>
					<li>
						Platforms: <InlineCode>android</InlineCode>,{' '}
						<InlineCode>ios</InlineCode>. When{' '}
						<InlineCode>provider</InlineCode> is omitted, android →{' '}
						<InlineCode>fcm</InlineCode> and ios →{' '}
						<InlineCode>apns</InlineCode>. Use{' '}
						<InlineCode>provider: &quot;fcm&quot;</InlineCode> with
						ios for Firebase Messaging tokens. For APNs, set{' '}
						<InlineCode>metadata.apns_environment</InlineCode> to{' '}
						<InlineCode>sandbox</InlineCode> or{' '}
						<InlineCode>production</InlineCode>. Never send Expo Push
						tokens.
					</li>
					<li>Upserts/creates the Contact if needed.</li>
					<li>
						May deactivate older Active Endpoints for the same project/provider/address when
						appropriate.
					</li>
					<li>
						Creates a fresh Endpoint row and sets <InlineCode>last_seen_at</InlineCode> on
						that row.
					</li>
					<li>
						Raw <InlineCode>address</InlineCode> values are redacted in normal API
						responses.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>List endpoints for a Contact</H2>
				<P>
					Returns Endpoints for the Contact. Provider tokens (
					<InlineCode>address</InlineCode>) are omitted.
				</P>
				<CodeBlock
					language="http"
					code={`GET ${API_BASE}/contacts/{external_user_id}/endpoints
Authorization: Bearer cr_sk_...`}
				/>
				<CodeBlock
					language="json"
					code={`{
  "endpoints": [
    {
      "endpoint_id": "11111111-1111-4111-8111-111111111111",
      "channel": "push",
      "provider": "fcm",
      "platform": "android",
      "is_active": true,
      "created_at": "2026-11-03T10:00:00Z",
      "last_seen_at": "2026-11-03T10:00:00Z"
    }
  ]
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Deactivate endpoint</H2>
				<P>Marks the Endpoint Inactive. Soft deactivation — the row is retained.</P>
				<CodeBlock
					language="http"
					code={`DELETE ${API_BASE}/endpoints/{endpoint_id}
Authorization: Bearer cr_sk_...`}
				/>
				<Callout>
					Permanent FCM token errors also deactivate Endpoints automatically during send
					processing.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Opt-out per Channel</H2>
				<P>
					Opted out is a hard gate per Contact per Channel: no Deliveries on that Channel
					while Opted out. It is separate from Inactive Endpoints and from Category
					preferences. Only <InlineCode>push</InlineCode> is supported in V1.
				</P>
				<CodeBlock
					language="http"
					code={`PUT ${API_BASE}/contacts/{external_user_id}/opt-outs/push
Authorization: Bearer cr_sk_...
Content-Type: application/json

{
  "opted_out": true
}`}
				/>
				<CodeBlock
					language="http"
					code={`GET ${API_BASE}/contacts/{external_user_id}/opt-outs
Authorization: Bearer cr_sk_...`}
				/>
				<P>
					Set <InlineCode>opted_out</InlineCode> to <InlineCode>false</InlineCode> to clear
					the opt-out (opt in again). Skipped Deliveries use outcome{' '}
					<InlineCode>skipped</InlineCode> when a Contact is Opted out.
				</P>
				<Callout>
					From the app (App ID + Subscription credential), use{' '}
					<InlineCode>POST /mobile/subscriptions/{'{id}'}/opt-out</InlineCode> and{' '}
					<InlineCode>POST /mobile/subscriptions/{'{id}'}/opt-in</InlineCode> — same Contact
					Channel gate, different auth. SDKs wrap these as <InlineCode>optOut</InlineCode> /{' '}
					<InlineCode>optIn</InlineCode>. Request bodies and responses are in the{' '}
					<Link
						className="underline underline-offset-4"
						to="/api-reference#tag/mobile/POST/mobile/subscriptions/{id}/opt-out"
					>
						API Reference
					</Link>
					.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Communication preferences</H2>
				<P>
					Set Category-level push preferences for a Contact. Sends with a matching{' '}
					<InlineCode>category</InlineCode> are skipped when the preference is disabled.
					Preferences only apply when the Contact is not Opted out of the Channel.
				</P>
				<CodeBlock
					language="http"
					code={`PUT ${API_BASE}/contacts/{external_user_id}/preferences
Authorization: Bearer cr_sk_...
Content-Type: application/json

{
  "preferences": [
    {"category": "marketing", "channel": "push", "enabled": false}
  ]
}`}
				/>
				<P>
					Read the current preferences back — for example to render a
					notification-settings screen or confirm a preference change. The Contact
					must already exist (unlike <InlineCode>PUT</InlineCode>, this does not create
					one).
				</P>
				<CodeBlock
					language="http"
					code={`GET ${API_BASE}/contacts/{external_user_id}/preferences
Authorization: Bearer cr_sk_...`}
				/>
				<CodeBlock
					language="json"
					code={`{
  "contact_id": "e11a3d2a-a5b2-4f8c-8f2a-45f8fb78a89d",
  "external_user_id": "user_123",
  "preferences": [
    {
      "category": "marketing",
      "channel": "push",
      "enabled": false,
      "updated_at": "2026-09-09T10:00:00Z"
    }
  ]
}`}
				/>
			</section>
		</DocPage>
	);
}
