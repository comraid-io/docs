import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, H3, InlineCode, P, Ul} from '@/components/DocPage';

function ParamTable({
	rows,
}: {
	rows: Array<[string, string, string, string]>;
}) {
	return (
		<div className="overflow-x-auto rounded-xl border border-border">
			<table className="w-full min-w-[36rem] text-left text-sm">
				<thead className="border-b border-border bg-muted/40 text-muted-foreground">
					<tr>
						<th className="px-4 py-2.5 font-medium">Parameter</th>
						<th className="px-4 py-2.5 font-medium">Type</th>
						<th className="px-4 py-2.5 font-medium">Required</th>
						<th className="px-4 py-2.5 font-medium">Description</th>
					</tr>
				</thead>
				<tbody className="text-muted-foreground">
					{rows.map(([name, type, required, description]) => (
						<tr key={name} className="border-b border-border last:border-0">
							<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
								{name}
							</td>
							<td className="px-4 py-2.5 font-mono text-xs sm:text-sm">{type}</td>
							<td className="px-4 py-2.5">{required}</td>
							<td className="px-4 py-2.5">{description}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export function ReactNativePage() {
	return (
		<DocPage
			title="React Native SDK"
			description="Thin TurboModule bridge over the ComRaid Android and Apple SDKs (@comraid/react-native): initialize, register, Login, RNFirebase-shaped receive events, presentNotification, and local schedules."
		>
			<section className="space-y-3">
				<P>
					Canonical method reference lives on this page. The package README stays at
					parity — see{' '}
					<a
						className="underline"
						href="https://github.com/comraid-io/comraid-react-native/blob/main/README.md"
						target="_blank"
						rel="noreferrer"
					>
						comraid-react-native README
					</a>
					.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Install</H2>
				<P>
					Install <InlineCode>@comraid/react-native</InlineCode>. Requires React Native
					New Architecture with Codegen, React Native 0.79+, iOS 15+, and Android API 24+.
					Host apps supply Firebase Messaging (Android) and APNs (iOS). Expo apps need a
					development or production build — Expo Go cannot load this native module.
				</P>
				<CodeBlock language="bash" code={`npm install @comraid/react-native`} />
				<P>
					For Expo, add the config plugin under <InlineCode>expo.plugins</InlineCode>. App
					ID is still passed at runtime via <InlineCode>initialize</InlineCode>. See{' '}
					<Link to="/fcm-setup">FCM setup</Link> and platform SDK pages for provider wiring.
				</P>
				<CodeBlock
					language="json"
					code={`{
  "expo": {
    "android": {
      "googleServicesFile": "./google-services.json"
    },
    "plugins": [
      [
        "@comraid/react-native",
        {
          "android": {
            "defaultChannelId": "general",
            "defaultChannelName": "General",
            "smallIconResourceName": "ic_notification",
            "notificationColor": "#111827"
          },
          "ios": {
            "storageSuiteName": "com.example.app.comraid",
            "apnsEnvironment": "sandbox"
          }
        }
      ]
    ]
  }
}`}
				/>
				<Ul>
					<li>
						Applies Google Services and host <InlineCode>firebase-messaging</InlineCode> from{' '}
						<InlineCode>android.googleServicesFile</InlineCode> (Expo config or plugin option)
					</li>
					<li>
						Writes Android meta-data for default channel / small icon / color (
						<InlineCode>com.comraid.*</InlineCode>)
					</li>
					<li>
						Declares <InlineCode>POST_NOTIFICATIONS</InlineCode>
					</li>
					<li>
						Registers <InlineCode>com.comraid.android.internal.ComraidMessagingService</InlineCode>{' '}
						for FCM (disable with <InlineCode>android.includeMessagingService: false</InlineCode>{' '}
						if the host subclasses it)
					</li>
					<li>
						Wires iOS APNs token + notification delegate without hand-edited AppDelegate
					</li>
					<li>
						Adds iOS <InlineCode>UIBackgroundModes</InlineCode>{' '}
						<InlineCode>remote-notification</InlineCode>
					</li>
					<li>
						Optionally sets <InlineCode>aps-environment</InlineCode> when{' '}
						<InlineCode>ios.apnsEnvironment</InlineCode> is{' '}
						<InlineCode>sandbox</InlineCode> or <InlineCode>production</InlineCode>
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Getting started</H2>
				<P>
					Use a publishable <InlineCode>cr_app_…</InlineCode> id from Push → Push settings →
					Platforms. Vocabulary: <strong className="font-medium text-foreground">Subscription</strong>,{' '}
					<InlineCode>external_user_id</InlineCode>, Identity verification{' '}
					<strong className="font-medium text-foreground">JWT</strong> (
					<InlineCode>login(externalUserId, jwt)</InlineCode>), Contact{' '}
					<strong className="font-medium text-foreground">Attributes</strong>, Subscription{' '}
					<strong className="font-medium text-foreground">Properties</strong>. Server-side sends
					use <strong className="font-medium text-foreground">Message</strong> /{' '}
					<strong className="font-medium text-foreground">Notification</strong>,{' '}
					<strong className="font-medium text-foreground">Campaign</strong>, Single send,
					Broadcast, and Multi-send — not this mobile package.
				</P>
				<Callout>
					Logout means Inactive (Endpoint state). Opt-out is Contact × Channel and independent
					of Inactive — not a OneSignal-style subscription-only mute. There is no JS HTTP
					client for mobile routes (ADR 0004); identity and HTTP live in the native SDKs.
				</Callout>
				<CodeBlock
					language="ts"
					code={`import { ComRaid } from '@comraid/react-native';

await ComRaid.initialize({
  appId: 'cr_app_your_id',
  // apiBaseURL: 'http://localhost:8080',
  android: {
    smallIconResourceName: 'ic_notification',
  },
  ios: {
    apnsEnvironment: 'sandbox', // or 'production'
  },
});

const caps = await ComRaid.getCapabilities();
const granted = await ComRaid.requestNotificationPermission();
// Android registers on grant. On iOS, forward the APNs token in native AppDelegate
// via ComraidBridge.setAPNsDeviceToken, then:
await ComRaid.register();

await ComRaid.login('user_123');
await ComRaid.login('user_123', jwtFromYourBackend); // Identity verification JWT

await ComRaid.setDeviceProperties({ appVersion: '1.2.0', model: 'Pixel 8' });
await ComRaid.setAttributes({ plan: 'premium' });

await ComRaid.logout(); // Subscription becomes Inactive`}
				/>
				<Callout>
					Migrating from <InlineCode>@react-native-firebase/messaging</InlineCode> or Notifee?
					See <Link to="/migration/rnfirebase">Migrate from RNFirebase</Link> (migrate-only —
					do not run two messaging services). Data-only Content:{' '}
					<Link to="/notifications">Notifications</Link>.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>SubscribeBanner</H2>
				<P>
					After <InlineCode>initialize</InlineCode>, use the first-party{' '}
					<InlineCode>SubscribeBanner</InlineCode> React component for OS notification
					permission → register a <strong className="font-medium text-foreground">Subscription</strong>{' '}
					→ optional <strong className="font-medium text-foreground">Login</strong> with an{' '}
					<strong className="font-medium text-foreground">External user ID</strong> (and Identity
					verification <InlineCode>jwt</InlineCode> when your Project requires it). Omit identity
					props to leave an <strong className="font-medium text-foreground">Anonymous contact</strong>{' '}
					after register. The banner never drives Channel Opted out — it does not call{' '}
					<InlineCode>optIn</InlineCode> / <InlineCode>optOut</InlineCode>.
				</P>
				<P>
					Secondary dismiss only notifies your app via <InlineCode>onDismiss</InlineCode>; the SDK
					does not persist snooze / re-prompt intervals. Denied permission shows recovery copy and
					an optional <InlineCode>onPermissionDenied</InlineCode> host callback (opening OS Settings
					is your job if you want it).
				</P>
				<CodeBlock
					language="tsx"
					code={`import { useState } from 'react';
import { ComRaid, SubscribeBanner } from '@comraid/react-native';

await ComRaid.initialize({
  appId: 'cr_app_your_id',
  ios: { apnsEnvironment: 'sandbox' },
});

function Prompt() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <SubscribeBanner
      externalUserId="user_123" // omit for Anonymous contact after register
      // jwt={jwtFromYourBackend}
      onDismiss={() => setVisible(false)}
      onSuccess={() => setVisible(false)}
      onError={(err) => console.warn(err)}
    />
  );
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Receive and present</H2>
				<P>
					JS APIs match RNFirebase messaging names. Data-only Notifications never auto-draw;
					call <InlineCode>presentNotification</InlineCode> to promote to the tray (action taps
					auto-ACK opened). Register the background handler from the app entry file before other
					setup.
				</P>
				<CodeBlock
					language="ts"
					code={`import { ComRaid } from '@comraid/react-native';

// index.js / entry — before AppRegistry
ComRaid.setBackgroundMessageHandler(async (message) => {
  // data-only or background receive
});

ComRaid.onMessage((message) => {
  // foreground; sender data keys in message.data
});

ComRaid.onNotificationOpenedApp((message) => {
  // background → tap (message.actionId when an action was pressed)
});

const initial = await ComRaid.getInitialNotification();

const token = await ComRaid.getToken(); // Provider FCM/APNs token
ComRaid.onTokenRefresh((token) => {});

await ComRaid.presentNotification(message); // optional local tray + actions`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Method reference</H2>
				<P>
					Public surface is <InlineCode>ComRaid</InlineCode> from{' '}
					<InlineCode>@comraid/react-native</InlineCode> (TurboModule{' '}
					<InlineCode>NativeComraid</InlineCode>). Grouped by lifecycle. Examples are clustered
					per group, not per method.
				</P>

				<H3>Configure</H3>
				<P>
					<InlineCode>initialize(options: ConfigureOptions): Promise&lt;void&gt;</InlineCode> —
					stores settings on the native SDKs. Does not register a Subscription — call{' '}
					<InlineCode>requestNotificationPermission</InlineCode> /{' '}
					<InlineCode>register</InlineCode> after permission is granted.
				</P>
				<ParamTable
					rows={[
						['options.appId', 'string', 'yes', 'Publishable App ID (cr_app_…)'],
						['options.apiBaseURL', 'string', 'no', 'API base; native default https://api.comraid.io'],
						[
							'options.displayForegroundNotifications',
							'boolean',
							'no',
							'Default true: SDK shows non–data-only alerts in the foreground. Set false to handle alerts only via onMessage',
						],
						['options.android.defaultChannelId', 'string', 'no', 'Android notification channel id'],
						['options.android.defaultChannelName', 'string', 'no', 'Android notification channel name'],
						[
							'options.android.smallIconResourceName',
							'string',
							'no',
							'Drawable resource name for the small icon',
						],
						[
							'options.ios.apnsEnvironment',
							"'sandbox' | 'production'",
							'yes on iOS',
							'APNs environment',
						],
						['options.ios.storageSuiteName', 'string', 'no', 'Optional iOS storage suite'],
					]}
				/>
				<P>
					<strong className="font-medium text-foreground">Returns:</strong>{' '}
					<InlineCode>Promise&lt;void&gt;</InlineCode>
				</P>
				<P>
					<InlineCode>configure(options: ConfigureOptions): Promise&lt;void&gt;</InlineCode> —
					deprecated alias of <InlineCode>initialize</InlineCode>. Prefer{' '}
					<InlineCode>initialize</InlineCode>.
				</P>
				<CodeBlock
					language="ts"
					code={`await ComRaid.initialize({
  appId: 'cr_app_your_id',
  apiBaseURL: 'http://localhost:8080',
  android: { smallIconResourceName: 'ic_notification' },
  ios: { apnsEnvironment: 'sandbox' },
});`}
				/>

				<H3>Capabilities and permission</H3>
				<P>
					<InlineCode>getCapabilities(): Promise&lt;Capabilities&gt;</InlineCode> — reads
					platform notification / exact-alarm capability from the native SDK.
				</P>
				<ParamTable
					rows={[['—', '—', '—', 'No parameters']]}
				/>
				<P>
					<strong className="font-medium text-foreground">Returns:</strong>{' '}
					<InlineCode>Promise&lt;Capabilities&gt;</InlineCode> —{' '}
					<InlineCode>platform</InlineCode>, <InlineCode>notificationsEnabled</InlineCode>,{' '}
					<InlineCode>authorizationStatus</InlineCode>,{' '}
					<InlineCode>exactAlarmsAvailable</InlineCode>
				</P>
				<P>
					<InlineCode>requestNotificationPermission(): Promise&lt;boolean&gt;</InlineCode> —
					requests OS notification permission. On Android, a grant typically registers the
					Subscription; on iOS, still call <InlineCode>register()</InlineCode> after the APNs
					token is forwarded natively.
				</P>
				<ParamTable
					rows={[['—', '—', '—', 'No parameters']]}
				/>
				<P>
					<strong className="font-medium text-foreground">Returns:</strong>{' '}
					<InlineCode>Promise&lt;boolean&gt;</InlineCode> — whether permission was granted
				</P>
				<P>
					<InlineCode>register(): Promise&lt;void&gt;</InlineCode> — registers (or refreshes)
					the push Subscription with the current device token.
				</P>
				<ParamTable
					rows={[['—', '—', '—', 'No parameters']]}
				/>
				<P>
					<strong className="font-medium text-foreground">Returns:</strong>{' '}
					<InlineCode>Promise&lt;void&gt;</InlineCode>
				</P>
				<CodeBlock
					language="ts"
					code={`const caps = await ComRaid.getCapabilities();
if (!caps.notificationsEnabled) {
  await ComRaid.requestNotificationPermission();
}
await ComRaid.register();`}
				/>

				<H3>Identity</H3>
				<P>
					<InlineCode>
						login(externalUserId: string, jwt?: string): Promise&lt;void&gt;
					</InlineCode>{' '}
					— associates the Subscription with a Contact (<InlineCode>external_user_id</InlineCode>
					). Optional Identity verification JWT.
				</P>
				<ParamTable
					rows={[
						['externalUserId', 'string', 'yes', 'Contact external_user_id (non-empty)'],
						['jwt', 'string', 'no', 'Identity verification JWT from your backend'],
					]}
				/>
				<P>
					<strong className="font-medium text-foreground">Returns:</strong>{' '}
					<InlineCode>Promise&lt;void&gt;</InlineCode>
				</P>
				<P>
					<InlineCode>logout(): Promise&lt;void&gt;</InlineCode> — clears Login. Subscription
					becomes <strong className="font-medium text-foreground">Inactive</strong>.
				</P>
				<ParamTable
					rows={[['—', '—', '—', 'No parameters']]}
				/>
				<P>
					<strong className="font-medium text-foreground">Returns:</strong>{' '}
					<InlineCode>Promise&lt;void&gt;</InlineCode>
				</P>
				<CodeBlock
					language="ts"
					code={`await ComRaid.login('user_123', jwtFromYourBackend);
await ComRaid.logout();`}
				/>

				<H3>Properties and Attributes</H3>
				<P>
					<InlineCode>
						setDeviceProperties(properties: DeviceProperties): Promise&lt;void&gt;
					</InlineCode>{' '}
					— persists Subscription device Properties for the next register / token refresh.
				</P>
				<ParamTable
					rows={[
						['properties.appVersion', 'string', 'no', 'App version string'],
						['properties.model', 'string', 'no', 'Device model'],
						['properties.osVersion', 'string', 'no', 'OS version string'],
						['properties.extras', 'Record<string, unknown>', 'no', 'Additional plain-object fields'],
					]}
				/>
				<P>
					<InlineCode>
						setAttributes(attributes: ContactAttributes): Promise&lt;void&gt;
					</InlineCode>{' '}
					— upserts Contact Attributes for the logged-in <InlineCode>external_user_id</InlineCode>
					. Requires Login. Values are <InlineCode>string | number | boolean | null</InlineCode>.
					See <Link to="/attributes">Attributes</Link>.
				</P>
				<ParamTable
					rows={[
						[
							'attributes',
							'ContactAttributes',
							'yes',
							'Non-empty plain object of attribute keys',
						],
					]}
				/>
				<CodeBlock
					language="ts"
					code={`await ComRaid.setDeviceProperties({
  appVersion: '1.2.0',
  model: 'Pixel 8',
  osVersion: '14',
  extras: { carrier: 'demo' },
});
await ComRaid.setAttributes({ plan: 'premium', seats: 3 });`}
				/>

				<H3>Delivery ACKs</H3>
				<P>
					Remote display and durable ACK enqueue usually run inside the native FCM / APNs path.
					JS can also forward explicit ACKs. Auth remains the per-delivery{' '}
					<InlineCode>cr_attribution_token</InlineCode>. See{' '}
					<Link to="/acknowledgements">Acknowledgements</Link>.
				</P>
				<P>
					<InlineCode>
						acknowledgeDelivered(deliveryId: string, attributionToken: string):
						Promise&lt;boolean&gt;
					</InlineCode>{' '}
					— enqueue + flush a delivered ACK. Returns <InlineCode>false</InlineCode> when ids are
					blank.
				</P>
				<P>
					<InlineCode>
						acknowledgeOpened(deliveryId: string, attributionToken: string, actionId?:
						string): Promise&lt;boolean&gt;
					</InlineCode>{' '}
					— enqueue + flush an opened ACK (optional action button id).
				</P>
				<P>
					<InlineCode>flushAcks(): Promise&lt;void&gt;</InlineCode> — flushes any durable ACK
					backlog.
				</P>
				<CodeBlock
					language="ts"
					code={`await ComRaid.acknowledgeDelivered(deliveryId, attributionToken);
await ComRaid.acknowledgeOpened(deliveryId, attributionToken, 'accept');
await ComRaid.flushAcks();`}
				/>

				<H3>Local schedule and timers</H3>
				<P>
					Local notifications only — not server Message / Campaign sends. Prefer ComRaid
					schedule APIs over Expo local notification helpers when using this package.
				</P>
				<P>
					<InlineCode>
						schedule(options: ScheduleOptions): Promise&lt;ScheduleResult&gt;
					</InlineCode>{' '}
					— schedules a local notification at a future trigger time.
				</P>
				<ParamTable
					rows={[
						[
							'options.notification',
							'NotificationContent',
							'yes',
							'id, title, body; optional string-only data',
						],
						['options.triggerAt', 'Date | number', 'yes', 'Future Date or Unix time in milliseconds'],
						["options.precision", "'inexact' | 'exact'", 'no', "Default 'inexact'"],
						[
							'options.fallbackPolicy',
							"'fail' | 'useInexact'",
							'no',
							"Default 'fail' when exact is unavailable",
						],
					]}
				/>
				<P>
					<strong className="font-medium text-foreground">Returns:</strong>{' '}
					<InlineCode>Promise&lt;ScheduleResult&gt;</InlineCode> — <InlineCode>id</InlineCode>,{' '}
					<InlineCode>requestedPrecision</InlineCode>, <InlineCode>appliedPrecision</InlineCode>,{' '}
					<InlineCode>triggerAt</InlineCode>, optional <InlineCode>fallbackReason</InlineCode>
				</P>
				<P>
					<InlineCode>
						startTimer(options: TimerOptions): Promise&lt;ScheduleResult&gt;
					</InlineCode>{' '}
					— schedules a local notification after <InlineCode>durationMs</InlineCode> from now.
				</P>
				<ParamTable
					rows={[
						['options.notification', 'NotificationContent', 'yes', 'Same as schedule'],
						['options.durationMs', 'number', 'yes', 'Positive duration in milliseconds'],
						["options.precision", "'inexact' | 'exact'", 'no', "Default 'inexact'"],
						["options.fallbackPolicy", "'fail' | 'useInexact'", 'no', "Default 'fail'"],
					]}
				/>
				<P>
					<InlineCode>cancel(id: string): Promise&lt;void&gt;</InlineCode> — cancels a pending
					local schedule by notification id.
				</P>
				<P>
					<InlineCode>pendingSchedules(): Promise&lt;PendingSchedule[]&gt;</InlineCode> — lists
					pending local schedules.
				</P>
				<CodeBlock
					language="ts"
					code={`const scheduled = await ComRaid.schedule({
  notification: {
    id: 'reminder-1',
    title: 'Reminder',
    body: 'Time to check in.',
    data: { screen: 'home' },
  },
  triggerAt: Date.now() + 60_000,
  precision: 'inexact',
});

const timer = await ComRaid.startTimer({
  notification: {
    id: 'focus-1',
    title: 'Focus complete',
    body: 'Your timer has finished.',
  },
  durationMs: 25 * 60 * 1000,
});

const pending = await ComRaid.pendingSchedules();
await ComRaid.cancel(scheduled.id);
await ComRaid.cancel(timer.id);`}
				/>
				<P>Exact alarms are platform opt-in (host permissions / policy). Defaults are inexact.</P>
			</section>

			<section className="space-y-3">
				<H2>Errors</H2>
				<P>This package does not export a dedicated ComRaidError type. Failures surface as:</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[28rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Kind</th>
								<th className="px-4 py-2.5 font-medium">When</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							<tr className="border-b border-border">
								<td className="px-4 py-2.5 font-mono text-foreground">Error</td>
								<td className="px-4 py-2.5">
									Native module not linked (e.g. Expo Go / missing rebuild)
								</td>
							</tr>
							<tr className="border-b border-border">
								<td className="px-4 py-2.5 font-mono text-foreground">TypeError</td>
								<td className="px-4 py-2.5">
									Invalid JS arguments (<InlineCode>appId</InlineCode>, empty{' '}
									<InlineCode>externalUserId</InlineCode>, empty attributes, past{' '}
									<InlineCode>triggerAt</InlineCode>, non-positive{' '}
									<InlineCode>durationMs</InlineCode>, non-string{' '}
									<InlineCode>notification.data</InlineCode> values, etc.)
								</td>
							</tr>
							<tr>
								<td className="px-4 py-2.5 font-mono text-foreground">
									Native promise rejection
								</td>
								<td className="px-4 py-2.5">
									Platform / network / native SDK failures forwarded from Android / iOS
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section className="space-y-3">
				<H2>Not in this SDK</H2>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[28rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Surface</th>
								<th className="px-4 py-2.5 font-medium">Reason</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							<tr className="border-b border-border">
								<td className="px-4 py-2.5">
									Message / Campaign send (<InlineCode>/messages</InlineCode>,{' '}
									<InlineCode>/campaigns</InlineCode>)
								</td>
								<td className="px-4 py-2.5">
									Mobile SDKs own Subscriptions and delivery — use the public API or{' '}
									<Link to="/sdks/node">@comraid/node</Link>
								</td>
							</tr>
							<tr className="border-b border-border">
								<td className="px-4 py-2.5">
									<InlineCode>POST …/session</InlineCode> (
									<InlineCode>mobileSubscriptionSession</InlineCode>)
								</td>
								<td className="px-4 py-2.5">
									HTTP-only until a product/SDK wrapper lands — see{' '}
									<Link to="/api-reference#tag/mobile/POST/mobile/subscriptions/{id}/session">
										API Reference
									</Link>
								</td>
							</tr>
							<tr>
								<td className="px-4 py-2.5">iOS-only timer pause / resume / list APIs</td>
								<td className="px-4 py-2.5">
									Not bridged on the TurboModule (
									<InlineCode>schedule</InlineCode> / <InlineCode>startTimer</InlineCode> /{' '}
									<InlineCode>cancel</InlineCode> / <InlineCode>pendingSchedules</InlineCode>{' '}
									only)
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section className="space-y-3">
				<H2>Deep links</H2>
				<P>
					This package does not add a second push stack or Message-send APIs. Rich fields are
					sent via the public API / <InlineCode>@comraid/node</InlineCode> / dashboard. On open,
					read <InlineCode>cr_deep_link</InlineCode> from the native notification payload (FCM
					data / APNs <InlineCode>userInfo</InlineCode>, or Expo{' '}
					<InlineCode>notification.request.content.data</InlineCode>) and route in your app —
					see <Link to="/attribution">Attribution</Link> and the Android / iOS SDK pages.
				</P>
			</section>
		</DocPage>
	);
}
