import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, H3, InlineCode, P, Ul} from '@/components/DocPage';

export function MigrationRnfirebasePage() {
	return (
		<DocPage
			title="Migrate from RNFirebase / Notifee"
			description="Replace @react-native-firebase/messaging and Notifee with @comraid/react-native. Migrate-only — do not run two FirebaseMessagingServices."
		>
			<section className="space-y-3">
				<H2>Migrate only — do not coexist</H2>
				<P>
					ComRaid registers its own FCM messaging service (
					<InlineCode>com.comraid.android.internal.ComraidMessagingService</InlineCode>
					). Running that alongside{' '}
					<InlineCode>@react-native-firebase/messaging</InlineCode> (or another{' '}
					<InlineCode>FirebaseMessagingService</InlineCode>) is unsupported — only one
					service receives messages. Remove RNFirebase messaging and Notifee; keep Firebase
					as a host dependency for FCM when the Android / Expo plugin needs it.
				</P>
				<Ul>
					<li>
						Uninstall <InlineCode>@react-native-firebase/messaging</InlineCode> and{' '}
						<InlineCode>@notifee/react-native</InlineCode> (and related dual-service wiring).
					</li>
					<li>
						Install <InlineCode>@comraid/react-native</InlineCode> and use its Expo config
						plugin or native SDK setup — see{' '}
						<Link to="/sdks/react-native">React Native SDK</Link>.
					</li>
					<li>
						Do not add forwarding from RNFirebase or expo-notifications into ComRaid.
					</li>
				</Ul>
				<Callout>
					Audience CSV import from OneSignal is a separate path —{' '}
					<Link to="/migration/onesignal">Migrate from OneSignal</Link>.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>API mapping</H2>
				<P>
					ComRaid JS event names match RNFirebase messaging so call sites can move
					mechanically. Tray promotion replaces Notifee display.
				</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[36rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">RNFirebase / Notifee</th>
								<th className="px-4 py-2.5 font-medium">ComRaid</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							{[
								[
									'messaging().onMessage',
									'ComRaid.onMessage',
								],
								[
									'messaging().setBackgroundMessageHandler',
									'ComRaid.setBackgroundMessageHandler (register from the app entry file before other setup)',
								],
								[
									'messaging().onNotificationOpenedApp',
									'ComRaid.onNotificationOpenedApp',
								],
								[
									'messaging().getInitialNotification',
									'ComRaid.getInitialNotification',
								],
								[
									'messaging().getToken',
									'ComRaid.getToken (Provider FCM/APNs token — not an Endpoint id)',
								],
								[
									'messaging().onTokenRefresh',
									'ComRaid.onTokenRefresh',
								],
								[
									'notifee.displayNotification / createChannel',
									'ComRaid.presentNotification (optional tray from a received message; channel defaults via initialize / Expo plugin)',
								],
								[
									'notifee foreground/background press events',
									'ComRaid.onNotificationOpenedApp / getInitialNotification (action taps include actionId; presentNotification auto-ACKs opened)',
								],
								[
									'FirebaseMessagingService subclass / dual service',
									'Remove — Expo plugin registers ComraidMessagingService; set android.includeMessagingService: false only if you subclass that ComRaid service',
								],
							].map(([from, to]) => (
								<tr key={from} className="border-b border-border last:border-0">
									<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
										{from}
									</td>
									<td className="px-4 py-2.5">{to}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<P>
					Event payloads include <InlineCode>messageId</InlineCode>,{' '}
					<InlineCode>deliveryId</InlineCode>, <InlineCode>title</InlineCode>,{' '}
					<InlineCode>body</InlineCode>, <InlineCode>data</InlineCode> (sender keys only),{' '}
					<InlineCode>deepLink</InlineCode>, and <InlineCode>actions</InlineCode> when present.
					See the <Link to="/sdks/react-native">React Native</Link> method reference.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Data-only Notifications</H2>
				<P>
					A <strong className="font-medium text-foreground">Data-only Notification</strong>{' '}
					sets <InlineCode>content.push.data_only: true</InlineCode>. The Provider does not
					draw system tray UI; optional title, body, and actions are app hints. Message{' '}
					<InlineCode>data</InlineCode> must be a non-empty object. Send via the API or{' '}
					<Link to="/sdks/node">@comraid/node</Link> — there is no dashboard data_only toggle.
					Full Content rules: <Link to="/notifications">Notifications</Link>.
				</P>
				<H3>Reliability caveats</H3>
				<Ul>
					<li>
						<strong className="font-medium text-foreground">Android force-stop</strong> —
						if the user force-stops the app, data-only (and other) pushes may not wake it
						until the user opens the app again. Do not treat delivery as guaranteed.
					</li>
					<li>
						<strong className="font-medium text-foreground">iOS best-effort</strong> —
						data-only uses background / <InlineCode>content-available</InlineCode> delivery.
						iOS may delay or skip waking the app. When the OS runs your code, ComRaid bridges
						into the same JS handlers as Android.
					</li>
					<li>
						<strong className="font-medium text-foreground">Delivered ≠ opened</strong> —
						receive ACK records delivered; opened is not implied. Tray taps from{' '}
						<InlineCode>presentNotification</InlineCode> auto-ACK opened; in-app UI must call{' '}
						<InlineCode>acknowledgeOpened</InlineCode> explicitly if you want CTR.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Rematch example: tray vs modal</H2>
				<P>
					Game-invite / rematch flows often send ACCEPT / REJECT on a Data-only Notification.
					The app chooses presentation: promote to the shade with{' '}
					<InlineCode>presentNotification</InlineCode>, or show an in-app modal.
				</P>
				<H3>Send (API / Node)</H3>
				<CodeBlock
					language="js"
					code={`import { ComRaid } from "@comraid/node";

const comraid = new ComRaid({ apiKey: process.env.COMRAID_API_KEY });

await comraid.push.send({
  to: { external_user_ids: ["player_42"] },
  data: { type: "rematch", match_id: "m_100" },
  content: {
    data_only: true,
    title: "Rematch?",
    body: "Player_7 wants to play again.",
    actions: [
      { id: "accept", text: "Accept" },
      { id: "reject", text: "Reject" },
    ],
  },
  idempotencyKey: comraid.createIdempotencyKey(),
});`}
				/>
				<H3>Promote to tray</H3>
				<P>
					Call <InlineCode>presentNotification</InlineCode> from a receive handler when you
					want a shade item. Body and action taps fire open callbacks and auto{' '}
					<InlineCode>acknowledgeOpened</InlineCode> (with <InlineCode>actionId</InlineCode>{' '}
					for buttons).
				</P>
				<CodeBlock
					language="ts"
					code={`import { ComRaid } from '@comraid/react-native';

// App entry — before other setup
ComRaid.setBackgroundMessageHandler(async (message) => {
  if (message.data?.type === 'rematch') {
    await ComRaid.presentNotification(message);
  }
});

ComRaid.onMessage(async (message) => {
  if (message.data?.type === 'rematch') {
    await ComRaid.presentNotification(message);
  }
});

ComRaid.onNotificationOpenedApp((message) => {
  if (message.actionId === 'accept') {
    // route into rematch
  }
});`}
				/>
				<H3>In-app modal (explicit ACK)</H3>
				<P>
					If you draw your own UI, do not call <InlineCode>presentNotification</InlineCode>.
					Call <InlineCode>acknowledgeOpened</InlineCode> yourself when the user acts (or skip
					opens if you do not want CTR for that path).
				</P>
				<CodeBlock
					language="ts"
					code={`ComRaid.onMessage((message) => {
  if (message.data?.type !== 'rematch') return;
  showRematchModal({
    title: message.title,
    body: message.body,
    onAccept: async () => {
      if (message.deliveryId && message.attributionToken) {
        await ComRaid.acknowledgeOpened(
          message.deliveryId,
          message.attributionToken,
          'accept',
        );
      }
      // start rematch
    },
    onReject: async () => {
      if (message.deliveryId && message.attributionToken) {
        await ComRaid.acknowledgeOpened(
          message.deliveryId,
          message.attributionToken,
          'reject',
        );
      }
    },
  });
});`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Next</H2>
				<Ul>
					<li>
						<Link to="/sdks/react-native">React Native SDK</Link> — receive APIs,{' '}
						<InlineCode>presentNotification</InlineCode>, Expo plugin
					</li>
					<li>
						<Link to="/notifications">Notifications</Link> —{' '}
						<InlineCode>data_only</InlineCode> Content rules
					</li>
					<li>
						<Link to="/acknowledgements">Acknowledgements</Link> — delivered / opened
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
