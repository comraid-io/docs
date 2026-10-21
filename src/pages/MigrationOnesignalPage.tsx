import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function MigrationOnesignalPage() {
	return (
		<DocPage
			title="Migrate from OneSignal"
			description="Import OneSignal player exports into ComRaid via the dashboard CSV upload."
		>
			<section className="space-y-3">
				<H2>Dashboard CSV import</H2>
				<P>
					V1 migration uses a dashboard CSV upload under{' '}
					<strong className="font-medium text-foreground">
						Contacts → Import CSV
					</strong>
					. There is no CLI importer.
				</P>
				<Ul>
					<li>
						Upload a OneSignal player export (or a minimal CSV with the columns
						below).
					</li>
					<li>
						Run with <strong className="font-medium text-foreground">Dry run</strong>{' '}
						first to get a row-level error report without writing data.
					</li>
					<li>
						Apply the same file again to write Contacts and Endpoints. Re-runs are
						idempotent by active push token (
						<InlineCode>(provider, provider_identifier)</InlineCode>).
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>CSV columns</H2>
				<Ul>
					<li>
						<strong className="font-medium text-foreground">Required:</strong> push
						token as <InlineCode>token</InlineCode>,{' '}
						<InlineCode>push_token</InlineCode>, or OneSignal{' '}
						<InlineCode>identifier</InlineCode>; platform as{' '}
						<InlineCode>platform</InlineCode> (<InlineCode>android</InlineCode> /{' '}
						<InlineCode>ios</InlineCode>) or OneSignal{' '}
						<InlineCode>device_type</InlineCode> (<InlineCode>0</InlineCode>=iOS,{' '}
						<InlineCode>1</InlineCode>=Android).
					</li>
					<li>
						<strong className="font-medium text-foreground">Optional:</strong>{' '}
						<InlineCode>external_user_id</InlineCode>. Rows without it create
						anonymous Contacts targetable by Endpoint id.
					</li>
					<li>
						<strong className="font-medium text-foreground">Optional tags:</strong> a{' '}
						<InlineCode>tags</InlineCode> JSON object column, and any other
						non-reserved columns, map to typed contact Attributes.
					</li>
					<li>
						iOS/APNs rows may set <InlineCode>apns_environment</InlineCode>, or use
						the dashboard default (sandbox / production).
					</li>
				</Ul>
				<CodeBlock
					language="csv"
					code={`identifier,device_type,external_user_id,tags
ios-device-token,0,user_42,"{""plan"":""pro""}"
android-device-token,1,user_99,"{""plan"":""free""}"
anon-token,1,,`}
				/>
			</section>

			<section className="space-y-3">
				<H2>After import</H2>
				<P>
					Imported Endpoints appear under Contacts / Endpoints and can be targeted
					in Message sends by <InlineCode>external_user_id</InlineCode> or Endpoint
					id (anonymous devices). See{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/dashboard/audience"
					>
						Contacts and segments
					</Link>{' '}
					and the{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/notifications"
					>
						Notifications
					</Link>{' '}
					API.
				</P>
				<Callout>
					Configure FCM and APNs credentials before sending to imported devices. The
					import stores tokens; it does not verify them with the provider.
				</Callout>
			</section>
		</DocPage>
	);
}
