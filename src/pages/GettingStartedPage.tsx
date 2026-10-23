import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function GettingStartedPage() {
	return (
		<DocPage
			title="Getting started"
			description="ComRaid is a cloud push notification platform. Integrate from your product backend with a project API key."
		>
			<section className="space-y-3">
				<H2>Base URL</H2>
				<P>
					All product APIs are served from this base URL:
				</P>
				<CodeBlock language="text" code={API_BASE} />
			</section>

			<section className="space-y-3">
				<H2>What you can do</H2>
				<Ul>
					<li>
						Send or schedule push Notifications with Single send, Broadcast, or Multi-send.
					</li>
					<li>Register and deactivate FCM/APNs push Endpoints (Android &amp; iOS).</li>
					<li>Upsert Contacts and messaging attributes for segmentation.</li>
					<li>Acknowledge delivered/opened events from the mobile app.</li>
					<li>Carry attribution IDs in payloads for product-owned conversion reporting.</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Server integration checklist</H2>
				<Ul>
					<li>
						Create a project API key (<InlineCode>cr_sk_...</InlineCode>) in the dashboard
						(API Keys), store it on your server only.
					</li>
					<li>
						Configure FCM under Push → Push settings (see{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/fcm-setup"
						>
							FCM setup
						</Link>
						).
					</li>
					<li>
						Upsert Contacts and register FCM Endpoints from your backend (
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/contacts"
						>
							Contacts
						</Link>
						,{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/endpoints"
						>
							Endpoints
						</Link>
						).
					</li>
					<li>
						Send or schedule with{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/notifications"
						>
							POST /messages
						</Link>
						, then poll <InlineCode>GET /messages/{'{id}'}</InlineCode>. For
						per-Contact Contents use <InlineCode>POST /campaigns</InlineCode>.
					</li>
					<li>
						Wire the mobile or React Native app with a publishable app id (
						see SDKs below) and delivery acknowledgements.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>SDKs</H2>
				<P>
					Pick a platform SDK to install and integrate:
				</P>
				<Ul>
					<li>
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/sdks/node"
						>
							Node
						</Link>{' '}
						(<InlineCode>@comraid/node</InlineCode>) — server-side API client
					</li>
					<li>
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/sdks/android"
						>
							Android
						</Link>{' '}
						(<InlineCode>com.comraid:comraid</InlineCode>)
					</li>
					<li>
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/sdks/ios"
						>
							iOS
						</Link>{' '}
						(Swift Package <InlineCode>ComRaid</InlineCode>)
					</li>
					<li>
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/sdks/react-native"
						>
							React Native
						</Link>{' '}
						(<InlineCode>@comraid/react-native</InlineCode>)
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>API reference</H2>
				<P>
					For the full path list as OpenAPI 3, see{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/api-reference"
					>
						API reference
					</Link>
					. The machine-readable file is served at{' '}
					<a
						className="font-medium text-foreground underline-offset-4 hover:underline"
						href="/openapi.yaml"
					>
						/openapi.yaml
					</a>{' '}
					on this docs site.
				</P>
			</section>

			<section className="space-y-3">
				<H2>FCM setup</H2>
				<P>
					ComRaid delivers Android and iOS push through Firebase Cloud Messaging.
					Configure your Firebase service account in the dashboard before sending — see{' '}
					<Link className="font-medium text-foreground underline-offset-4 hover:underline" to="/fcm-setup">
						FCM setup
					</Link>
					.
				</P>
			</section>
		</DocPage>
	);
}
