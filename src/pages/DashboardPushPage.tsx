import {Link} from 'react-router-dom';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function DashboardPushPage() {
	return (
		<DocPage
			title="Push in the dashboard"
			description="Configure FCM, compose notifications to audiences, inspect deliveries, and cancel unstarted sends."
		>
			<section className="space-y-3">
				<H2>FCM setup</H2>
				<P>
					Under{' '}
					<strong className="font-medium text-foreground">
						Push → Push settings → Platforms
					</strong>
					, enter Firebase service-account fields (project id, client email,
					private key). Use{' '}
					<strong className="font-medium text-foreground">Test credentials</strong>{' '}
					after save to authenticate the saved service account with Google
					(auth-only). Send a real test push with{' '}
					<strong className="font-medium text-foreground">Send test</strong> in the
					composer to a{' '}
					<strong className="font-medium text-foreground">Test device</strong>{' '}
					(mark Endpoints as Test devices from{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/dashboard/audience"
					>
						Contacts / Endpoints
					</Link>
					). Full steps:{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/fcm-setup"
					>
						FCM setup
					</Link>
					.
				</P>
				<P>
					Same Push settings page also has Categories, Identity verification, and
					Notification attribution — see{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/dashboard/keys"
					>
						Keys and mobile settings
					</Link>
					.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Compose</H2>
				<Ul>
					<li>
						Choose a system audience (including{' '}
						<strong className="font-medium text-foreground">
							All eligible contacts
						</strong>
						) or a custom segment. Broad audiences require an explicit
						acknowledgement. Details:{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/dashboard/audience"
						>
							Contacts and segments
						</Link>
						.
					</li>
					<li>Preview contact and active-endpoint counts before send.</li>
					<li>
						<strong className="font-medium text-foreground">Send test</strong> picks
						from the Project’s Test devices list and sends the draft synchronously.
						The outcome (accepted, invalid token, or credential/config error) shows
						inline. Test sends write no Message or Delivery rows and do not move
						metrics; they ignore Opted out and communication preferences.
					</li>
					<li>Optional schedule, platforms, priority, category, and image.</li>
					<li>
						Optional custom data as key/value pairs (sent as the notification{' '}
						<InlineCode>data</InlineCode> object, max 4KB). Leave empty to omit.
						Do not use keys with the <InlineCode>cr_</InlineCode> prefix —
						ComRaid injects attribution fields at send time.
					</li>
					<li>
						Optional action buttons (up to 3): stable id + label. Android
						action sends omit the system notification — without app display of{' '}
						<InlineCode>cr_actions</InlineCode>, users may see nothing. iOS
						alerts can still show; buttons need the{' '}
						<InlineCode>comraid.actions</InlineCode> category. See{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/sdks/react-native"
						>
							React Native SDK
						</Link>
						. Dashboard preview is illustrative. Detail shows per-button click
						counts after opened acks with <InlineCode>action_id</InlineCode>.
					</li>
					<li>
						Images: use <strong className="font-medium text-foreground">Select image</strong>{' '}
						to upload JPEG/PNG (≤1MB) to project media storage, or paste a publicly
						reachable HTTP(S) URL. Use{' '}
						<strong className="font-medium text-foreground">Remove image</strong>{' '}
						to clear the selection.
					</li>
				</Ul>
				<Callout>
					For Single send (explicit External user ID lists), use{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/notifications"
					>
						POST /messages
					</Link>{' '}
					with <InlineCode>to.external_user_ids</InlineCode>. For per-Contact Contents
					use <InlineCode>POST /campaigns</InlineCode> (Multi-send).
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Detail, failures, and cancel</H2>
				<P>
					Overview Errors (last 24 hours) counts failed deliveries with a{' '}
					<InlineCode>failed_at</InlineCode> timestamp. Click the Errors number to open
					Push filtered to the affected notifications (including partial failures), then
					open a notification’s Failures table for provider codes and messages.
				</P>
				<P>
					Open a notification for status summary and paged per-device delivery
					inspection (status and platform filters). Whole-notification totals stay on
					the summary strip; a page of delivery IDs is not the complete set. The
					Failures section lists <InlineCode>error_code</InlineCode> and{' '}
					<InlineCode>error_message</InlineCode> when present (also paged). The public
					API get-notification response still returns the full{' '}
					<InlineCode>deliveries</InlineCode> array for API clients.
				</P>
				<Ul>
					<li>
						<InlineCode>invalid_token</InlineCode> — FCM permanently rejected the
						device token; the endpoint is deactivated. Paste a fresh token and
						re-register.
					</li>
					<li>
						<InlineCode>endpoint_inactive</InlineCode> — endpoint already inactive
						before send.
					</li>
					<li>
						<InlineCode>preference_disabled</InlineCode> — contact opted out of
						that category for push.
					</li>
					<li>
						<InlineCode>provider_error</InlineCode> — transient or other provider
						failure after retries.
					</li>
				</Ul>
				<P>
					Provider acceptance is not the same as device receipt or open — those need
					app acknowledgements. Cancel works for <InlineCode>scheduled</InlineCode>{' '}
					and <InlineCode>processing</InlineCode>{' '}
					— same semantics as{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/notifications"
					>
						POST /messages/&#123;id&#125;/cancel
					</Link>
					.
				</P>
			</section>
		</DocPage>
	);
}
