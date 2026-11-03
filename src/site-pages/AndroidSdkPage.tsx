import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, H3, H4, InlineCode, P, Ul} from '@/components/DocPage';

function ParamTable({
	rows,
}: {
	rows: Array<{name: string; type: string; description: string}>;
}) {
	return (
		<div className="overflow-x-auto rounded-xl border border-border">
			<table className="w-full min-w-[32rem] text-left text-sm">
				<thead className="border-b border-border bg-muted/40 text-muted-foreground">
					<tr>
						<th className="px-4 py-2.5 font-medium">Parameter</th>
						<th className="px-4 py-2.5 font-medium">Type</th>
						<th className="px-4 py-2.5 font-medium">Description</th>
					</tr>
				</thead>
				<tbody className="text-muted-foreground">
					{rows.map((row) => (
						<tr key={row.name} className="border-b border-border last:border-0">
							<td className="px-4 py-2.5 font-mono text-foreground">{row.name}</td>
							<td className="px-4 py-2.5 font-mono text-[13px]">{row.type}</td>
							<td className="px-4 py-2.5">{row.description}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export function AndroidSdkPage() {
	return (
		<DocPage
			title="Android SDK"
			description="Native Android SDK for push Subscriptions, remote notification display, delivery ACKs, and local timers. Maven coordinate: com.comraid:comraid."
		>
			<section className="space-y-3">
				<P>
					Package namespace <InlineCode>com.comraid.android</InlineCode>. Vocabulary:{' '}
					<strong className="font-medium text-foreground">Endpoint</strong> /{' '}
					<strong className="font-medium text-foreground">Subscription</strong>,{' '}
					<InlineCode>external_user_id</InlineCode>, Identity verification{' '}
					<strong className="font-medium text-foreground">JWT</strong> (
					<InlineCode>login(..., jwt)</InlineCode>), Contact{' '}
					<strong className="font-medium text-foreground">Attributes</strong>, Subscription{' '}
					<strong className="font-medium text-foreground">Properties</strong>. Canonical
					package README:{' '}
					<a
						className="underline"
						href="https://github.com/comraid-io/comraid-android"
						target="_blank"
						rel="noreferrer"
					>
						comraid-android
					</a>
					.
				</P>
				<Callout>
					<strong className="font-medium text-foreground">Not wrapped:</strong>{' '}
					<InlineCode>mobileSubscriptionSession</InlineCode> exists in the Mobile OpenAPI
					but has <strong className="font-medium text-foreground">no SDK method</strong> —
					call it over HTTP directly until a wrapper lands. See{' '}
					<Link
						className="underline"
						to="/api-reference#tag/mobile/POST/mobile/subscriptions/{id}/session"
					>
						API Reference
					</Link>
					.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Install</H2>
				<P>
					Add <InlineCode>com.comraid:comraid</InlineCode> from Maven Central and Firebase
					Messaging (the host app owns the Firebase project).
				</P>
				<CodeBlock
					language="kotlin"
					code={`dependencies {
  implementation("com.comraid:comraid:<version>")
  implementation("com.google.firebase:firebase-messaging")
}`}
				/>
				<P>
					Declare <InlineCode>com.comraid.android.internal.ComraidMessagingService</InlineCode>{' '}
					(or a subclass) in the host manifest for FCM token rotation (
					<InlineCode>onPushTokenRefresh</InlineCode>), remote display (including action
					buttons), and durable delivered/opened ACKs. Configure FCM credentials under Push
					→ Push settings → Platforms →{' '}
					<strong className="font-medium text-foreground">Android — FCM</strong>. Related:{' '}
					<Link className="underline" to="/fcm-setup">
						FCM setup
					</Link>
					,{' '}
					<Link className="underline" to="/notifications">
						Notifications
					</Link>
					.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Getting started</H2>
				<P>
					Configure early in <InlineCode>Application.onCreate</InlineCode> with a
					publishable App ID (<InlineCode>cr_app_…</InlineCode>). Channels are created here{' '}
					<strong className="font-medium text-foreground">before</strong> permission / token
					acquisition (Android 13+). Then request permission (or call{' '}
					<InlineCode>register</InlineCode> when already granted) and{' '}
					<InlineCode>login</InlineCode> to bind the Subscription to a Contact.
				</P>
				<CodeBlock
					language="kotlin"
					code={`ComRaid.configure(
  applicationContext,
  ComRaidConfiguration(
    appId = "cr_app_your_id",
    // apiBaseUrl = "http://10.0.2.2:8080", // optional; default https://api.comraid.io
    smallIconResourceId = R.drawable.ic_notification,
  ),
)

val caps = ComRaid.capabilities(applicationContext)
// caps.notificationsEnabled, caps.exactAlarmsAvailable

ComRaid.requestPermission(activity) { granted ->
  if (granted) {
    ComRaid.login("user_123", jwt = jwtFromYourBackend)
  }
}`}
				/>
			</section>

			<section className="space-y-4">
				<H2>Method reference</H2>
				<P>
					Hand-written Depth B reference for the public <InlineCode>ComRaid</InlineCode>{' '}
					surface. Grouped by lifecycle. Examples are clustered per group (not every
					method).
				</P>

				<div className="space-y-4">
					<H3>Configure</H3>

					<div className="space-y-3">
						<H4>configure(context: Context, configuration: ComRaidConfiguration)</H4>
						<P>
							Stores App ID / API base URL, ensures default (and category) notification
							channels, and prepares the runtime. Call once from{' '}
							<InlineCode>Application.onCreate</InlineCode> before permission, register,
							schedule, or ACKs.
						</P>
						<ParamTable
							rows={[
								{
									name: 'context',
									type: 'Context',
									description: 'Any context; the SDK keeps applicationContext.',
								},
								{
									name: 'configuration',
									type: 'ComRaidConfiguration',
									description:
										'appId (cr_app_…), optional apiBaseUrl, channel defaults, smallIconResourceId.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. Throws if <InlineCode>appId</InlineCode> is
							blank.
						</P>
					</div>

					<div className="space-y-3">
						<H4>capabilities(context: Context): ComRaidCapabilities</H4>
						<P>
							Local capability probe (no network): whether notifications are enabled and
							whether exact alarms are available on this device / OS version.
						</P>
						<ParamTable
							rows={[
								{
									name: 'context',
									type: 'Context',
									description:
										'Used for AlarmManager and notification permission / settings.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>
								ComRaidCapabilities(notificationsEnabled, exactAlarmsAvailable)
							</InlineCode>
							.
						</P>
					</div>

					<CodeBlock
						language="kotlin"
						code={`ComRaid.configure(
  applicationContext,
  ComRaidConfiguration(
    appId = "cr_app_your_id",
    smallIconResourceId = R.drawable.ic_notification,
  ),
)
val caps = ComRaid.capabilities(applicationContext)
// caps.notificationsEnabled, caps.exactAlarmsAvailable`}
					/>
				</div>

				<div className="space-y-4">
					<H3>Identity</H3>

					<div className="space-y-3">
						<H4>
							requestPermission(activity: Activity, onResult: (granted: Boolean) -&gt;
							Unit)
						</H4>
						<P>
							Requests <InlineCode>POST_NOTIFICATIONS</InlineCode> when needed (Android
							13+), then registers a Subscription if granted. Configure only stores
							settings; this is when token fetch + register run.
						</P>
						<ParamTable
							rows={[
								{
									name: 'activity',
									type: 'Activity',
									description: 'Host activity for the system permission dialog.',
								},
								{
									name: 'onResult',
									type: '(Boolean) -> Unit',
									description:
										'Invoked with whether permission (and notifications) are granted.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. Requires prior{' '}
							<InlineCode>configure</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>
							onRequestPermissionsResult(requestCode: Int, grantResults: IntArray)
						</H4>
						<P>
							Forward <InlineCode>Activity.onRequestPermissionsResult</InlineCode> for{' '}
							<InlineCode>requestPermission</InlineCode>. Registers on grant.
						</P>
						<ParamTable
							rows={[
								{
									name: 'requestCode',
									type: 'Int',
									description: 'Must match the SDK’s permission request.',
								},
								{
									name: 'grantResults',
									type: 'IntArray',
									description: 'System grant results.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>register()</H4>
						<P>
							Fetches the FCM token and registers (or refreshes) a Subscription. Call
							after notification permission is granted, or use{' '}
							<InlineCode>requestPermission</InlineCode>.
						</P>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. Throws{' '}
							<InlineCode>ComRaidException.NotConfigured</InlineCode> /{' '}
							<InlineCode>ApiError</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>onPushTokenRefresh()</H4>
						<P>
							Handles FCM token rotation. Prefer replace-token when a Subscription
							credential exists; otherwise register. Prefer letting{' '}
							<InlineCode>ComraidMessagingService</InlineCode> call this; invoke manually
							only if you own the messaging service.
						</P>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. Requires prior{' '}
							<InlineCode>configure</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>login(externalUserId: String, jwt: String? = null)</H4>
						<P>
							Binds the current Subscription to a known Contact (
							<InlineCode>external_user_id</InlineCode>). Optional Identity verification
							JWT from your backend.
						</P>
						<ParamTable
							rows={[
								{
									name: 'externalUserId',
									type: 'String',
									description: 'Non-blank External user ID.',
								},
								{
									name: 'jwt',
									type: 'String?',
									description: 'Optional Identity verification JWT (jwt field).',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. Throws{' '}
							<InlineCode>NotConfigured</InlineCode>, <InlineCode>NotReady</InlineCode>,
							or <InlineCode>ApiError</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>logout()</H4>
						<P>
							Clears the Contact binding on the Subscription. Stored credential remains so
							Contact-level opt-in/out still works while Inactive.
						</P>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>optOut()</H4>
						<P>
							Opt the Subscription out of the push Channel (
							<InlineCode>channel: push</InlineCode>).
						</P>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. Requires a registered Subscription.
						</P>
					</div>

					<div className="space-y-3">
						<H4>optIn()</H4>
						<P>
							Opt the Subscription back into the push Channel (
							<InlineCode>channel: push</InlineCode>).
						</P>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. Requires a registered Subscription.
						</P>
					</div>

					<CodeBlock
						language="kotlin"
						code={`ComRaid.requestPermission(activity) { granted -> /* … */ }
// or ComRaid.register() when permission is already granted

ComRaid.login("user_123")
ComRaid.login("user_123", jwt = jwtFromYourBackend)
ComRaid.logout()
ComRaid.optOut()
ComRaid.optIn()`}
					/>
				</div>

				<div className="space-y-4">
					<H3>Properties and Attributes</H3>

					<div className="space-y-3">
						<H4>setDeviceProperties(properties: DeviceProperties)</H4>
						<P>
							Persist Subscription device Properties for the next register / token
							refresh (<InlineCode>app_version</InlineCode> +{' '}
							<InlineCode>device</InlineCode> object).
						</P>
						<ParamTable
							rows={[
								{
									name: 'properties',
									type: 'DeviceProperties',
									description:
										'Optional appVersion, model, osVersion, extras.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>setAttributes(attributes: Map&lt;String, Any?&gt;)</H4>
						<P>
							Upsert Contact Attributes for the logged-in Contact (
							<InlineCode>PUT /mobile/subscriptions/{'{id}'}/attributes</InlineCode>).
						</P>
						<ParamTable
							rows={[
								{
									name: 'attributes',
									type: 'Map<String, Any?>',
									description:
										'Non-empty Attribute map (e.g. plan → premium).',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. Throws <InlineCode>NotReady</InlineCode> if
							not logged in; requires non-empty map.
						</P>
					</div>

					<CodeBlock
						language="kotlin"
						code={`ComRaid.setDeviceProperties(
  DeviceProperties(appVersion = "1.2.0", model = "Pixel 8", osVersion = "14"),
)
// included on the next register / token refresh

ComRaid.login("user_123")
ComRaid.setAttributes(mapOf("plan" to "premium"))`}
					/>
				</div>

				<div className="space-y-4">
					<H3>Delivery ACKs</H3>
					<P>
						Remote messages enqueue durable delivered/opened ACKs (persisted
						SharedPreferences queue with Retry-After / backoff). Flush works from the
						messaging service without a foreground <InlineCode>ComRaid</InlineCode>{' '}
						singleton as long as <InlineCode>configure</InlineCode> has run at least once
						on the device. Auth remains the per-delivery attribution token — see{' '}
						<Link className="underline" to="/acknowledgements">
							Acknowledgements
						</Link>
						.
					</P>

					<div className="space-y-3">
						<H4>
							acknowledgeDelivered(deliveryId: String, attributionToken: String):
							Boolean
						</H4>
						<P>Enqueue + flush a delivered ACK.</P>
						<ParamTable
							rows={[
								{
									name: 'deliveryId',
									type: 'String',
									description: 'Delivery id from the push payload.',
								},
								{
									name: 'attributionToken',
									type: 'String',
									description: 'Attribution token from the push payload.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>false</InlineCode> when either id is blank; otherwise{' '}
							<InlineCode>true</InlineCode> after enqueue/flush.
						</P>
					</div>

					<div className="space-y-3">
						<H4>
							acknowledgeOpened(deliveryId: String, attributionToken: String, actionId:
							String? = null): Boolean
						</H4>
						<P>Enqueue + flush an opened ACK (optional action button id).</P>
						<ParamTable
							rows={[
								{
									name: 'deliveryId',
									type: 'String',
									description: 'Delivery id from the push payload.',
								},
								{
									name: 'attributionToken',
									type: 'String',
									description: 'Attribution token from the push payload.',
								},
								{
									name: 'actionId',
									type: 'String?',
									description: 'Optional action button id.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>false</InlineCode> when either id is blank; otherwise{' '}
							<InlineCode>true</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>flushAcks()</H4>
						<P>
							Flush any durable ACK backlog (safe to call from{' '}
							<InlineCode>Application.onCreate</InlineCode>).
						</P>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>. No-op if not configured.
						</P>
					</div>

					<CodeBlock
						language="kotlin"
						code={`ComRaid.acknowledgeDelivered(deliveryId, attributionToken)
ComRaid.acknowledgeOpened(deliveryId, attributionToken, actionId = "accept")
ComRaid.flushAcks()`}
					/>
				</div>

				<div className="space-y-4">
					<H3>Local schedule and timers</H3>
					<P>
						Exact alarms are opt-in: the host must declare the applicable exact-alarm
						permission, satisfy store policy, and obtain system access. ComRaid defaults
						to inexact alarms and never adds an exact-alarm permission to the library
						manifest. Boot restoration needs <InlineCode>ComRaid.configure</InlineCode>{' '}
						from <InlineCode>Application.onCreate</InlineCode> before the boot receiver
						can restore schedules.
					</P>

					<div className="space-y-3">
						<H4>schedule(request: ComRaidScheduleRequest): ComRaidScheduleResult</H4>
						<P>Schedule a local notification at an absolute trigger time.</P>
						<ParamTable
							rows={[
								{
									name: 'request',
									type: 'ComRaidScheduleRequest',
									description:
										'notification, triggerAtMillis (must be in the future), precision, fallbackPolicy.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>ComRaidScheduleResult</InlineCode> (id, requested/applied
							precision, trigger, optional <InlineCode>fallbackReason</InlineCode>).
							Throws <InlineCode>NotConfigured</InlineCode>,{' '}
							<InlineCode>InvalidSchedule</InlineCode>, or{' '}
							<InlineCode>ExactAlarmUnavailable</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>
							startTimer(notification: ComRaidNotification, durationMillis: Long,
							precision: SchedulePrecision = INEXACT, fallbackPolicy: FallbackPolicy =
							FAIL): ComRaidScheduleResult
						</H4>
						<P>
							Convenience wrapper: schedules at{' '}
							<InlineCode>now + durationMillis</InlineCode>.
						</P>
						<ParamTable
							rows={[
								{
									name: 'notification',
									type: 'ComRaidNotification',
									description: 'Local tray content (id, title, body, …).',
								},
								{
									name: 'durationMillis',
									type: 'Long',
									description: 'Must be positive.',
								},
								{
									name: 'precision',
									type: 'SchedulePrecision',
									description: 'INEXACT (default) or EXACT.',
								},
								{
									name: 'fallbackPolicy',
									type: 'FallbackPolicy',
									description:
										'FAIL (default) or USE_INEXACT when exact is unavailable.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>ComRaidScheduleResult</InlineCode>. Throws{' '}
							<InlineCode>InvalidSchedule</InlineCode> if duration ≤ 0.
						</P>
					</div>

					<div className="space-y-3">
						<H4>cancel(id: String)</H4>
						<P>
							Cancel a pending local schedule by notification id and remove it from the
							durable store.
						</P>
						<ParamTable
							rows={[
								{
									name: 'id',
									type: 'String',
									description: 'ComRaidNotification.id / schedule id.',
								},
							]}
						/>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>Unit</InlineCode>.
						</P>
					</div>

					<div className="space-y-3">
						<H4>pendingSchedules(): List&lt;ComRaidScheduleRequest&gt;</H4>
						<P>List durable pending local schedules.</P>
						<P>
							<strong className="font-medium text-foreground">Returns:</strong>{' '}
							<InlineCode>List&lt;ComRaidScheduleRequest&gt;</InlineCode>. Throws{' '}
							<InlineCode>NotConfigured</InlineCode> if schedule store is unavailable.
						</P>
					</div>

					<CodeBlock
						language="kotlin"
						code={`val result = ComRaid.startTimer(
  notification = ComRaidNotification(
    id = "focus-1",
    title = "Focus complete",
    body = "Your timer has finished.",
  ),
  durationMillis = 25 * 60 * 1000L,
)

ComRaid.schedule(
  ComRaidScheduleRequest(
    notification = ComRaidNotification(id = "promo-1", title = "Reminder", body = "Tonight"),
    triggerAtMillis = System.currentTimeMillis() + 3_600_000L,
  ),
)
ComRaid.cancel("promo-1")
val pending = ComRaid.pendingSchedules()`}
					/>
				</div>
			</section>

			<section className="space-y-3">
				<H2>Deep links and rich fields</H2>
				<P>
					API <InlineCode>content.push.deep_link</InlineCode> arrives in FCM data as{' '}
					<InlineCode>cr_deep_link</InlineCode>. On notification open, read it from the
					payload map passed through <InlineCode>EXTRA_DATA_JSON</InlineCode> (tap / action
					handlers) or from <InlineCode>RemoteMessage.data</InlineCode> when you own
					presentation.
				</P>
				<Ul>
					<li>
						When FCM includes a system <InlineCode>notification</InlineCode> block,
						Android applies sound / tag / notification count from the provider; the host
						still reads <InlineCode>cr_deep_link</InlineCode> on open for in-app
						navigation.
					</li>
					<li>
						When the SDK builds the tray notification (data-first payloads or action
						buttons), the content intent uses <InlineCode>cr_deep_link</InlineCode> when
						it is a valid URI and launches it after the opened ACK. Host apps still own
						intent-filter / routing setup.
					</li>
					<li>
						Other rich fields (<InlineCode>sound</InlineCode>,{' '}
						<InlineCode>badge</InlineCode>, <InlineCode>thread_id</InlineCode>,{' '}
						<InlineCode>subtitle</InlineCode>) are primarily provider/OS presentation;{' '}
						<InlineCode>subtitle</InlineCode> is iOS-oriented and ignored on Android
						system trays.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Models</H2>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[28rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Type</th>
								<th className="px-4 py-2.5 font-medium">Role</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							{[
								[
									'ComRaidConfiguration',
									'App ID, API base URL, default channel, small icon.',
								],
								[
									'ComRaidNotification',
									'Local schedule content (id, title, body, optional channelId / data).',
								],
								[
									'ComRaidScheduleRequest / ComRaidScheduleResult',
									'Local schedule input / outcome.',
								],
								[
									'SchedulePrecision / FallbackPolicy',
									'Exact vs inexact; fail vs fall back.',
								],
								[
									'ComRaidCapabilities',
									'notificationsEnabled, exactAlarmsAvailable.',
								],
								[
									'DeviceProperties',
									'Subscription Properties for register / token refresh.',
								],
							].map(([type, role]) => (
								<tr key={type} className="border-b border-border last:border-0">
									<td className="px-4 py-2.5 font-mono text-[13px] text-foreground">
										{type}
									</td>
									<td className="px-4 py-2.5">{role}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section className="space-y-3">
				<H2>Errors</H2>
				<P>
					<InlineCode>ComRaidException</InlineCode> (sealed, extends{' '}
					<InlineCode>IllegalStateException</InlineCode>):
				</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[28rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Type</th>
								<th className="px-4 py-2.5 font-medium">When</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							{[
								[
									'NotConfigured',
									'Public API called before configure (or schedule store unavailable).',
								],
								[
									'NotReady',
									'No Subscription credential, or Attributes without Login.',
								],
								['InvalidSchedule', 'Bad trigger / duration.'],
								[
									'ExactAlarmUnavailable',
									'Exact precision requested with FallbackPolicy.FAIL and no exact-alarm access.',
								],
								['ApiError', 'Mobile HTTP / FCM token failure.'],
							].map(([type, when]) => (
								<tr key={type} className="border-b border-border last:border-0">
									<td className="px-4 py-2.5 font-mono text-foreground">{type}</td>
									<td className="px-4 py-2.5">{when}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section className="space-y-3">
				<H2>Notes</H2>
				<Ul>
					<li>
						Wire field is <InlineCode>external_user_id</InlineCode> (not the legacy
						OneSignal CSV header name).
					</li>
					<li>
						Logout keeps the stored credential so Contact-level opt-in/out still works
						while Inactive.
					</li>
					<li>
						Package namespace is <InlineCode>com.comraid.android</InlineCode>; never{' '}
						<InlineCode>com.comraide</InlineCode>.
					</li>
					<li>
						Guides:{' '}
						<Link className="underline" to="/acknowledgements">
							Acknowledgements
						</Link>
						,{' '}
						<Link className="underline" to="/notifications">
							Notifications
						</Link>
						,{' '}
						<Link className="underline" to="/api-reference">
							API Reference
						</Link>
						. Sister SDKs:{' '}
						<Link className="underline" to="/sdks/ios">
							iOS
						</Link>
						,{' '}
						<Link className="underline" to="/sdks/react-native">
							React Native
						</Link>
						.
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
