import {Link} from 'react-router-dom';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function DashboardKeysPage() {
	return (
		<DocPage
			title="Keys and mobile settings"
			description="Manage project API keys, and open Push settings for the mobile app id, categories, identity keys, and attribution."
		>
			<section className="space-y-3">
				<H2>API keys</H2>
				<P>
					On the API Keys page, admins create and revoke secret keys (
					<InlineCode>cr_sk_…</InlineCode>). The full secret is shown once — store it in
					your server secrets manager, never in the browser bundle.
				</P>
				<P>
					See{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/authentication"
					>
						Authentication
					</Link>
					.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Where mobile settings live</H2>
				<P>
					Mobile app id, identity verification keys, notification categories, and
					attribution keys are under{' '}
					<strong className="font-medium text-foreground">
						Push → Push settings
					</strong>{' '}
					(Platforms, Identity verification, Categories, Notification attribution tabs).
					Project <strong className="font-medium text-foreground">Settings</strong> is
					for organization and project metadata only.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Mobile app id</H2>
				<P>
					Each project has a publishable <InlineCode>cr_app_…</InlineCode> id used as{' '}
					<InlineCode>X-ComRaid-App-Id</InlineCode> for <InlineCode>/mobile/*</InlineCode>{' '}
					(subscriptions, categories, login/logout). Copy it from Push settings →
					Platforms. Admins can rotate it there with an explicit confirmation.
				</P>
				<P>
					Rotation replaces the id immediately — there is no grace period. Deployed apps
					must ship the new value before they can call <InlineCode>/mobile/*</InlineCode>{' '}
					again. Rotating the app id does not revoke secret API keys or change device
					push subscriptions.
				</P>
				<Callout>
					The React Native SDK and app HTTP endpoints are documented on the{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/sdks/react-native"
					>
						React Native SDK
					</Link>{' '}
					page.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Notification categories</H2>
				<P>
					Under Push settings → Categories, admins define Android notification channels
					synced to the mobile client. New projects start with an active default{' '}
					<InlineCode>general</InlineCode> category.
				</P>
				<Ul>
					<li>
						<strong className="font-medium text-foreground">Name</strong> — shown in
						Android channel settings. The API <InlineCode>category</InlineCode> slug is
						derived from the name automatically.
					</li>
					<li>
						<strong className="font-medium text-foreground">Description</strong> —
						optional; shown in Android channel settings.
					</li>
					<li>
						<strong className="font-medium text-foreground">Importance</strong> —{' '}
						<InlineCode>none</InlineCode>, <InlineCode>min</InlineCode>,{' '}
						<InlineCode>low</InlineCode>, <InlineCode>default</InlineCode>,{' '}
						<InlineCode>high</InlineCode>, or <InlineCode>max</InlineCode>.
					</li>
					<li>
						<strong className="font-medium text-foreground">Sound</strong> — optional
						Android sound resource name packaged in the app. ComRaid stores the name
						only; it does not host or upload audio files. Leave empty for the platform
						default.
					</li>
					<li>
						<strong className="font-medium text-foreground">Lights</strong> — whether
						the channel requests LED lights when the device supports them.
					</li>
					<li>
						<strong className="font-medium text-foreground">Vibration</strong> —{' '}
						<InlineCode>true</InlineCode> (platform default),{' '}
						<InlineCode>false</InlineCode> (off), or a custom pattern as an array of
						millisecond durations. Editing a name or other fields preserves the stored
						vibration value unless you change it.
					</li>
					<li>
						<strong className="font-medium text-foreground">Default</strong> — at most
						one active default. Omitting <InlineCode>category</InlineCode> on a send
						uses this slug.
					</li>
					<li>
						<strong className="font-medium text-foreground">Active</strong> — inactive
						categories are rejected at send time. Existing Android channel ids stay
						immutable after create (Android locks channel behavior by id). Changing
						sound, lights, or vibration in the dashboard updates the project
						configuration for new channel creation; devices that already created that
						channel id may keep prior settings or user overrides until a new channel
						id is used.
					</li>
				</Ul>
				<P>
					Sends must use an active slug (see{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/notifications"
					>
						Notifications
					</Link>
					). Contact preference opt-outs for a category still skip delivery at send time.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Identity verification keys</H2>
				<P>
					Push settings → Identity verification lets admins upload RSA public keys
					(kid + PEM), revoke them, and toggle whether mobile login requires a signed
					JWT. Audience is <InlineCode>comraid:identity</InlineCode>; issuer is{' '}
					<InlineCode>comraid:{'{project_id}'}</InlineCode>. Mint tokens with{' '}
					<InlineCode>@comraid/node</InlineCode>{' '}
					<InlineCode>identity.createToken</InlineCode> (see{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/authentication"
					>
						Authentication
					</Link>
					). Verification stays optional — leave the required toggle off when you do
					not need signed binds.
				</P>
				<Callout>
					When verification is required, unverified device associations are excluded
					from user-targeted push. Optional mode still allows{' '}
					<InlineCode>external_user_id</InlineCode>-only login (no JWT) but marks those
					binds unverified — turn required on only after keys are ready.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Notification attribution</H2>
				<P>
					Push settings → Notification attribution lists the <InlineCode>cr_*</InlineCode>{' '}
					payload keys ComRaid injects for delivery ACKs and product-owned conversion
					reporting. These identify a send touchpoint — not{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/attributes"
					>
						contact attributes
					</Link>{' '}
					used for audience targeting. Details:{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/attribution"
					>
						Notification attribution
					</Link>
					.
				</P>
			</section>
		</DocPage>
	);
}
