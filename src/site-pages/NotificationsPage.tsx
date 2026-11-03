import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function NotificationsPage() {
	return (
		<DocPage
			title="Notifications"
			description="Push Notifications are Messages on the push Channel. Create them with Single send or Broadcast via /messages, or Multi-send via /campaigns."
		>
			<section className="space-y-3">
				<H2>Send modes</H2>
				<P>
					A <strong className="font-medium text-foreground">Notification</strong> is a Message
					on the push Channel — the name used in the dashboard, SDKs, and these docs. The REST
					resources are <InlineCode>/messages</InlineCode> and{' '}
					<InlineCode>/campaigns</InlineCode>.
				</P>
				<Ul>
					<li>
						<strong className="font-medium text-foreground">Single send</strong> —{' '}
						<InlineCode>POST /messages</InlineCode> with{' '}
						<InlineCode>to.external_user_ids</InlineCode>. Same Content for every recipient.
					</li>
					<li>
						<strong className="font-medium text-foreground">Broadcast</strong> —{' '}
						<InlineCode>POST /messages</InlineCode> with{' '}
						<InlineCode>targeting</InlineCode> (<InlineCode>everyone</InlineCode>,{' '}
						<InlineCode>segment_id</InlineCode>, or <InlineCode>rules</InlineCode>). Same
						Content for every recipient.
					</li>
					<li>
						<strong className="font-medium text-foreground">Multi-send</strong> —{' '}
						<InlineCode>POST /campaigns</InlineCode> with per-Contact Contents. Creates one
						Campaign and one child Message per recipient.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Single send</H2>
				<P>
					Set <InlineCode>channel</InlineCode> to <InlineCode>&quot;push&quot;</InlineCode>.{' '}
					Omit <InlineCode>send_at</InlineCode> (or set it to{' '}
					<InlineCode>null</InlineCode>) to send ASAP; use an RFC3339 timestamp to schedule.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/messages
Authorization: Bearer cr_sk_...
Idempotency-Key: acme_event_8392_user_123
Content-Type: application/json

{
  "channel": "push",
  "to": {
    "external_user_ids": ["user_123"]
  },
  "category": "orders",
  "type": "order_shipped",
  "priority": "high",
  "data": {
    "order_id": "ord_8392",
    "screen": "order"
  },
  "send_at": null,
  "content": {
    "push": {
      "title": "Your order has shipped!",
      "body": "Order #8392 is on its way.",
      "image_url": null,
      "platforms": ["android", "ios"],
      "actions": [
        { "id": "accept", "text": "Accept" },
        { "id": "reject", "text": "Reject" }
      ]
    }
  }
}`}
				/>
				<Ul>
					<li>
						<code>category</code> must match an active project notification
						category slug (managed under{' '}
						<strong className="font-medium text-foreground">
							Push → Push settings → Categories
						</strong>
						). Omit it to use the project default.
					</li>
					<li>
						On Android, ComRaid resolves the category to an{' '}
						<InlineCode>android_channel_id</InlineCode> and sends it through FCM.
					</li>
					<li>
						Missing or inactive categories are rejected before enqueue.
					</li>
					<li>
						<InlineCode>image_url</InlineCode> must be a publicly reachable HTTP(S)
						URL (devices fetch it). Upload via{' '}
						<Link
							className="underline underline-offset-4"
							to="/api-reference#tag/media/POST/media"
						>
							<InlineCode>POST /media</InlineCode>
						</Link>{' '}
						(API key) or the dashboard composer, or host the file yourself and paste the
						URL.
					</li>
					<li>
						Optional <InlineCode>actions</InlineCode> (max 3): stable{' '}
						<InlineCode>id</InlineCode> + label <InlineCode>text</InlineCode>{' '}
						(optional Android <InlineCode>icon</InlineCode>). Without{' '}
						<InlineCode>data_only</InlineCode>, actions still use today’s hybrid
						path (Android data-oriented; APNs may still alert). Prefer explicit{' '}
						<InlineCode>data_only: true</InlineCode> when the OS must not draw.
						See <Link to="/sdks/react-native">React Native SDK</Link> and{' '}
						<Link to="/migration/rnfirebase">Migrate from RNFirebase</Link>.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Data-only Notifications</H2>
				<P>
					Set <InlineCode>content.push.data_only: true</InlineCode> for a{' '}
					<strong className="font-medium text-foreground">Data-only Notification</strong>
					: the Provider omits system tray UI (no FCM <InlineCode>notification</InlineCode>{' '}
					block / no APNs alert). Optional <InlineCode>title</InlineCode>,{' '}
					<InlineCode>body</InlineCode>, and <InlineCode>actions</InlineCode> are app or SDK
					hints (for example <InlineCode>presentNotification</InlineCode>). Top-level Message{' '}
					<InlineCode>data</InlineCode> must be a non-empty object. When{' '}
					<InlineCode>data_only</InlineCode> is false or omitted, <InlineCode>title</InlineCode>{' '}
					and <InlineCode>body</InlineCode> remain required. Same rules for Single send,
					Broadcast, and Multi-send child Content. API /{' '}
					<Link to="/sdks/node">@comraid/node</Link> only — no dashboard toggle.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/messages
Authorization: Bearer cr_sk_...
Idempotency-Key: acme_rematch_m100
Content-Type: application/json

{
  "channel": "push",
  "to": {
    "external_user_ids": ["player_42"]
  },
  "data": {
    "type": "rematch",
    "match_id": "m_100"
  },
  "content": {
    "push": {
      "data_only": true,
      "title": "Rematch?",
      "body": "Player_7 wants to play again.",
      "platforms": ["android", "ios"],
      "actions": [
        { "id": "accept", "text": "Accept" },
        { "id": "reject", "text": "Reject" }
      ]
    }
  }
}`}
				/>
				<Ul>
					<li>
						Delivered is recorded on device/SDK receive ACK; opened is not implied by
						receive (CTR stays meaningful).
					</li>
					<li>
						Android force-stopped apps and iOS background delivery are best-effort —
						see <Link to="/migration/rnfirebase">Migrate from RNFirebase</Link>.
					</li>
					<li>
						Schemas:{' '}
						<Link
							className="underline underline-offset-4"
							to="/api-reference#tag/messages/POST/messages"
						>
							API Reference
						</Link>
						.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Broadcast</H2>
				<P>
					Use only one Broadcast selector per request:{' '}
					<InlineCode>targeting.everyone</InlineCode>,{' '}
					<InlineCode>targeting.segment_id</InlineCode>, or{' '}
					<InlineCode>targeting.rules</InlineCode>. Do not combine with{' '}
					<InlineCode>to.external_user_ids</InlineCode>.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/messages
Authorization: Bearer cr_sk_...
Idempotency-Key: acme_segment_send_2026_03_09
Content-Type: application/json

{
  "channel": "push",
  "targeting": {
    "segment_id": "seg_sys_subscribed"
  },
  "category": "orders",
  "content": {
    "push": {
      "title": "Pro tip",
      "body": "New features landed for your plan.",
      "platforms": ["android", "ios"]
    }
  }
}`}
				/>
				<P>
					Built-in Segments use <InlineCode>seg_sys_*</InlineCode> ids (for example{' '}
					<InlineCode>seg_sys_subscribed</InlineCode> for all Contacts with an Active
					push Endpoint). Saved Segments use UUIDs. Preview-only{' '}
					<InlineCode>platforms</InlineCode> belongs on{' '}
					<InlineCode>POST /messages/targeting/preview</InlineCode>, not inside
					create <InlineCode>targeting</InlineCode> — send platform filters under{' '}
					<InlineCode>content.push.platforms</InlineCode>.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/messages
Authorization: Bearer cr_sk_...
Idempotency-Key: acme_rules_send_2026_03_09
Content-Type: application/json

{
  "channel": "push",
  "targeting": {
    "rules": {
      "operator": "and",
      "conditions": [
        {"field": "endpoint.is_active", "op": "eq", "value": true},
        {"field": "contact_attribute", "key": "plan", "op": "eq", "value": "pro"}
      ]
    }
  },
  "content": {
    "push": {
      "title": "Hello pro users",
      "body": "A one-off audience without a saved segment.",
      "platforms": ["android"]
    }
  }
}`}
				/>
				<P>
					See{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/segments"
					>
						Segments
					</Link>{' '}
					for the full <InlineCode>rules</InlineCode> shape.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Multi-send (Campaign)</H2>
				<P>
					When each Contact needs its own Content, create a Campaign. ComRaid splits the
					request into one child Message per recipient.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/campaigns
Authorization: Bearer cr_sk_...
Idempotency-Key: acme_campaign_diwali_2026
Content-Type: application/json

{
  "channel": "push",
  "name": "Diwali offers",
  "recipients": [
    {
      "external_user_id": "user_a",
      "content": {
        "push": {
          "title": "Offer for you",
          "body": "Save 20% today.",
          "platforms": ["android", "ios"]
        }
      }
    },
    {
      "external_user_id": "user_b",
      "content": {
        "push": {
          "title": "Offer for you",
          "body": "Save 30% today.",
          "platforms": ["android", "ios"]
        }
      }
    }
  ]
}`}
				/>
				<P>
					A successful create returns <InlineCode>202 Accepted</InlineCode> with{' '}
					<InlineCode>campaign_id</InlineCode>, rollup <InlineCode>status</InlineCode>,{' '}
					<InlineCode>message_count</InlineCode>, and per-recipient child Message rows.
					Full create and poll schemas are in the{' '}
					<Link
						className="underline underline-offset-4"
						to="/api-reference#tag/campaigns/POST/campaigns"
					>
						API Reference
					</Link>
					. Inspect later with{' '}
					<Link
						className="underline underline-offset-4"
						to="/api-reference#tag/campaigns/GET/campaigns/{id}"
					>
						<InlineCode>GET /campaigns/{'{id}'}</InlineCode>
					</Link>
					. Child Messages use the same outcome vocabulary as Single send and Broadcast.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Response</H2>
				<P>
					Successful Message creates return <InlineCode>202 Accepted</InlineCode> after durable
					persistence and queue intent — before Provider calls complete. The body includes{' '}
					<InlineCode>message_id</InlineCode>, rollup <InlineCode>status</InlineCode>,{' '}
					<InlineCode>delivery_count</InlineCode>, and per-recipient rows. Full create and
					poll schemas are in the{' '}
					<Link
						className="underline underline-offset-4"
						to="/api-reference#tag/messages/POST/messages"
					>
						API Reference
					</Link>
					.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Get message</H2>
				<P>
					Poll status, delivery summary, and per-Endpoint delivery rows after create.
				</P>
				<CodeBlock
					language="http"
					code={`GET ${API_BASE}/messages/9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7
Authorization: Bearer cr_sk_...`}
				/>
				<P>
					The response includes <InlineCode>status_summary</InlineCode> (counts for{' '}
					<InlineCode>sent</InlineCode>, <InlineCode>delivered</InlineCode>,{' '}
					<InlineCode>opened</InlineCode>, <InlineCode>failed</InlineCode>,{' '}
					<InlineCode>skipped</InlineCode>, and optional{' '}
					<InlineCode>action_clicks</InlineCode>), timing, attribution ids, and a{' '}
					<InlineCode>deliveries</InlineCode> array. When the Notification declared actions,{' '}
					<InlineCode>status_summary.action_clicks</InlineCode> maps each action{' '}
					<InlineCode>id</InlineCode> to how many Deliveries recorded that button (first click
					per Delivery). Per-row <InlineCode>action_id</InlineCode> appears after an opened
					ack with that id — see <Link to="/acknowledgements">Acknowledgements</Link>. Browse
					the full schema under Messages in the{' '}
					<Link
						className="underline underline-offset-4"
						to="/api-reference#tag/messages/GET/messages/{id}"
					>
						API Reference
					</Link>
					.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Cancel</H2>
				<P>
					Cancel a Message that is still <InlineCode>scheduled</InlineCode> or{' '}
					<InlineCode>processing</InlineCode>. Unstarted Deliveries become{' '}
					<InlineCode>skipped</InlineCode>. Deliveries already accepted by the Provider are
					not recalled.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/messages/9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7/cancel
Authorization: Bearer cr_sk_...`}
				/>
				<P>
					On success the body reports <InlineCode>status: &quot;cancelled&quot;</InlineCode>.
					If the Message is already completed, failed, or cancelled, the API returns{' '}
					<InlineCode>409 conflict</InlineCode>.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Preview targeting</H2>
				<P>
					Before a Broadcast, preview how many Contacts and Endpoints a selector
					resolves to. Send the same selector you would use on create:{' '}
					<InlineCode>everyone</InlineCode>, <InlineCode>segment_id</InlineCode>, or{' '}
					<InlineCode>rules</InlineCode> (optionally filtered by{' '}
					<InlineCode>platforms</InlineCode>). Pass optional{' '}
					<InlineCode>category</InlineCode> so counts exclude Contacts with that
					Category preference disabled (same offerability filter as Broadcast create).
					Omit <InlineCode>category</InlineCode> for Active + not Opted out only.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/messages/targeting/preview
