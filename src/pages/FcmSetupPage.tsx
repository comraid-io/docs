import {Link} from 'react-router-dom';
import {Callout, DocPage, H2, InlineCode, P} from '@/components/DocPage';

export function FcmSetupPage() {
	return (
		<DocPage
			title="Push provider setup"
			description="Configure Firebase Cloud Messaging for Android (and optional Firebase iOS) and direct APNs credentials for Expo / native iOS tokens."
		>
			<section className="space-y-3">
				<H2>FCM (Android and Firebase iOS)</H2>
				<P>
					ComRaid delivers Android push through Firebase Cloud Messaging. iOS can
					also use FCM when the app obtains a Firebase Messaging registration token.
					Configure your Firebase service account in the dashboard before sending.
				</P>
				<ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
					<li>
						In Firebase, create or open a project and enable Cloud Messaging for your
						Android and iOS apps.
					</li>
					<li>
						Create a Firebase service account and download its JSON key.
					</li>
					<li>
						In the ComRaid dashboard, open{' '}
						<strong className="font-medium text-foreground">
							Push → Push settings
						</strong>{' '}
						and enter:
						<ul className="mt-2 list-disc space-y-1 pl-5">
							<li>
								Firebase project ID
							</li>
							<li>
								Client email
							</li>
							<li>
								Private key
							</li>
						</ul>
					</li>
					<li>
						Save the provider, then use{' '}
						<strong className="font-medium text-foreground">
							Test credentials
						</strong>{' '}
						to confirm ComRaid can authenticate with Google using the{' '}
						<strong className="font-medium text-foreground">saved</strong>{' '}
						service account (unsaved form edits are not tested). This is an
						auth-only check — it does not send a push to a device.
					</li>
					<li>
						To send a real test push, create a{' '}
						<strong className="font-medium text-foreground">test contact</strong>{' '}
						under{' '}
						<strong className="font-medium text-foreground">Contacts</strong>{' '}
						with an FCM token, open the contact, and use{' '}
						<strong className="font-medium text-foreground">
							Send test notification
						</strong>{' '}
						on the test push endpoint. Saving a token only stores it — it does not
						prove Firebase validity (ComRaid only rejects empty tokens, whitespace,
						or values over 4,096 characters). If the test fails, read the returned
						message: it usually points at the device token, credentials, or a bad
						payload — not the raw token value. FCM accepting the send is not the same
						as the device receiving the notification. Permanently invalid tokens
						deactivate that test endpoint. See{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/dashboard/audience"
						>
							Contacts and segments
						</Link>
						.
					</li>
					<li>
						From your product, register each device’s FCM token with{' '}
						<InlineCode>POST /contacts/{'{external_user_id}'}/endpoints</InlineCode> (see{' '}
						<Link className="font-medium text-foreground underline-offset-4 hover:underline" to="/endpoints">
							Endpoints
						</Link>
						).
					</li>
				</ol>
				<Callout>
					The private key is never returned by the API after save.
					Rotate credentials in Firebase and update FCM setup whenever you need a new key.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>APNs (Expo and native iOS)</H2>
				<P>
					Expo iOS (and native apps that obtain an APNs device token) register with{' '}
					<InlineCode>provider: &quot;apns&quot;</InlineCode>. Configure an APNs
					provider key under{' '}
					<strong className="font-medium text-foreground">
						Push → Push settings → iOS — APNs
					</strong>
					: Key ID, Team ID, Bundle ID (topic), and the <InlineCode>.p8</InlineCode>{' '}
					private key. Set each endpoint&apos;s{' '}
					<InlineCode>apns_environment</InlineCode> to{' '}
					<InlineCode>sandbox</InlineCode> or <InlineCode>production</InlineCode>{' '}
					(the React Native SDK defaults sandbox in <InlineCode>__DEV__</InlineCode>).
					Never send Expo Push tokens to ComRaid.
				</P>
				<Callout>
					Use <InlineCode>provider: &quot;fcm&quot;</InlineCode> with{' '}
					<InlineCode>platform: &quot;ios&quot;</InlineCode> only when the device
					token is a Firebase Messaging registration token — not an APNs device token.
				</Callout>
			</section>
		</DocPage>
	);
}
