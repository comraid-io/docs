import type {ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, H3, H4, InlineCode, P, Ul} from '@/components/DocPage';

function ParamTable({
	rows,
}: {
	rows: Array<[string, string, string]>;
}) {
	return (
		<div className="overflow-x-auto rounded-xl border border-border">
			<table className="w-full min-w-[28rem] text-left text-sm">
				<thead className="border-b border-border bg-muted/40 text-muted-foreground">
					<tr>
						<th className="px-4 py-2.5 font-medium">Parameter</th>
						<th className="px-4 py-2.5 font-medium">Type</th>
						<th className="px-4 py-2.5 font-medium">Description</th>
					</tr>
				</thead>
				<tbody className="text-muted-foreground">
					{rows.map(([name, type, description]) => (
						<tr key={name} className="border-b border-border last:border-0">
							<td className="px-4 py-2.5 font-mono text-foreground">{name}</td>
							<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
								{type}
							</td>
							<td className="px-4 py-2.5">{description}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

function Method({
	name,
	signature,
	purpose,
	params,
	returns,
}: {
	name: string;
	signature: string;
	purpose: ReactNode;
	params: Array<[string, string, string]>;
	returns: ReactNode;
}) {
	return (
		<div className="space-y-3">
			<H4>
				<InlineCode>{name}</InlineCode>
			</H4>
			<CodeBlock language="swift" code={signature} />
			<P>{purpose}</P>
			<ParamTable rows={params} />
			<P>
				<strong className="font-medium text-foreground">Returns:</strong> {returns}
			</P>
		</div>
	);
}

export function IosSdkPage() {
	return (
		<DocPage
			title="iOS SDK"
			description="Integrate ComRaid push on iOS with the Swift Package ComRaid: Subscription register, Login, Logout, Contact opt-in/out, remote display helpers, durable delivery ACKs, and local schedules/timers."
		>
			<section className="space-y-3">
				<P>
					Package product/module: <InlineCode>ComRaid</InlineCode>. CocoaPods:{' '}
					<InlineCode>pod &apos;ComRaid&apos;</InlineCode>. Vocabulary:{' '}
					<strong className="font-medium text-foreground">Endpoint</strong> /{' '}
					<strong className="font-medium text-foreground">Subscription</strong>,{' '}
					<InlineCode>external_user_id</InlineCode>, Identity verification{' '}
					<strong className="font-medium text-foreground">JWT</strong> (
					<InlineCode>login(externalUserId:jwt:)</InlineCode>). Server-side sends use{' '}
					<strong className="font-medium text-foreground">Message</strong> /{' '}
					<strong className="font-medium text-foreground">Notification</strong>{' '}
					(push-facing name), <strong className="font-medium text-foreground">Campaign</strong>,{' '}
					Single send, Broadcast, and Multi-send.
				</P>
				<P>
					Canonical method reference lives on this page. The package README stays at
					parity — see{' '}
					<a
						className="underline"
						href="https://github.com/comraid-io/comraid-ios/blob/main/README.md"
					>
						comraid-ios README
					</a>
					.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Install</H2>
				<P>
					<strong className="font-medium text-foreground">Swift Package Manager</strong>{' '}
					— add the package dependency and import <InlineCode>ComRaid</InlineCode>:
				</P>
				<CodeBlock language="swift" code={`import ComRaid`} />
				<P>
					<strong className="font-medium text-foreground">CocoaPods:</strong>
				</P>
				<CodeBlock language="ruby" code={`pod 'ComRaid'`} />
				<P>
					Configure APNs (or FCM-for-iOS) credentials under Push → Push settings → Platforms.
					Related:{' '}
					<Link className="underline" to="/fcm-setup">
						Push provider setup
					</Link>
					,{' '}
					<Link className="underline" to="/migration/onesignal">
						Migrate from OneSignal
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
					Configure early with a publishable App ID and APNs environment, then run the
					identity loop:
				</P>
				<CodeBlock
					language="swift"
					code={`await ComRaid.shared.configure(
  .init(
    appId: "cr_app_your_id",
    // apiBaseURL: URL(string: "http://localhost:8080")!, // optional; default https://api.comraid.io
    apnsEnvironment: .sandbox // or .production
  )
)

let granted = try await ComRaid.shared.requestPermission()

// In AppDelegate:
func application(
  _ application: UIApplication,
  didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data
) {
  Task {
    await ComRaid.shared.setAPNsDeviceToken(deviceToken)
    try? await ComRaid.shared.register()
  }
}

try await ComRaid.shared.login(externalUserId: "user_123")
try await ComRaid.shared.login(externalUserId: "user_123", jwt: jwtFromYourBackend)
try await ComRaid.shared.logout()
try await ComRaid.shared.optOut() // Contact Opted out of the push Channel (all Subscriptions)
try await ComRaid.shared.optIn()`}
				/>
				<P>
					Logout makes the Subscription Inactive; Opted out is Contact × Channel and
					independent of Inactive. On APNs token refresh, call{' '}
					<InlineCode>setAPNsDeviceToken</InlineCode> then{' '}
					<InlineCode>onPushTokenRefresh()</InlineCode> (preserves Subscription identity
					when a credential exists). Wire field is{' '}
					<InlineCode>external_user_id</InlineCode>.
				</P>
				<Callout>
					Never embed <InlineCode>cr_sk_...</InlineCode> in the app. Use{' '}
					<InlineCode>cr_app_...</InlineCode> from Push → Push settings → Platforms. See{' '}
					<Link to="/authentication">Authentication</Link> and{' '}
					<Link to="/api-reference">API Reference</Link>.
				</Callout>
			</section>

			<section className="space-y-6">
				<H2>Method reference</H2>
				<P>
					Depth B: signature, purpose, parameters, and return type. Examples are
					clustered per lifecycle group — not one snippet per method.
				</P>

				<div className="space-y-6">
					<H3>Configure</H3>
					<Method
						name="configure(_:)"
						signature={`func configure(_ configuration: ComRaidConfiguration)`}
						purpose={
							<>
								Persists App ID / API base / APNs environment, sets up Keychain
								Subscription storage, and starts ACK flush.
							</>
						}
						params={[
							[
								'configuration',
								'ComRaidConfiguration',
								'appId (cr_app_…), optional apiBaseURL (default https://api.comraid.io), required apnsEnvironment, optional storageSuiteName',
							],
						]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="setAPNsDeviceToken(_:)"
						signature={`func setAPNsDeviceToken(_ tokenData: Data) async`}
						purpose={
							<>
								Stores the APNs device token from{' '}
								<InlineCode>
									application(_:didRegisterForRemoteNotificationsWithDeviceToken:)
								</InlineCode>
								.
							</>
						}
						params={[['tokenData', 'Data', 'Raw APNs device token']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="capabilities()"
						signature={`func capabilities() async -> ComRaidCapabilities`}
						purpose={
							<>
								Reads current notification authorization settings from{' '}
								<InlineCode>UNUserNotificationCenter</InlineCode>.
							</>
						}
						params={[['—', '—', '—']]}
						returns={
							<>
								<InlineCode>ComRaidCapabilities</InlineCode> (
								<InlineCode>authorizationStatus</InlineCode>,{' '}
								<InlineCode>notificationsEnabled</InlineCode>)
							</>
						}
					/>
				</div>

				<div className="space-y-6">
					<H3>Identity</H3>
					<Method
						name="requestPermission(options:) / requestAuthorization(options:)"
						signature={`func requestPermission(options: UNAuthorizationOptions = [.alert, .badge, .sound]) async throws -> Bool
func requestAuthorization(options: UNAuthorizationOptions = [.alert, .badge, .sound]) async throws -> Bool`}
						purpose={
							<>
								Requests notification permission. When granted, registers for remote
								notifications. <InlineCode>requestAuthorization</InlineCode> is an
								alias of <InlineCode>requestPermission</InlineCode>.
							</>
						}
						params={[
							[
								'options',
								'UNAuthorizationOptions',
								'Authorization options (default alert, badge, sound)',
							],
						]}
						returns={
							<>
								<InlineCode>Bool</InlineCode> — whether permission was granted
							</>
						}
					/>
					<Method
						name="register()"
						signature={`func register() async throws`}
						purpose={
							<>
								Fetches the current APNs token and creates a Subscription (
								<InlineCode>mobileRegisterSubscription</InlineCode>). Requires a prior{' '}
								<InlineCode>setAPNsDeviceToken</InlineCode> (or a token already
								available to the provider).
							</>
						}
						params={[['—', '—', '—']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="onPushTokenRefresh()"
						signature={`func onPushTokenRefresh() async throws`}
						purpose={
							<>
								Token rotation: replaces the Subscription token when a credential
								exists; otherwise full register (
								<InlineCode>mobileReplaceSubscriptionToken</InlineCode> / register).
							</>
						}
						params={[['—', '—', '—']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="login(externalUserId:jwt:)"
						signature={`func login(externalUserId: String, jwt: String? = nil) async throws`}
						purpose={
							<>
								Binds the Subscription to a known Contact. Pass Identity verification{' '}
								<strong className="font-medium text-foreground">JWT</strong> when the
								Project requires it.
							</>
						}
						params={[
							[
								'externalUserId',
								'String',
								'Contact External user ID (required, non-empty)',
							],
							[
								'jwt',
								'String?',
								'Optional Identity verification JWT from your backend',
							],
						]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="logout()"
						signature={`func logout() async throws`}
						purpose={
							<>
								Makes the Subscription Inactive. Keeps the stored credential so
								Contact-level opt-in/out still works while Inactive.
							</>
						}
						params={[['—', '—', '—']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="optOut() / optIn()"
						signature={`func optOut() async throws
func optIn() async throws`}
						purpose={
							<>
								Contact-level push Channel opt-out / opt-in (all Subscriptions for that
								Contact).
							</>
						}
						params={[['—', '—', '—']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
				</div>

				<div className="space-y-6">
					<H3>Properties and Attributes</H3>
					<CodeBlock
						language="swift"
						code={`await ComRaid.shared.setDeviceProperties(
  DeviceProperties(appVersion: "1.2.3", model: "iPhone16,1", osVersion: "18.0")
)
try await ComRaid.shared.login(externalUserId: "user_123")
try await ComRaid.shared.setAttributes(["plan": "premium", "tier": 2])`}
					/>
					<Method
						name="setDeviceProperties(_:)"
						signature={`func setDeviceProperties(_ properties: DeviceProperties)`}
						purpose={
							<>
								Caches Subscription device Properties for the next{' '}
								<InlineCode>register</InlineCode> / token refresh (
								<InlineCode>app_version</InlineCode> + <InlineCode>device</InlineCode>{' '}
								object).
							</>
						}
						params={[
							[
								'properties',
								'DeviceProperties',
								'Optional appVersion, model, osVersion, extras',
							],
						]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="setAttributes(_:)"
						signature={`func setAttributes(_ attributes: sending [String: Any]) async throws`}
						purpose={
							<>
								Upserts Contact Attributes for the logged-in Contact (
								<InlineCode>PUT /mobile/subscriptions/{'{id}'}/attributes</InlineCode>
								). Requires prior Login.
							</>
						}
						params={[['attributes', '[String: Any]', 'Non-empty Attribute map']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
				</div>

				<div className="space-y-6">
					<H3>Remote notifications and ACKs</H3>
					<CodeBlock
						language="swift"
						code={`await ComRaid.shared.handleRemoteNotification(userInfo: userInfo)
await ComRaid.shared.handleNotificationResponse(response)
await ComRaid.shared.acknowledgeDelivered(deliveryId: id, attributionToken: token)
await ComRaid.shared.acknowledgeOpened(deliveryId: id, attributionToken: token, actionId: "accept")
await ComRaid.shared.flushAcks()`}
					/>
					<P>
						Delivered/opened ACKs use a durable UserDefaults queue that survives
						background delivery. <InlineCode>flushAcks</InlineCode> is safe on launch
						when <InlineCode>configure</InlineCode> has persisted. API{' '}
						<InlineCode>content.push.deep_link</InlineCode> arrives as{' '}
						<InlineCode>cr_deep_link</InlineCode> in <InlineCode>userInfo</InlineCode>.
						Read it in your open handler and navigate yourself — the SDK does{' '}
						<strong className="font-medium text-foreground">not</strong> auto-open URLs.
						See <Link to="/acknowledgements">Acknowledgements</Link>.
					</P>
					<Method
						name="handleRemoteNotification(userInfo:)"
						signature={`func handleRemoteNotification(userInfo: [AnyHashable: Any]) async`}
						purpose={
							<>
								Registers action categories from <InlineCode>cr_*</InlineCode> payload
								keys and enqueues a delivered ACK.
							</>
						}
						params={[
							['userInfo', '[AnyHashable: Any]', 'Remote notification userInfo'],
						]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="handleNotificationResponse(_:)"
						signature={`func handleNotificationResponse(_ response: UNNotificationResponse) async`}
						purpose={
							<>Enqueues an opened ACK (optional action button id from the response).</>
						}
						params={[
							[
								'response',
								'UNNotificationResponse',
								'Tap / action response from the system',
							],
						]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="acknowledgeDelivered(deliveryId:attributionToken:)"
						signature={`func acknowledgeDelivered(deliveryId: String, attributionToken: String) async -> Bool`}
						purpose={
							<>
								Enqueues and flushes a delivered ACK. Returns{' '}
								<InlineCode>false</InlineCode> when ids are blank or the ACK queue is
								unavailable.
							</>
						}
						params={[
							['deliveryId', 'String', 'Delivery id (cr_delivery_id)'],
							['attributionToken', 'String', 'Attribution token (cr_attribution_token)'],
						]}
						returns={<InlineCode>Bool</InlineCode>}
					/>
					<Method
						name="acknowledgeOpened(deliveryId:attributionToken:actionId:)"
						signature={`func acknowledgeOpened(deliveryId: String, attributionToken: String, actionId: String? = nil) async -> Bool`}
						purpose={<>Enqueues and flushes an opened ACK.</>}
						params={[
							['deliveryId', 'String', 'Delivery id'],
							['attributionToken', 'String', 'Attribution token'],
							['actionId', 'String?', 'Optional action button identifier'],
						]}
						returns={<InlineCode>Bool</InlineCode>}
					/>
					<Method
						name="flushAcks()"
						signature={`func flushAcks() async`}
						purpose={<>Flushes any durable ACK backlog.</>}
						params={[['—', '—', '—']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
				</div>

				<div className="space-y-6">
					<H3>Local schedules</H3>
					<CodeBlock
						language="swift"
						code={`try await ComRaid.shared.schedule(
  ComRaidScheduleRequest(
    notification: ComRaidNotification(
      id: "promo-1",
      title: "Reminder",
      body: "Your offer expires soon."
    ),
    triggerDate: Date().addingTimeInterval(3600)
  )
)
let pending = try ComRaid.shared.pendingSchedules()
try ComRaid.shared.cancel(id: "promo-1")`}
					/>
					<Method
						name="schedule(_:)"
						signature={`func schedule(_ request: ComRaidScheduleRequest) async throws`}
						purpose={
							<>
								Schedules a local notification at <InlineCode>triggerDate</InlineCode>{' '}
								and persists it. Trigger must be in the future; notification{' '}
								<InlineCode>id</InlineCode> must be non-empty.
							</>
						}
						params={[
							[
								'request',
								'ComRaidScheduleRequest',
								'notification + triggerDate',
							],
						]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="pendingSchedules()"
						signature={`func pendingSchedules() throws -> [ComRaidScheduleRequest]`}
						purpose={
							<>
								Returns persisted schedules whose <InlineCode>triggerDate</InlineCode>{' '}
								is still in the future, sorted ascending.
							</>
						}
						params={[['—', '—', '—']]}
						returns={<InlineCode>[ComRaidScheduleRequest]</InlineCode>}
					/>
					<Method
						name="cancel(id:)"
						signature={`func cancel(id: String) throws`}
						purpose={
							<>
								Cancels a pending local schedule (and marks a matching timer cancelled
								if present).
							</>
						}
						params={[['id', 'String', 'Notification / schedule id']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
				</div>

				<div className="space-y-6">
					<H3>Timers (iOS-only lifecycle)</H3>
					<CodeBlock
						language="swift"
						code={`let timer = try await ComRaid.shared.startTimer(
  id: "focus-1",
  duration: 25 * 60,
  notification: ComRaidNotification(
    id: "focus-1",
    title: "Focus complete",
    body: "Your timer has finished."
  )
)
_ = try ComRaid.shared.pauseTimer(id: "focus-1")
_ = try await ComRaid.shared.resumeTimer(id: "focus-1")
let all = try ComRaid.shared.timers()
try ComRaid.shared.cancelTimer(id: "focus-1")`}
					/>
					<P>
						<InlineCode>pauseTimer</InlineCode> / <InlineCode>resumeTimer</InlineCode> /{' '}
						<InlineCode>cancelTimer</InlineCode> / <InlineCode>timers</InlineCode> are
						local timer lifecycle APIs (iOS-only relative to other ComRaid mobile SDKs).
					</P>
					<Method
						name="startTimer(id:duration:notification:)"
						signature={`func startTimer(id: String, duration: TimeInterval, notification: ComRaidNotification) async throws -> ComRaidTimer`}
						purpose={
							<>
								Starts a countdown timer that fires a local notification when complete.{' '}
								<InlineCode>duration</InlineCode> must be finite and greater than 0.
							</>
						}
						params={[
							['id', 'String', 'Timer id (also forces notification.id)'],
							['duration', 'TimeInterval', 'Seconds until fire'],
							['notification', 'ComRaidNotification', 'Local notification content'],
						]}
						returns={<InlineCode>ComRaidTimer</InlineCode>}
					/>
					<Method
						name="pauseTimer(id:)"
						signature={`func pauseTimer(id: String) throws -> ComRaidTimer`}
						purpose={
							<>
								Pauses a running timer, clears its pending system request, and stores
								remaining duration.
							</>
						}
						params={[['id', 'String', 'Timer id']]}
						returns={
							<>
								<InlineCode>ComRaidTimer</InlineCode> (state{' '}
								<InlineCode>.paused</InlineCode>)
							</>
						}
					/>
					<Method
						name="resumeTimer(id:)"
						signature={`func resumeTimer(id: String) async throws -> ComRaidTimer`}
						purpose={<>Resumes a paused timer from remaining duration.</>}
						params={[['id', 'String', 'Timer id']]}
						returns={
							<>
								<InlineCode>ComRaidTimer</InlineCode> (state{' '}
								<InlineCode>.running</InlineCode>)
							</>
						}
					/>
					<Method
						name="cancelTimer(id:)"
						signature={`func cancelTimer(id: String) throws`}
						purpose={<>Cancels a timer and removes its pending schedule.</>}
						params={[['id', 'String', 'Timer id']]}
						returns={<InlineCode>Void</InlineCode>}
					/>
					<Method
						name="timers()"
						signature={`func timers() throws -> [ComRaidTimer]`}
						purpose={
							<>
								Lists persisted timers (
								<InlineCode>running</InlineCode>, <InlineCode>paused</InlineCode>,{' '}
								<InlineCode>cancelled</InlineCode>, <InlineCode>completed</InlineCode>
								).
							</>
						}
						params={[['—', '—', '—']]}
						returns={<InlineCode>[ComRaidTimer]</InlineCode>}
					/>
				</div>

				<div className="space-y-3">
					<H3>
						Display helpers (<InlineCode>RemoteNotificationDisplay</InlineCode>)
					</H3>
					<P>
						Use these to build <InlineCode>UNNotificationContent</InlineCode> and action
						categories from <InlineCode>cr_*</InlineCode> payload keys (app-rendered /
						data-heavy paths). Not required for typical OS-presented Notifications.
					</P>
					<div className="overflow-x-auto rounded-xl border border-border">
						<table className="w-full min-w-[28rem] text-left text-sm">
							<thead className="border-b border-border bg-muted/40 text-muted-foreground">
								<tr>
									<th className="px-4 py-2.5 font-medium">Method</th>
									<th className="px-4 py-2.5 font-medium">Returns</th>
									<th className="px-4 py-2.5 font-medium">Purpose</th>
								</tr>
							</thead>
							<tbody className="text-muted-foreground">
								{[
									[
										'content(from:)',
										'UNMutableNotificationContent',
										'Title/body/userInfo (+ category when actions present)',
									],
									[
										'categories(from:)',
										'[UNNotificationCategory]',
										'Action buttons from payload',
									],
									[
										'categoryIdentifier(for:)',
										'String',
										'Fixed comraid.actions (matches server APNs category)',
									],
									[
										'registerCategories(from:)',
										'Void (async)',
										'Merges categories into UNUserNotificationCenter',
									],
								].map(([method, returns, purpose]) => (
									<tr key={method} className="border-b border-border last:border-0">
										<td className="px-4 py-2.5 font-mono text-foreground">{method}</td>
										<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
											{returns}
										</td>
										<td className="px-4 py-2.5">{purpose}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				<div className="space-y-3">
					<H3>Models</H3>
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
										'App ID, API base URL, APNsEnvironment, optional storage suite',
									],
									['APNsEnvironment', '.sandbox / .production'],
									[
										'DeviceProperties',
										'Subscription Properties for register / token refresh',
									],
									['ComRaidNotification', 'Local notification content'],
									[
										'ComRaidScheduleRequest',
										'Local schedule (notification + triggerDate)',
									],
									[
										'ComRaidCapabilities / ComRaidAuthorizationStatus',
										'Permission snapshot from capabilities()',
									],
									[
										'ComRaidTimer',
										'Timer state (running / paused / cancelled / completed)',
									],
								].map(([type, role]) => (
									<tr key={type} className="border-b border-border last:border-0">
										<td className="px-4 py-2.5 font-mono text-foreground">{type}</td>
										<td className="px-4 py-2.5">{role}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			</section>

			<section className="space-y-3">
				<H2>Errors</H2>
				<P>
					Public <InlineCode>ComRaidError</InlineCode> cases:
				</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[28rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Case</th>
								<th className="px-4 py-2.5 font-medium">When</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							{[
								['notConfigured', 'Called before configure'],
								[
									'notReady',
									'Missing Subscription credential or Login required (e.g. setAttributes)',
								],
								[
									'invalidIdentifier',
									'Empty External user ID or empty Attributes map',
								],
								[
									'triggerMustBeInFuture',
									'Invalid schedule/timer duration or past trigger',
								],
								['timerNotFound', 'Unknown timer id'],
								['timerNotPaused', 'Pause/resume state mismatch'],
								['persistenceFailed', 'Local store write failed after scheduling'],
								['apiError(String)', 'Mobile API failure message'],
							].map(([errorCase, when]) => (
								<tr key={errorCase} className="border-b border-border last:border-0">
									<td className="px-4 py-2.5 font-mono text-foreground">{errorCase}</td>
									<td className="px-4 py-2.5">{when}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section className="space-y-3">
				<H2>Objective-C bridge</H2>
				<P>
					<InlineCode>ComRaidObjCBridge</InlineCode> (
					<InlineCode>@objc(ComraidBridge)</InlineCode>) exposes a{' '}
					<strong className="font-medium text-foreground">subset</strong> of the Swift
					API for React Native / ObjC hosts: configure, APNs token, permission, register,
					login/logout, opt-in/out, capabilities, schedule/cancel/pendingSchedules,{' '}
					<InlineCode>startTimer</InlineCode>,{' '}
					<InlineCode>setDeviceProperties</InlineCode>, Attributes, and ACK helpers.
				</P>
				<P>
					It does <strong className="font-medium text-foreground">not</strong> mirror full
					Swift parity (for example timer pause/resume/list,{' '}
					<InlineCode>onPushTokenRefresh</InlineCode>,{' '}
					<InlineCode>handleRemoteNotification</InlineCode> /{' '}
					<InlineCode>handleNotificationResponse</InlineCode>, or{' '}
					<InlineCode>RemoteNotificationDisplay</InlineCode>). Prefer the Swift{' '}
					<InlineCode>ComRaid</InlineCode> actor when possible.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Not wrapped (HTTP-only)</H2>
				<P>
					<InlineCode>mobileSubscriptionSession</InlineCode> (
					<InlineCode>POST /mobile/subscriptions/{'{id}'}/session</InlineCode>) has{' '}
					<strong className="font-medium text-foreground">no</strong> iOS SDK wrapper.
					Call it via the Mobile HTTP API /{' '}
					<Link to="/api-reference#tag/mobile/POST/mobile/subscriptions/{id}/session">
						API Reference
					</Link>{' '}
					until product work adds an SDK method — do not invent a client method from this
					page.
				</P>
				<Ul>
					<li>
						Session is HTTP-only on Android and React Native as well — see those SDK
						pages and OpenAPI Mobile tag.
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
