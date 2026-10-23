import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function ReactNativePage() {
	return (
		<DocPage
			title="React Native SDK"
			description="Integrate ComRaid push with Expo: install @comraid/react-native and expo-notifications, call initialize and login, and keep presentation and app events in Expo."
		>
			<section className="space-y-3">
				<H2>Overview</H2>
				<P>
					Install <InlineCode>expo-notifications</InlineCode> and{' '}
					<InlineCode>@comraid/react-native</InlineCode> separately.
					ComRaid owns <InlineCode>initialize</InlineCode>,{' '}
					<InlineCode>login</InlineCode>, and{' '}
					<InlineCode>logout</InlineCode> (plus silent delivered/opened
					ACKs). Use Expo APIs directly for foreground presentation and
					your own receive/tap handlers.
				</P>
				<Callout>
					<code>ComRaid.login(externalUserId, jwt)</code> upserts a contact and
					binds the current subscription. When the project requires Identity
					verification, pass a short-lived RS256 JWT from your backend. Store the
					subscription credential returned at registration (prefer a secure store
					when available).
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Install</H2>
				<CodeBlock
					language="bash"
					code={`npx expo install expo-notifications
npm install @comraid/react-native
# optional — background ACKs when the app is killed
npx expo install expo-task-manager`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Quick start (Expo)</H2>
				<P>
					Use a publishable <InlineCode>cr_app_...</InlineCode> id from
					Push → Push settings → Platforms. Configure{' '}
					<strong className="font-medium text-foreground">
						Android — FCM
					</strong>{' '}
					and{' '}
					<strong className="font-medium text-foreground">
						iOS — APNs
					</strong>{' '}
					there. Never use Expo Push tokens.
				</P>
				<Ul>
					<li>
						<strong className="font-medium text-foreground">
							Android (Expo)
						</strong>
						: <InlineCode>getDevicePushTokenAsync</InlineCode>{' '}
						returns an FCM registration token; the SDK registers{' '}
						<InlineCode>provider: &quot;fcm&quot;</InlineCode>.
					</li>
					<li>
						<strong className="font-medium text-foreground">
							iOS (Expo)
						</strong>
						: returns a native APNs device token; the SDK registers{' '}
						<InlineCode>provider: &quot;apns&quot;</InlineCode> with{' '}
						<InlineCode>apns_environment</InlineCode> (
						sandbox in <InlineCode>__DEV__</InlineCode>, production
						otherwise — override via{' '}
						<InlineCode>initialize(..., {'{ apnsEnvironment }'})</InlineCode>
						).
					</li>
					<li>
						<strong className="font-medium text-foreground">
							iOS (Firebase)
						</strong>
						: register a Firebase registration token with{' '}
						<InlineCode>provider: &quot;fcm&quot;</InlineCode> and{' '}
						<InlineCode>platform: &quot;ios&quot;</InlineCode>.
					</li>
				</Ul>
				<CodeBlock
					language="ts"
					code={`import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ComRaid,
  configureComRaidBackgroundAcks,
  registerComRaidBackgroundTask,
} from '@comraid/react-native/expo';

// Early in the app entry (before React mounts) — durable ACKs without initialize
configureComRaidBackgroundAcks({ storage: AsyncStorage });
await registerComRaidBackgroundTask();

await ComRaid.initialize('cr_app_...', {
  storage: AsyncStorage,
  // Optional: apnsEnvironment: 'sandbox' | 'production'
});

// You own presentation + app events:
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

Notifications.addNotificationResponseReceivedListener((response) => {
  // Read cr_deep_link from notification data and navigate in-app
  const data = response.notification.request.content.data;
  const deepLink = typeof data?.cr_deep_link === 'string' ? data.cr_deep_link : undefined;
});

await ComRaid.login(user.id, jwt); // jwt required when Identity verification is on
await ComRaid.logout();`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Rich fields / deep links</H2>
				<P>
					Send rich push Content (<InlineCode>deep_link</InlineCode>,{' '}
					<InlineCode>sound</InlineCode>, <InlineCode>subtitle</InlineCode>,{' '}
					<InlineCode>badge</InlineCode>, <InlineCode>thread_id</InlineCode>) via the public
					API, <InlineCode>@comraid/node</InlineCode>, or the dashboard composer. On open, read{' '}
					<InlineCode>cr_deep_link</InlineCode> from the native notification payload (FCM data /
					APNs <InlineCode>userInfo</InlineCode>, or Expo notification{' '}
					<InlineCode>data</InlineCode>) and route in your app. This package does not add
					Message-send APIs or automatic URL opening — see platform SDK docs for receive-side
					details.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Manual client</H2>
				<P>
					Low-level helpers are also in{' '}
					<InlineCode>docs/examples/comraid.ts</InlineCode> if you are
					not using the Expo entrypoint.
				</P>
				<CodeBlock
					language="ts"
					code={`import { ComRaidClient } from '@comraid/react-native';

const comraid = ComRaidClient.initialize('cr_app_...');
await comraid.registerPushToken({
  token: fcmToken,
  platform: 'android',
  appVersion: '1.2.3',
});
await comraid.login(user.id, jwt); // jwt required when Identity verification is on
await comraid.logout();`}
				/>
			</section>

			<section className="space-y-3">
				<H2>App HTTP endpoints</H2>
				<P>
					The React Native package calls these routes. Path prefix{' '}
					<InlineCode>/mobile/*</InlineCode> is the API surface name;
					auth is the publishable app id header.
				</P>
				<CodeBlock
					language="http"
					code={`X-ComRaid-App-Id: cr_app_...

GET  ${API_BASE}/mobile/notification-categories?platform=android
POST ${API_BASE}/mobile/subscriptions
POST ${API_BASE}/mobile/subscriptions/{id}/login
POST ${API_BASE}/mobile/subscriptions/{id}/logout`}
				/>
				<Ul>
					<li>
						Category sync supports <InlineCode>ETag</InlineCode> /{' '}
						<InlineCode>If-None-Match</InlineCode> (
						<InlineCode>304</InlineCode>).
					</li>
					<li>
						Anonymous registrations keep{' '}
						<InlineCode>contact_id</InlineCode> null until login.
						Anonymous devices never receive user-targeted
						notifications.
					</li>
					<li>
						Login body is{' '}
						<InlineCode>
							{'{ "external_user_id": "user_123", "subscription_credential": "…", "jwt": "…" }'}
						</InlineCode>
						. Project comes from the app id header. Omit{' '}
						<InlineCode>jwt</InlineCode> only when the project allows optional
						Identity verification.
					</li>
					<li>
						Logout clears <InlineCode>contact_id</InlineCode> on the
						current subscription only.
					</li>
					<li>
						In the dashboard, open Contacts → Devices to inspect anonymous and
						identified subscriptions (tokens are never shown). After login or
						logout, the same device row reflects association changes.
					</li>
					<li>
						These endpoints are rate-limited per project and client IP.
						See <Link to="/rate-limits">Rate Limits</Link> for defaults,{' '}
						<InlineCode>429</InlineCode> responses, and env overrides.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Android channels</H2>
				<P>
					On Android, <InlineCode>ComRaid.initialize</InlineCode> creates
					notification channels <strong className="font-medium text-foreground">before</strong>{' '}
					permission and token acquisition (required on Android 13+). When
					category sync is enabled it fetches project categories; if sync fails,
					returns nothing usable, or is disabled, a local{' '}
					<InlineCode>general</InlineCode> channel is still created. Channel
					creation failures abort initialization rather than continuing in the
					broken order.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Token rotation</H2>
				<P>
					When a stored subscription credential exists, push-token refreshes call{' '}
					<InlineCode>POST /mobile/subscriptions/{'{id}'}/token</InlineCode> so the
					same subscription id, contact binding, and verification state are
					preserved across different provider tokens. Cold start without stored
					credentials still uses <InlineCode>POST /mobile/subscriptions</InlineCode>.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Delivery acknowledgements</H2>
				<P>
					Configure{' '}
					<InlineCode>configureComRaidBackgroundAcks</InlineCode> early and
					register the background task so cold-start / killed-app events can be
					queued without waiting for <InlineCode>ComRaid.initialize</InlineCode>.
					Durable storage requires getAllKeys (supported by standard AsyncStorage). Events are stored individually to preserve concurrent writes; Retry-After deadlines persist across restarts. Foreground silent listeners use the same durable queue when storage is
					available (bounded retries for network / 429 / 5xx; terminal 4xx are
					dropped). Auth remains the per-delivery{' '}
					<InlineCode>cr_attribution_token</InlineCode>. See{' '}
					<Link to="/acknowledgements">Acknowledgements</Link>.
				</P>
				<CodeBlock
					language="ts"
					code={`// Automatic with Expo initialize — keep using Expo for your own handlers:
Notifications.addNotificationReceivedListener((n) => { /* optional UX */ });
Notifications.addNotificationResponseReceivedListener((r) => { /* navigate */ });`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Action buttons</H2>
				<P>
					Create notifications with up to three{' '}
					<InlineCode>content.push.actions</InlineCode> (
					<InlineCode>{'{ id, text }'}</InlineCode>). When actions are
					present, ComRaid sends a{' '}
					<strong className="font-medium text-foreground">
						data-oriented
					</strong>{' '}
					Android payload (no system-tray notification block) plus an
					APNs alert with category{' '}
					<InlineCode>comraid.actions</InlineCode>.
				</P>
				<Ul>
					<li>
						<strong className="font-medium text-foreground">
							Android
						</strong>
						: without local display of{' '}
						<InlineCode>cr_title</InlineCode>,{' '}
						<InlineCode>cr_body</InlineCode>, and{' '}
						<InlineCode>cr_actions</InlineCode>, users may see{' '}
						<strong className="font-medium text-foreground">
							no tray notification
						</strong>{' '}
						— not a visible push with buttons missing. Apps that omit
						handlers are effectively silent for action sends.
					</li>
					<li>
						<strong className="font-medium text-foreground">
							iOS
						</strong>
						: the APNs alert can still appear. Buttons require the{' '}
						<InlineCode>comraid.actions</InlineCode> category.
						Dynamic per-send labels need the app to update that
						category while it is running; do not assume new labels
						when the app is not running.
					</li>
					<li>
						Parse actions with{' '}
						<InlineCode>extractPushActions(data)</InlineCode> and
						display fields with{' '}
						<InlineCode>extractPushDisplay(data)</InlineCode> from{' '}
						<InlineCode>@comraid/react-native</InlineCode>.
					</li>
					<li>
						Body/action taps are ACKed automatically after{' '}
						<InlineCode>ComRaid.initialize</InlineCode>; use Expo
						response listeners for your own navigation. See{' '}
						<Link to="/acknowledgements">Acknowledgements</Link> for
						background / terminated limits.
					</li>
					<li>
						Dashboard notification detail shows per-button click
						counts from opened acks with{' '}
						<InlineCode>action_id</InlineCode>.
					</li>
				</Ul>
				<P>
					Illustrative Expo pattern (foreground / when your receive
					listener runs). Preserve the full data payload so attribution
					keys stay intact. Background and terminated behavior need
					device validation — treat this as a starting template, not a
					guarantee.
				</P>
				<CodeBlock
					language="ts"
					code={`import * as Notifications from 'expo-notifications';
import {
  extractPushActions,
  extractPushDisplay,
  COMRAID_IOS_ACTIONS_CATEGORY,
} from '@comraid/react-native';

// After ComRaid.initialize — ACKs are automatic on the Expo path.
// This listener owns local display for action-bearing Android data messages.
Notifications.addNotificationReceivedListener(async (notification) => {
  const data = notification.request.content.data as Record<string, unknown>;
  const actions = extractPushActions(data);
  if (actions.length === 0) return;

  const { title, body } = extractPushDisplay(data);
  await Notifications.setNotificationCategoryAsync(
    COMRAID_IOS_ACTIONS_CATEGORY,
    actions.map((a) => ({
      identifier: a.id,
      buttonTitle: a.text,
      options: { opensAppToForeground: true },
    }))
  );
  await Notifications.scheduleNotificationAsync({
    content: {
      title: title || undefined,
      body: body || undefined,
      data, // keep cr_* attribution keys
      categoryIdentifier: COMRAID_IOS_ACTIONS_CATEGORY,
    },
    trigger: null,
  });
});

Notifications.addNotificationResponseReceivedListener((response) => {
  // navigate using response.actionIdentifier / response.notification.request.content.data
});`}
				/>
				<P>
					See <Link to="/notifications">Notifications</Link> for the
					create payload and{' '}
					<Link to="/acknowledgements">Acknowledgements</Link> for the
					opened + <InlineCode>action_id</InlineCode> API.
				</P>
			</section>
		</DocPage>
	);
}
