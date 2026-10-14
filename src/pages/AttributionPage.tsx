import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function AttributionPage() {
	return (
		<DocPage
			title="Notification attribution"
			description="ComRaid injects stable IDs into push data payloads so your product can join acknowledgements and conversions to the original notification."
		>
			<section className="space-y-3">
				<H2>Not the same as contact attributes</H2>
				<P>
					<Link className="underline underline-offset-4" to="/attributes">
						Contact attributes
					</Link>{' '}
					describe audience state for targeting (plan, region, stage). Notification attribution
					identifies a specific send touchpoint after delivery. Keep audience keys on the contact;
					store <InlineCode>cr_*</InlineCode> IDs on your own conversion or analytics rows.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Injected payload keys</H2>
				<P>
					Before send, ComRaid adds attribution identifiers to the FCM data payload. All ComRaid
					keys use the <InlineCode>cr_</InlineCode> prefix so they never collide with your product{' '}
					<InlineCode>data</InlineCode> keys.
				</P>
				<CodeBlock
					language="json"
					code={`{
  "cr_notification_id": "9bc6a840-1f5d-49a7-bd1b-3f0d3a5cf2e7",
  "cr_notification_recipient_id": "2c83e5a4-3974-45e7-a87d-9f3686a3db05",
  "cr_delivery_id": "6dc94971-a413-44db-b79d-87fd1ce2f8cf",
  "cr_attribution_token": "opaque_signed_or_random_token"
}`}
				/>
				<Ul>
					<li>
						<InlineCode>cr_notification_id</InlineCode> — logical notification.
					</li>
					<li>
						<InlineCode>cr_notification_recipient_id</InlineCode> — per-contact recipient on
						broadcasts; omitted for simple 1:1 sends that only set{' '}
						<InlineCode>notifications.contact_id</InlineCode>.
					</li>
					<li>
						<InlineCode>cr_delivery_id</InlineCode> — per-endpoint delivery attempt.
					</li>
					<li>
						<InlineCode>cr_attribution_token</InlineCode> — opaque token for delivery
						acknowledgements and product joins.
					</li>
				</Ul>
				<P>
					When the notification includes action buttons, ComRaid also injects display
					helpers for the app-rendered path:
				</P>
				<Ul>
					<li>
						<InlineCode>cr_title</InlineCode>, <InlineCode>cr_body</InlineCode>, optional{' '}
						<InlineCode>cr_image_url</InlineCode> /{' '}
						<InlineCode>cr_android_channel_id</InlineCode>
					</li>
					<li>
						<InlineCode>cr_actions</InlineCode> — JSON string of{' '}
						<InlineCode>{'[{ "id", "text", "icon?" }]'}</InlineCode>
					</li>
				</Ul>
				<P>
					See <Link to="/sdks/react-native">React Native SDK</Link> for displaying those buttons and{' '}
					<Link to="/acknowledgements">Acknowledgements</Link> for recording which
					button was tapped.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Product-owned conversions</H2>
				<P>
					ComRaid does not store purchases, subscriptions, or revenue events. Your product backend
					should persist attribution references on its own conversion rows:
				</P>
				<CodeBlock
					language="text"
					code={`push delivered
  -> app preserves cr_* attribution IDs
  -> user converts (purchase, signup, …)
  -> product backend stores conversion + ComRaid IDs
  -> product reports conversions against the original touchpoint`}
				/>
				<Callout>
					Use attribution IDs for analytics you own. Use delivery acknowledgements (
					<InlineCode>markReceived</InlineCode> / <InlineCode>markOpened</InlineCode> in{' '}
					<InlineCode>docs/examples/comraid.ts</InlineCode>) for received/opened
					communication metrics and optional per-button click counts inside ComRaid — see{' '}
					<Link to="/acknowledgements">Acknowledgements</Link>.
				</Callout>
			</section>
		</DocPage>
	);
}
