import {Link} from 'react-router-dom';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function DashboardAudiencePage() {
	return (
		<DocPage
			title="Contacts and segments"
			description="Create and inspect contacts and push devices in the dashboard; define reusable segment audiences for compose and the API."
		>
			<section className="space-y-3">
				<H2>Contacts</H2>
				<Ul>
					<li>
						List and search contacts with server-side filters for project
						contacts, test contacts, or all, and for active-device presence.
						Results are paginated (50 per page); totals reflect the filtered set.
					</li>
					<li>
						<strong className="font-medium text-foreground">
							Add contact
						</strong>{' '}
						creates a contact with an external ID (optional name). Mark{' '}
						<strong className="font-medium text-foreground">
							Test contact
						</strong>{' '}
						when the device is for test sends — that requires at least one
						channel endpoint (Push / FCM today).
					</li>
					<li>
						Open contact detail for endpoints, attributes, notification
						preferences, and paginated notification history. From detail you can
						add a push endpoint, edit or remove a test push device, and send a
						test notification to a test FCM endpoint.
					</li>
					<li>
						Preferences are read-only in the dashboard. Missing rows mean the
						contact remains eligible for that category; an explicit disabled row
						skips push at send time (
						<InlineCode>preference_disabled</InlineCode>). Editing
						preferences is product-owned via the{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/endpoints"
						>
							Endpoints
						</Link>{' '}
						API.
					</li>
					<li>
						Saving an FCM token only stores it (empty, whitespace, and values over
						4,096 characters are rejected). It does not verify the token with
						Firebase — add the Endpoint to{' '}
						<strong className="font-medium text-foreground">Test devices</strong>{' '}
						(Endpoints kebab → Add to Test devices), then use{' '}
						<strong className="font-medium text-foreground">Send test</strong> in
						the composer. FCM accepting the send is not the same as device receipt.
						See{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/fcm-setup"
						>
							FCM setup
						</Link>
						.
					</li>
					<li>
						<strong className="font-medium text-foreground">
							Import CSV
						</strong>{' '}
						uploads a OneSignal player export (dry-run + error report;
						idempotent re-runs). See{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/migration/onesignal"
						>
							Migrate from OneSignal
						</Link>
						. Export is not available in v1.
					</li>
				</Ul>
				<Callout>
					Production contact lifecycle still belongs on your product server via{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/contacts"
					>
						Contacts
					</Link>{' '}
					and{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/endpoints"
					>
						Endpoints
					</Link>
					. Use dashboard create and test contacts for operator setup and
					device verification — especially before WhatsApp and other channels
					land on the same contact form.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Test devices</H2>
				<P>
					Each Project has a shared{' '}
					<strong className="font-medium text-foreground">Test devices</strong>{' '}
					list of push Endpoints used for composer Send test. Add an Endpoint from
					the Endpoints kebab (Add to Test devices), optionally label it, and
					remove it when it is no longer needed. Being a Test device does not
					change targeting, eligibility, or metrics. Inactive Test devices stay
					on the list greyed out and cannot be selected for Send test.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Devices</H2>
				<P>
					Under Contacts, switch to{' '}
					<strong className="font-medium text-foreground">Devices</strong> to
					inspect push subscriptions for the project — including anonymous
					registrations that have no contact yet (register-before-login).
				</P>
				<Ul>
					<li>
						List and filter by search, anonymous vs identified, active state,
						platform, and provider (FCM / APNs). Results are paginated (50 per
						page).
					</li>
					<li>
						Detail shows subscription id, identity state, linked contact when
						present, provider/platform, active state, last seen, and safe
						device/app metadata. Push tokens and other credentials are never
						shown.
					</li>
					<li>
						Identified devices link to contact detail. Logout unbinds the
						contact on that subscription only (it returns to anonymous); it does
						not delete the device row.
					</li>
					<li>
						A successful registration stores a token; it does not prove the
						provider accepted delivery. Use test sends for that.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Segments</H2>
				<P>
					Create, edit, archive, and restore custom segments. The dashboard rule
					builder supports contact attributes (any product-supplied key such as{' '}
					<InlineCode>plan</InlineCode> — keys come from project attribute definitions after
					your API has sent them, not from built-in defaults), locale (e.g.{' '}
					<InlineCode>en-IN</InlineCode>
					), timezone (e.g. <InlineCode>Asia/Kolkata</InlineCode>), endpoint
					platform / active state, and push category preferences. Built-in system
					audiences such as <strong>All eligible contacts</strong> (
					<InlineCode>seg_sys_subscribed</InlineCode>) appear in Segments and on
					compose — they are not empty-rule segments.
				</P>
				<Ul>
					<li>
						“Match: All rules” means every rule must match a contact. It is not the
						same as All eligible contacts.
					</li>
					<li>
						Archive, restore, and rule-field details:{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/segments"
						>
							Segments
						</Link>
						.
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
