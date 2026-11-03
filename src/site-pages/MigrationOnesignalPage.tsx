import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function MigrationOnesignalPage() {
	return (
		<DocPage
			title="Migrate from OneSignal"
			description="Import a OneSignal Audience CSV into ComRaid via the dashboard. Supports dashboard exports and API-style columns, including Contact and Endpoint Properties."
		>
			<section className="space-y-3">
				<H2>Dashboard CSV import</H2>
				<P>
					V1 migration uses a dashboard CSV upload under{' '}
					<strong className="font-medium text-foreground">
						Contacts → OneSignal Import
					</strong>
					. There is no CLI importer.
				</P>
				<Ul>
					<li>
						Upload either a OneSignal{' '}
						<strong className="font-medium text-foreground">
							dashboard Audience export
						</strong>{' '}
						or an{' '}
						<strong className="font-medium text-foreground">API-style</strong> CSV
						(columns below).
					</li>
					<li>
						<strong className="font-medium text-foreground">Dry run</strong> is the
						safe default: it returns a summary and row-level error report without
						writing data.
					</li>
					<li>
						<strong className="font-medium text-foreground">Apply</strong> writes
						Contacts, Endpoints, Attributes, and push opt-outs. Re-runs overwrite
						Properties present on the row and stay idempotent by active push token (
						<InlineCode>(provider, provider_identifier)</InlineCode>).
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Export shapes</H2>
				<P>
					Both shapes use the same importer. Prefer the file OneSignal already gave
					you from Audience export; reshape only if you are building a minimal CSV by
					hand.
				</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[36rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Shape</th>
								<th className="px-4 py-2.5 font-medium">Token</th>
								<th className="px-4 py-2.5 font-medium">Platform</th>
								<th className="px-4 py-2.5 font-medium">External user ID</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							<tr className="border-b border-border">
								<td className="px-4 py-2.5 font-medium text-foreground">
									Dashboard Audience
								</td>
								<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
									push_token
								</td>
								<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
									channel (e.g. Google Android)
								</td>
								<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
									external_id (alias external_user_id)
								</td>
							</tr>
							<tr className="last:border-0">
								<td className="px-4 py-2.5 font-medium text-foreground">
									API-style
								</td>
								<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
									identifier / token / push_token
								</td>
								<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
									device_type (0=iOS, 1=Android) / platform
								</td>
								<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
									external_user_id (alias external_id)
								</td>
							</tr>
						</tbody>
					</table>
				</div>
				<P>
					Android <InlineCode>channel</InlineCode> values such as{' '}
					<InlineCode>Google Android</InlineCode> (and FireOS-like) map to android
					Endpoints; Apple / iPhone / iPad map to ios. Email, SMS, and web push rows
					are skipped with a row error (<InlineCode>unsupported_channel</InlineCode>
					); sibling push rows still import.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Property mapping summary</H2>
				<P>
					First-class OneSignal columns become Contact or Endpoint{' '}
					<strong className="font-medium text-foreground">Properties</strong> (not
					Attributes). Custom <InlineCode>tags</InlineCode> JSON becomes typed Contact
					Attributes. Unsubscribed rows create a push channel opt-out on the Contact.
				</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[36rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">CSV column</th>
								<th className="px-4 py-2.5 font-medium">ComRaid</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							{[
								['timezone_id', 'Contact timezone Property'],
								['language_code', 'Contact language Property'],
								['country', 'Contact country Property'],
								['first_session', 'Contact + Endpoint first-seen Properties'],
								['last_active', 'Contact last-active + Endpoint last-seen'],
								['app_version', 'Endpoint first/current app version'],
								['device', 'Endpoint model / OS / OS version (when parseable)'],
								['sdk_version', 'Endpoint sdk_version'],
								['sessions', 'Endpoint session_count'],
								['tags (JSON object)', 'Contact Attributes'],
								[
									'subscribed No/false/0 or unsubscribed_at set',
									'Contact push channel opt-out',
								],
							].map(([col, dest]) => (
								<tr key={col} className="border-b border-border last:border-0">
									<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
										{col}
									</td>
									<td className="px-4 py-2.5">{dest}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<Ul>
					<li>
						Rows without an External user ID create anonymous Contacts (targetable by
						Endpoint id).
					</li>
					<li>
						iOS/APNs rows may set <InlineCode>apns_environment</InlineCode>, or use
						the dashboard default (sandbox / production).
					</li>
					<li>
						<InlineCode>phone_number</InlineCode> and <InlineCode>email</InlineCode>{' '}
						are ignored for write (V1 is push-only). Orphan OneSignal columns such as{' '}
						<InlineCode>player_id</InlineCode> are ignored and are not turned into
						Attributes.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>API-style example</H2>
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
					Imported Endpoints appear under Contacts / Endpoints and can be targeted in
					Message sends by <InlineCode>external_user_id</InlineCode> or Endpoint id
					(anonymous Contacts). See{' '}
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
					Configure FCM and APNs credentials before sending to imported Endpoints. The
					import stores tokens; it does not verify them with the provider.
				</Callout>
			</section>
		</DocPage>
	);
}
