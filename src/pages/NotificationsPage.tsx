import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function NotificationsPage() {
	return (
		<DocPage
			title="Notifications"
			description="Send or schedule push notifications to one or many contacts, inspect status, and cancel unstarted work."
		>
			<section className="space-y-3">
				<H2>Send or schedule</H2>
				<P>
					Set <InlineCode>channel</InlineCode> to <InlineCode>&quot;push&quot;</InlineCode>.{' '}
					Omit <InlineCode>send_at</InlineCode> (or set it to{' '}
					<InlineCode>null</InlineCode>) to send ASAP; use an RFC3339 timestamp to schedule.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/notifications
Authorization: Bearer cr_live_...
Idempotency-Key: acme_event_8392_user_123
Content-Type: application/json

{
  "channel": "push",
  "to": {
    "external_ids": ["user_123"]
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
						<InlineCode>POST /media</InlineCode> (API key) or the dashboard composer,
						or host the file yourself and paste the URL.
					</li>
					<li>
						Optional <InlineCode>actions</InlineCode> (max 3): stable{' '}
						<InlineCode>id</InlineCode> + label <InlineCode>text</InlineCode>{' '}
						(optional Android <InlineCode>icon</InlineCode>). When present,
						Android is data-only (no system-tray notification) — without
						app-owned local display, users may see nothing. iOS still gets an
						APNs alert; buttons need the{' '}
						<InlineCode>comraid.actions</InlineCode> category. See{' '}
						<Link to="/sdks/react-native">React Native SDK</Link>. Omit or use
						an empty array for today’s hybrid notification+data sends without
						buttons.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Targeting selectors</H2>
				<P>
					Use only one selector per request:{' '}
					<InlineCode>to.external_ids</InlineCode>,{' '}
					<InlineCode>targeting.segment_id</InlineCode>, or{' '}
					<InlineCode>targeting.rules</InlineCode>.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/notifications
Authorization: Bearer cr_live_...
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
					Built-in audiences use <InlineCode>seg_sys_*</InlineCode> ids (for example{' '}
					<InlineCode>seg_sys_subscribed</InlineCode> for all contacts with an active
					push endpoint). Saved segments use UUIDs. Preview-only{' '}
					<InlineCode>platforms</InlineCode> belongs on{' '}
					<InlineCode>POST /notifications/targeting/preview</InlineCode>, not inside
					create <InlineCode>targeting</InlineCode> — send platform filters under{' '}
					<InlineCode>content.push.platforms</InlineCode>.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/notifications
Authorization: Bearer cr_live_...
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
				<H2>Response</H2>
				<P>
					Successful sends return <InlineCode>202 Accepted</InlineCode> after durable
					persistence and queue intent — before provider calls complete.
				</P>
				<CodeBlock
					language="json"
					code={`{
  "notification_id": "9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7",
  "channel": "push",
  "status": "queued",
  "delivery_count": 2,
  "recipients": [
    {
      "external_id": "user_123",
      "contact_id": "e11a3d2a-a5b2-4f8c-8f2a-45f8fb78a89d",
      "notification_id": "9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7",
      "delivery_count": 2,
      "status": "queued"
    }
  ]
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Get notification</H2>
				<P>
					Poll status, delivery summary, and per-device delivery rows after create.
				</P>
				<CodeBlock
					language="http"
					code={`GET ${API_BASE}/notifications/9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7
Authorization: Bearer cr_live_...`}
				/>
				<CodeBlock
					language="json"
					code={`{
  "notification_id": "9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7",
  "status": "processing",
  "status_summary": {
    "status": "processing",
    "humanized_status": "Sending",
    "queued": 0,
    "processing": 1,
    "provider_accepted": 1,
    "failed": 0,
    "dead": 0,
    "remaining": 1,
    "received": 0,
    "opened": 0,
    "action_clicks": {
      "accept": 0,
      "reject": 0
    }
  },
  "channel": "push",
  "message": {
    "title": "Your order has shipped!",
    "body": "Order #8392 is on its way.",
    "priority": "high"
  },
  "timing": {
    "created_at": "2026-03-09T12:00:00Z",
    "queued_at": "2026-03-09T12:00:00Z",
    "scheduled_at": null,
    "completed_at": null
  },
  "attribution": {
    "notification_id": "9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7",
    "delivery_ids": ["…"]
  },
  "deliveries": [
    {
      "delivery_id": "…",
      "platform": "android",
      "status": "provider_accepted",
      "attempt_count": 1,
      "action_id": null,
      "action_clicked_at": null
    }
  ]
}`}
				/>
				<P>
					When the notification declared actions,{' '}
					<InlineCode>status_summary.action_clicks</InlineCode> maps each action{' '}
					<InlineCode>id</InlineCode> to how many deliveries recorded that button
					(first click per delivery). Per-row{' '}
					<InlineCode>action_id</InlineCode> appears after an opened ack with that
					id — see <Link to="/acknowledgements">Acknowledgements</Link>.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Cancel</H2>
				<P>
					Cancel a notification that is still{' '}
					<InlineCode>queued</InlineCode>, <InlineCode>scheduled</InlineCode>, or{' '}
					<InlineCode>processing</InlineCode>. Unstarted deliveries become{' '}
					<InlineCode>dead</InlineCode>. Messages already accepted by the provider are
					not recalled.
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/notifications/9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7/cancel
Authorization: Bearer cr_live_...`}
				/>
				<CodeBlock
					language="json"
					code={`{
  "notification_id": "9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7",
  "status": "cancelled"
}`}
				/>
				<Callout>
					If the notification is already completed, failed, or cancelled, the API
					returns <InlineCode>409 conflict</InlineCode>.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Preview targeting</H2>
				<P>
					Before sending to a segment or rule set, preview how many contacts and
					endpoints it resolves to. Send the same selector you would use in a
					notification: <InlineCode>segment_id</InlineCode>,{' '}
					<InlineCode>rules</InlineCode>, or <InlineCode>external_ids</InlineCode>{' '}
					(optionally filtered by <InlineCode>platforms</InlineCode>).
				</P>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/notifications/targeting/preview
Authorization: Bearer cr_live_...
Content-Type: application/json

{
  "segment_id": "b2f4c1a0-3d5e-4a71-9c2b-8e0f1d2a3b4c",
  "platforms": ["android", "ios"]
}`}
				/>
				<CodeBlock
					language="json"
					code={`{
  "contacts": 1240,
  "active_endpoints": 1587,
  "android_endpoints": 902,
  "ios_endpoints": 685
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Lifecycle</H2>
				<Ul>
					<li>
						Create → <InlineCode>queued</InlineCode> or{' '}
						<InlineCode>scheduled</InlineCode> → inspect with GET → optional cancel.
					</li>
					<li>
						Statuses: <InlineCode>draft</InlineCode>, <InlineCode>queued</InlineCode>,{' '}
						<InlineCode>scheduled</InlineCode>, <InlineCode>processing</InlineCode>,{' '}
						<InlineCode>completed</InlineCode>, <InlineCode>partial_failed</InlineCode>,{' '}
						<InlineCode>cancelled</InlineCode>, <InlineCode>failed</InlineCode>.
					</li>
					<li>
						<InlineCode>priority</InlineCode> is <InlineCode>high</InlineCode> (default) or{' '}
						<InlineCode>normal</InlineCode>.
					</li>
					<li>
						Scheduled notifications freeze custom segment rules when they are created.
					</li>
				</Ul>
				<Callout>
					Always send an <InlineCode>Idempotency-Key</InlineCode> for notification creates so
					client retries stay safe.
				</Callout>
			</section>
		</DocPage>
	);
}
