import {Link} from 'react-router-dom';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function DashboardOverviewPage() {
	return (
		<DocPage
			title="Dashboard overview"
			description="The ComRaid dashboard is the operator console for FCM setup, API keys, mobile SDK settings, segments, and push inspection."
		>
			<section className="space-y-3">
				<H2>Who uses it</H2>
				<P>
					Humans in your organization use the dashboard. Product servers should call the{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/authentication"
					>
						Bearer product API
					</Link>{' '}
					to upsert contacts, register endpoints, send notifications, and cancel work.
				</P>
				<Callout>
					You can also create contacts and test push devices in the dashboard under{' '}
					<strong className="font-medium text-foreground">Contacts</strong>. Prefer the
					API for production upserts from your product.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Navigation</H2>
				<Ul>
					<li>
						<strong className="font-medium text-foreground">Overview</strong> — project
						totals, FCM status, recent notifications.
					</li>
					<li>
						<strong className="font-medium text-foreground">Push</strong> — notification
						list, compose, Push settings (FCM, categories, identity keys, attribution),
						delivery detail and cancel.
					</li>
					<li>
						<strong className="font-medium text-foreground">Contacts</strong> — add and
						inspect contacts, manage test push endpoints, view attributes and send
						history.
					</li>
					<li>
						<strong className="font-medium text-foreground">Segments</strong> — saved
						audiences for compose and API targeting.
					</li>
					<li>
						<strong className="font-medium text-foreground">API Keys</strong> — create and
						revoke project secret keys.
					</li>
					<li>
						<strong className="font-medium text-foreground">Settings</strong> —
						organization and project metadata (not mobile SDK settings).
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Roles</H2>
				<Ul>
					<li>
						<InlineCode>admin</InlineCode> — org settings, projects, members, API keys,
						FCM credentials, mobile app id, categories.
					</li>
					<li>
						<InlineCode>operator</InlineCode> — send and inspect notifications, manage
						segments, view contacts and keys (no secret create/revoke where gated).
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
