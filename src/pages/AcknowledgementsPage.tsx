import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function AcknowledgementsPage() {
	return (
		<DocPage
			title="Acknowledgements"
			description="Optional mobile acknowledgements for delivered, opened, and action-button click events."
		>
			<section className="space-y-3">
				<H2>Why acknowledgements?</H2>
				<P>
					Provider acceptance alone is Delivery status{' '}
					<strong className="font-medium text-foreground">sent</strong>. It does not mean the
					device displayed or opened the Notification. App-side acknowledgements advance the
					Delivery to <InlineCode>delivered</InlineCode> and <InlineCode>opened</InlineCode>.
					Dashboard open rate is{' '}
					<strong className="font-medium text-foreground">opened ÷ delivered</strong>.
				</P>
				<P>
					When a Notification includes action buttons, a button tap should call the opened
					endpoint with <InlineCode>action_id</InlineCode>. That marks the Delivery opened
					and records the first click for that button (per-Delivery, first write wins).
				</P>
			</section>

			<section className="space-y-3">
				<H2>React Native</H2>
				<P>
					With <InlineCode>@comraid/react-native/expo</InlineCode>, call{' '}
					<InlineCode>configureComRaidBackgroundAcks</InlineCode> +{' '}
					<InlineCode>registerComRaidBackgroundTask</InlineCode> early in the
					app entry, then <InlineCode>ComRaid.initialize</InlineCode>. Delivered
					and opened ACKs use a durable queue (persist then flush) so cold starts
					and transient network failures do not silently drop events. Keep using{' '}
					<InlineCode>expo-notifications</InlineCode> for presentation and your
					own tap handlers. See{' '}
					<Link to="/sdks/react-native">React Native SDK</Link>.
				</P>
				<CodeBlock
					language="ts"
					code={`import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ComRaid,
  configureComRaidBackgroundAcks,
  registerComRaidBackgroundTask,
} from '@comraid/react-native/expo';

configureComRaidBackgroundAcks({ storage: AsyncStorage });
await registerComRaidBackgroundTask();
await ComRaid.initialize('cr_app_...', { storage: AsyncStorage });
// ACKs are automatic — Expo wiring posts to /deliveries/{id}/delivered and /opened`}
				/>
				<Callout>
					Durable retries help only after the OS invokes app code. They do not
					promise killed-app receipt counts when the OS never wakes the app.
					Queue defaults: max 100 events, 7-day retention, 20 flushes per run,
					10s request timeout.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Mark delivered</H2>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/deliveries/{id}/delivered
Content-Type: application/json

{
  "attribution_token": "delivery-scoped-token-from-payload"
}`}
				/>
				<P>
					Custom clients POST here with the delivery-scoped attribution token from the
					payload (<InlineCode>cr_delivery_id</InlineCode>,{' '}
					<InlineCode>cr_attribution_token</InlineCode>).
				</P>
			</section>

			<section className="space-y-3">
				<H2>Mark opened</H2>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/deliveries/{id}/opened
Content-Type: application/json

{
  "attribution_token": "delivery-scoped-token-from-payload"
}`}
				/>
				<P>
					Body tap (no button): same route without <InlineCode>action_id</InlineCode>.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Mark opened with action button</H2>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/deliveries/{id}/opened
Content-Type: application/json

{
  "attribution_token": "delivery-scoped-token-from-payload",
  "action_id": "accept"
}`}
				/>
				<Ul>
					<li>
						<InlineCode>action_id</InlineCode> must match an id from{' '}
						<InlineCode>content.push.actions</InlineCode> on that Notification.
					</li>
					<li>
						Sets <InlineCode>opened_at</InlineCode> (and delivered) like a normal open, and
						stores <InlineCode>action_id</InlineCode> /{' '}
						<InlineCode>action_clicked_at</InlineCode> on the Delivery once.
					</li>
					<li>
						Retries do not change a recorded action id (first write wins). Message
						detail exposes <InlineCode>status_summary.action_clicks</InlineCode> rollups.
					</li>
					<li>
						Do not send <InlineCode>action_id</InlineCode> on{' '}
						<InlineCode>/delivered</InlineCode>.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Behavior</H2>
				<Ul>
					<li>Both endpoints are safe to retry — timestamps are set once.</li>
					<li>Marking opened also marks delivered.</li>
					<li>
						Send the Delivery-scoped attribution token from the payload (
						<InlineCode>cr_delivery_id</InlineCode>,{' '}
						<InlineCode>cr_attribution_token</InlineCode>) — do not ship your project API
						key in the mobile binary.
					</li>
					<li>
						Pass storage into <InlineCode>ComRaidClient.initialize</InlineCode> so the
						token can be remembered across cold start when the open event omits fields.
					</li>
				</Ul>
				<Callout>
					Acknowledgements are telemetry about communication, not proof of purchase or
					conversion. Store product conversions in your own database using attribution IDs.
				</Callout>
			</section>
		</DocPage>
	);
}