Authorization: Bearer cr_sk_...
Content-Type: application/json

{
  "segment_id": "b2f4c1a0-3d5e-4a71-9c2b-8e0f1d2a3b4c",
  "platforms": ["android", "ios"],
  "category": "marketing"
}`}
				/>
				<P>
					The preview response returns contact and active-endpoint counts (optionally split by
					platform). See the{' '}
					<Link
						className="underline underline-offset-4"
						to="/api-reference#tag/messages/POST/messages/targeting/preview"
					>
						API Reference
					</Link>{' '}
					for the exact schema.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Lifecycle and outcomes</H2>
				<Ul>
					<li>
						Create → <InlineCode>processing</InlineCode> or{' '}
						<InlineCode>scheduled</InlineCode> → inspect with GET → optional cancel.
					</li>
					<li>
						Message statuses: <InlineCode>scheduled</InlineCode>,{' '}
						<InlineCode>preparing</InlineCode> (resolving recipients),{' '}
						<InlineCode>processing</InlineCode> (sending), <InlineCode>completed</InlineCode>,{' '}
						<InlineCode>failed</InlineCode>, <InlineCode>cancelled</InlineCode>. A finished
						Message with at least one successful Delivery is <InlineCode>completed</InlineCode>{' '}
						and reports failed and skipped counts; one that reached nobody is{' '}
						<InlineCode>failed</InlineCode>.
					</li>
					<li>
						Delivery outcomes: <InlineCode>queued</InlineCode>,{' '}
						<InlineCode>processing</InlineCode>, <InlineCode>sent</InlineCode> (Provider
						accepted), <InlineCode>delivered</InlineCode> (device ACK),{' '}
						<InlineCode>opened</InlineCode>, <InlineCode>failed</InlineCode> (tried and
						could not complete), <InlineCode>skipped</InlineCode> (never offered to the
						Provider — cancel, Inactive Endpoint, Opted out, Category preference block,
						invalid token, and equivalents).
					</li>
					<li>
						<InlineCode>priority</InlineCode> is <InlineCode>high</InlineCode> (default) or{' '}
						<InlineCode>normal</InlineCode>.
					</li>
					<li>
						Scheduled Notifications freeze custom segment rules when they are created.
					</li>
				</Ul>
				<Callout>
					Always send an <InlineCode>Idempotency-Key</InlineCode> for Message and Campaign
					creates so client retries stay safe.
				</Callout>
			</section>
		</DocPage>
	);
}
