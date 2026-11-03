import type {ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {apiReferenceOp} from '@/lib/apiReference';

function H3({children}: {children: ReactNode}) {
	return (
		<h3 className="scroll-mt-24 text-lg font-semibold tracking-tight text-foreground">
			{children}
		</h3>
	);
}

function H4({children}: {children: ReactNode}) {
	return (
		<h4 className="scroll-mt-24 text-base font-semibold tracking-tight text-foreground">
			{children}
		</h4>
	);
}

function ParamTable({
	rows,
}: {
	rows: Array<{param: string; type: string; required: string; description: string}>;
}) {
	return (
		<div className="overflow-x-auto rounded-xl border border-border">
			<table className="w-full min-w-[36rem] text-left text-sm">
				<thead className="border-b border-border bg-muted/40 text-muted-foreground">
					<tr>
						<th className="px-4 py-2.5 font-medium">Param</th>
						<th className="px-4 py-2.5 font-medium">Type</th>
						<th className="px-4 py-2.5 font-medium">Required</th>
						<th className="px-4 py-2.5 font-medium">Description</th>
					</tr>
				</thead>
				<tbody className="text-muted-foreground">
					{rows.map((row) => (
						<tr key={row.param} className="border-b border-border last:border-0">
							<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
								{row.param}
							</td>
							<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
								{row.type}
							</td>
							<td className="px-4 py-2.5">{row.required}</td>
							<td className="px-4 py-2.5">{row.description}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

function Returns({children}: {children: ReactNode}) {
	return (
		<p className="text-sm text-muted-foreground">
			<span className="font-medium text-foreground">Returns:</span> {children}
		</p>
	);
}

const NODE_README =
	'https://github.com/comraid-io/comraid-node/blob/main/README.md';

export function NodeSdkPage() {
	return (
		<DocPage
			title="Node SDK"
			description="Server-side ComRaid client for Node.js (@comraid/node). Send push Notifications as Messages, manage Contacts and Segments, and call any OpenAPI path with request()."
		>
			<section className="space-y-3">
				<P>
					Push Channel helpers are thin clients over REST:{' '}
					<strong className="font-medium text-foreground">Single send</strong> and{' '}
					<strong className="font-medium text-foreground">Broadcast</strong> create{' '}
					<strong className="font-medium text-foreground">Messages</strong> (
					<InlineCode>/messages</InlineCode>); on the push Channel those are{' '}
					<strong className="font-medium text-foreground">Notifications</strong>.{' '}
					<strong className="font-medium text-foreground">Multi-send</strong> creates a{' '}
					<strong className="font-medium text-foreground">Campaign</strong> (
					<InlineCode>/campaigns</InlineCode>). Contacts are addressed by{' '}
					<InlineCode>external_user_id</InlineCode> via Endpoints / Subscriptions. The SDK
					sets <InlineCode>channel: push</InlineCode> and nests push Content under{' '}
					<InlineCode>content.push</InlineCode>.
				</P>
				<Callout>
					API keys (<InlineCode>cr_sk_…</InlineCode>) are{' '}
					<strong className="font-medium text-foreground">backend-only</strong> — never
					ship them in a mobile or browser app. Use an App ID with the mobile SDKs instead.
					This page is the canonical long-form reference; the package{' '}
					<a
						href={NODE_README}
						className="font-medium text-foreground underline underline-offset-2"
						target="_blank"
						rel="noreferrer"
					>
						README on github.com/comraid-io/comraid-node
					</a>{' '}
					stays at method-reference parity. Full HTTP schemas live in the{' '}
					<Link to="/api-reference" className="font-medium text-foreground underline underline-offset-2">
						API Reference
					</Link>
					.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Install</H2>
				<CodeBlock
					language="bash"
					code={`pnpm add @comraid/node
# or: npm install @comraid/node`}
				/>
				<P>
					Requires Node.js 20+. Types ship with the package and track the public OpenAPI
					document.
				</P>
			</section>

			<section className="space-y-4">
				<H2>Getting started</H2>
				<P>
					Create a client with a project API key and call product APIs from your backend.
					Examples below are clustered by lifecycle — see{' '}
					<strong className="font-medium text-foreground">Method reference</strong> for
					parameter tables.
				</P>
				<CodeBlock
					language="js"
					code={`import { ComRaid } from "@comraid/node";

const comraid = new ComRaid({
  apiKey: process.env.COMRAID_API_KEY,
  baseUrl: process.env.COMRAID_BASE_URL,
});

// Single send — named Contacts by External user ID
await comraid.push.send({
  to: { external_user_ids: ["user_a", "user_b"] },
  content: { title: "Hello", body: "World" },
  idempotencyKey: comraid.createIdempotencyKey(),
});

// Rich push fields (OpenAPI content.push) — optional; nested under content.push as-is.
// deep_link is delivered to devices as cr_deep_link in FCM/APNs data.
await comraid.push.send({
  to: { external_user_ids: ["user_a"] },
  content: {
    title: "Order shipped",
    body: "Your package is on the way",
    deep_link: "myapp://orders/42",
    sound: "shipping",
    subtitle: "Tracking update",
    badge: 3,
    thread_id: "orders",
  },
});

// Broadcast — Segment, ad-hoc rules, or everyone
await comraid.push.broadcast({
  targeting: { everyone: true },
  content: { title: "Hello", body: "Everyone" },
});

// Multi-send — per-Contact Contents → Campaign
await comraid.push.multiSend({
  recipients: [
    { external_user_id: "user_a", content: { title: "Hi A", body: "Welcome A" } },
    { external_user_id: "user_b", content: { title: "Hi B", body: "Welcome B" } },
  ],
});

// Contacts + attributes
await comraid.contacts.create({
  external_user_id: "user_a",
  name: "Ada",
  attributes: { plan: "pro" },
});
await comraid.contacts.upsert("user_a", { locale: "en-US" });
await comraid.attributes.upsert("user_a", { attributes: { seats: 3 } });

// Message status / cancel
const detail = await comraid.messages.get(messageId);
await comraid.messages.cancel(messageId);

// Segments (full CRUD + restore)
const { segments } = await comraid.segments.list();
const rules = {
  operator: "and",
  conditions: [{ field: "attr.plan", op: "eq", value: "pro" }],
};
const created = await comraid.segments.create({ name: "Pro users", rules });
await comraid.segments.get(created.segment_id);
await comraid.segments.update(created.segment_id, {
  name: "Pro users (v2)",
  rules,
});
await comraid.segments.archive(created.segment_id);
await comraid.segments.restore(created.segment_id);

// Escape hatch — any OpenAPI path the SDK does not wrap
const campaign = await comraid.request({
  method: "GET",
  path: \`/campaigns/\${campaignId}\`,
});`}
				/>
				<P>
					Further Channels can land as additive namespaces (for example{' '}
					<InlineCode>comraid.whatsapp.send</InlineCode>) without changing push.
				</P>
			</section>

			<section className="space-y-6">
				<H2>Method reference</H2>
				<P>
					Grouped by lifecycle. Depth: signature, purpose, parameters, returns. Clustered
					examples live under Getting started. OpenAPI operation names appear where a helper
					maps 1:1 to a public HTTP operation.
				</P>

				<div className="space-y-5">
					<H3>Configure / client</H3>

					<div className="space-y-3">
						<H4>
							<InlineCode>new ComRaid(options)</InlineCode>
						</H4>
						<P>
							Constructs a client. By default builds a{' '}
							<InlineCode>FetchTransport</InlineCode> from{' '}
							<InlineCode>apiKey</InlineCode> / <InlineCode>baseUrl</InlineCode>. Pass a
							custom <InlineCode>transport</InlineCode> instead when you need a different
							HTTP stack.
						</P>
						<ParamTable
							rows={[
								{
									param: 'options.apiKey',
									type: 'string',
									required: 'yes*',
									description: 'Project API key (cr_sk_…). Backend only.',
								},
								{
									param: 'options.baseUrl',
									type: 'string',
									required: 'yes*',
									description: 'API origin (no trailing slash required).',
								},
								{
									param: 'options.fetch',
									type: 'typeof fetch',
									required: 'no',
									description: 'Override globalThis.fetch.',
								},
								{
									param: 'options.timeoutMs',
									type: 'number',
									required: 'no',
									description: 'Per-attempt timeout; default 15000.',
								},
								{
									param: 'options.maxRetries',
									type: 'number',
									required: 'no',
									description: 'Retries after the first attempt; 0–10, default 2.',
								},
								{
									param: 'options.transport',
									type: 'Transport',
									required: 'yes*',
									description:
										'Custom transport; mutually exclusive with the Fetch options above.',
								},
							]}
						/>
						<P>
							*Either (<InlineCode>apiKey</InlineCode> + <InlineCode>baseUrl</InlineCode>){' '}
							<strong className="font-medium text-foreground">or</strong>{' '}
							<InlineCode>transport</InlineCode>.
						</P>
						<Returns>
							<InlineCode>ComRaid</InlineCode> with <InlineCode>push</InlineCode>,{' '}
							<InlineCode>messages</InlineCode>, <InlineCode>contacts</InlineCode>,{' '}
							<InlineCode>attributes</InlineCode>, <InlineCode>segments</InlineCode>,{' '}
							<InlineCode>identity</InlineCode>, <InlineCode>request</InlineCode>, and{' '}
							<InlineCode>createIdempotencyKey</InlineCode>.
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.createIdempotencyKey()</InlineCode>
						</H4>
						<P>
							Generates a UUID suitable for the <InlineCode>Idempotency-Key</InlineCode>{' '}
							header on mutating requests.
						</P>
						<Returns>
							<InlineCode>string</InlineCode>
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>identity.createToken(externalUserId, options)</InlineCode>
						</H4>
						<P>
							Offline helper that mints an RS256 Identity verification JWT for mobile{' '}
							<InlineCode>login(externalUserId, jwt)</InlineCode>. Also available as{' '}
							<InlineCode>ComRaid.identity.createToken</InlineCode> /{' '}
							<InlineCode>comraid.identity.createToken</InlineCode>. Does not call the
							API — upload the matching public key under Push settings. Identity
							verification stays optional per project; skip this when the required
							toggle is off. Details:{' '}
							<Link
								className="font-medium text-foreground underline-offset-4 hover:underline"
								to="/authentication"
							>
								Authentication
							</Link>
							.
						</P>
						<ParamTable
							rows={[
								{
									param: 'externalUserId',
									type: 'string',
									required: 'yes',
									description: 'Contact external_user_id (JWT sub + external_user_id).',
								},
								{
									param: 'options.projectId',
									type: 'string',
									required: 'yes',
									description: 'Project UUID → iss comraid:{projectId}.',
								},
								{
									param: 'options.privateKey',
									type: 'string | KeyObject',
									required: 'yes',
									description: 'PEM RSA private key (PKCS#8 or PKCS#1).',
								},
								{
									param: 'options.kid',
									type: 'string',
									required: 'yes',
									description: 'Key id matching an uploaded identity public key.',
								},
								{
									param: 'options.expiresIn',
									type: 'number',
									required: 'no',
									description: 'Lifetime in seconds from iat. Default 300; max 600.',
								},
							]}
						/>
						<Returns>
							<InlineCode>string</InlineCode> — compact JWT (
							<InlineCode>aud=comraid:identity</InlineCode>).
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.request(options)</InlineCode>
						</H4>
						<P>
							Generic authenticated request. Use for OpenAPI operations the SDK does not
							wrap (see Not wrapped). Mutating methods are retried only when{' '}
							<InlineCode>idempotencyKey</InlineCode> is set (or the HTTP method is
							inherently idempotent: GET/HEAD/OPTIONS/PUT/DELETE).
						</P>
						<ParamTable
							rows={[
								{
									param: 'options.method',
									type: 'HttpMethod',
									required: 'no',
									description: 'Default GET.',
								},
								{
									param: 'options.path',
									type: '`/${string}`',
									required: 'yes',
									description: 'Path under baseUrl (must start with /).',
								},
								{
									param: 'options.query',
									type: 'Record<string, QueryValue>',
									required: 'no',
									description: 'Query string values.',
								},
								{
									param: 'options.body',
									type: 'unknown',
									required: 'no',
									description: 'JSON-encoded request body.',
								},
								{
									param: 'options.headers',
									type: 'HeadersInit',
									required: 'no',
									description: 'Extra headers (Authorization is set by the transport).',
								},
								{
									param: 'options.idempotencyKey',
									type: 'string',
									required: 'no',
									description: 'Sent as Idempotency-Key.',
								},
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;TResponse&gt;</InlineCode> — parsed JSON body (or empty
							for no-content responses).
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>FetchTransport</InlineCode>
						</H4>
						<P>
							Default HTTP transport: bearer auth, JSON encode/decode, timeouts,
							cancellation, bounded retries, and <InlineCode>Retry-After</InlineCode>{' '}
							handling.
						</P>
						<CodeBlock
							language="ts"
							code={`new FetchTransport(options: FetchTransportOptions)
request<TResponse>(options: RequestOptions): Promise<TResponse>`}
						/>
						<ParamTable
							rows={[
								{
									param: 'options.apiKey',
									type: 'string',
									required: 'yes',
									description: 'Bearer token.',
								},
								{
									param: 'options.baseUrl',
									type: 'string',
									required: 'yes',
									description: 'API origin.',
								},
								{
									param: 'options.fetch',
									type: 'typeof fetch',
									required: 'no',
									description: 'Fetch implementation.',
								},
								{
									param: 'options.timeoutMs',
									type: 'number',
									required: 'no',
									description: 'Default 15000.',
								},
								{
									param: 'options.maxRetries',
									type: 'number',
									required: 'no',
									description: 'Default 2.',
								},
							]}
						/>
						<P>
							Implement <InlineCode>Transport.request</InlineCode> yourself if you inject a
							custom <InlineCode>transport</InlineCode> into <InlineCode>ComRaid</InlineCode>.
						</P>
					</div>
				</div>

				<div className="space-y-5">
					<H3>Send (push Notifications)</H3>
					<P>
						Helpers set <InlineCode>channel: push</InlineCode> and nest caller Content under{' '}
						<InlineCode>content.push</InlineCode>. Full HTTP shapes:{' '}
						<Link to="/api-reference" className="font-medium text-foreground underline underline-offset-2">
							API Reference
						</Link>
						.
					</P>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.push.send(input)</InlineCode> → OpenAPI{' '}
							<InlineCode>createMessage</InlineCode> (Single send)
						</H4>
						<ParamTable
							rows={[
								{
									param: 'input.to',
									type: '{ external_user_ids: string[] }',
									required: 'yes',
									description: 'Named Contacts by External user ID.',
								},
								{
									param: 'input.content',
									type: 'PushContent',
									required: 'yes',
									description: 'Push title/body and optional rich fields.',
								},
								{
									param: 'input.category',
									type: 'string',
									required: 'no',
									description: 'Notification category.',
								},
								{
									param: 'input.type',
									type: 'string',
									required: 'no',
									description: 'Message type label.',
								},
								{
									param: 'input.name',
									type: 'string',
									required: 'no',
									description: 'Dashboard / reporting name.',
								},
								{
									param: 'input.priority',
									type: '"high" | "normal"',
									required: 'no',
									description: 'Delivery priority.',
								},
								{
									param: 'input.data',
									type: 'Record<string, unknown>',
									required: 'no',
									description: 'Custom data object.',
								},
								{
									param: 'input.send_at',
									type: 'string | null',
									required: 'no',
									description: 'Schedule time (ISO 8601).',
								},
								{
									param: 'input.idempotencyKey',
									type: 'string',
									required: 'no',
									description: 'Idempotency key.',
								},
								{
									param: 'input.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;MessageAccepted&gt;</InlineCode> (
							<InlineCode>message_id</InlineCode>, <InlineCode>status</InlineCode>, …).
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.push.broadcast(input)</InlineCode> → OpenAPI{' '}
							<InlineCode>createMessage</InlineCode> (Broadcast)
						</H4>
						<P>
							Same optional fields as <InlineCode>send</InlineCode>, except Broadcast uses{' '}
							<InlineCode>targeting</InlineCode> instead of <InlineCode>to</InlineCode>.
						</P>
						<ParamTable
							rows={[
								{
									param: 'input.targeting',
									type: 'TargetingSpec',
									required: 'yes',
									description: 'Exactly one of everyone, segment_id, or rules.',
								},
								{
									param: 'input.content',
									type: 'PushContent',
									required: 'yes',
									description: 'Push Content.',
								},
								{
									param: '…',
									type: '',
									required: '',
									description: 'Same optional fields as push.send.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;MessageAccepted&gt;</InlineCode>
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.push.multiSend(input)</InlineCode> → OpenAPI{' '}
							<InlineCode>createCampaign</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'input.recipients',
									type: 'PushMultiSendRecipient[]',
									required: 'yes',
									description:
										'Non-empty; each entry has external_user_id + content (and optional per-recipient fields).',
								},
								{
									param: 'input.name',
									type: 'string',
									required: 'no',
									description: 'Campaign name.',
								},
								{
									param: 'input.idempotencyKey',
									type: 'string',
									required: 'no',
									description: 'Idempotency key.',
								},
								{
									param: 'input.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;CampaignAccepted&gt;</InlineCode> (
							<InlineCode>campaign_id</InlineCode>, per-Message statuses, …).
						</Returns>
					</div>
				</div>

				<div className="space-y-5">
					<H3>Messages</H3>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.messages.get(messageId, options?)</InlineCode> → OpenAPI{' '}
							<InlineCode>getMessage</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'messageId',
									type: 'string',
									required: 'yes',
									description: 'Message id.',
								},
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;MessageDetail&gt;</InlineCode> — Message status is one of{' '}
							<InlineCode>scheduled</InlineCode>, <InlineCode>preparing</InlineCode>,{' '}
							<InlineCode>processing</InlineCode>, <InlineCode>completed</InlineCode>,{' '}
							<InlineCode>failed</InlineCode>, or <InlineCode>cancelled</InlineCode>. Delivery
							outcomes include{' '}
							<InlineCode>sent</InlineCode>, <InlineCode>delivered</InlineCode>,{' '}
							<InlineCode>opened</InlineCode>, <InlineCode>failed</InlineCode>, and{' '}
							<InlineCode>skipped</InlineCode>.
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.messages.cancel(messageId, options?)</InlineCode> → OpenAPI{' '}
							<InlineCode>cancelMessage</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'messageId',
									type: 'string',
									required: 'yes',
									description: 'Message id.',
								},
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;MessageCancelled&gt;</InlineCode>
						</Returns>
					</div>
				</div>

				<div className="space-y-5">
					<H3>Contacts and attributes</H3>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.contacts.create(input)</InlineCode> → OpenAPI{' '}
							<InlineCode>createContact</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'input.external_user_id',
									type: 'string',
									required: 'yes',
									description: 'External user ID.',
								},
								{
									param: 'input.name',
									type: 'string',
									required: 'no',
									description: 'Display name.',
								},
								{
									param: 'input.locale',
									type: 'string',
									required: 'no',
									description: 'Locale Property.',
								},
								{
									param: 'input.timezone',
									type: 'string',
									required: 'no',
									description: 'Timezone Property.',
								},
								{
									param: 'input.metadata',
									type: 'Record<string, unknown>',
									required: 'no',
									description: 'Opaque metadata.',
								},
								{
									param: 'input.attributes',
									type: 'Record<string, unknown>',
									required: 'no',
									description: 'Initial Attributes.',
								},
								{
									param: 'input.idempotencyKey',
									type: 'string',
									required: 'no',
									description: 'Idempotency key.',
								},
								{
									param: 'input.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;ContactResponse&gt;</InlineCode>
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.contacts.upsert(externalUserId, input?)</InlineCode> →
							OpenAPI <InlineCode>upsertContact</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'externalUserId',
									type: 'string',
									required: 'yes',
									description: 'External user ID path segment.',
								},
								{
									param: 'input',
									type: 'ContactUpsert + keys',
									required: 'no',
									description:
										'Partial Contact fields (name, locale, timezone, metadata, attributes) plus optional idempotencyKey / signal.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;ContactResponse&gt;</InlineCode>
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.contacts.endpoints.register(input)</InlineCode> → OpenAPI{' '}
							<InlineCode>registerEndpoint</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'input.external_user_id',
									type: 'string',
									required: 'yes',
									description: 'External user ID path segment.',
								},
								{
									param: 'input.address',
									type: 'string',
									required: 'yes',
									description: 'FCM registration token or APNs device token.',
								},
								{
									param: 'input.platform',
									type: '"android" | "ios"',
									required: 'yes',
									description: 'Endpoint platform.',
								}
								{
									param: 'input.provider',
									type: '"fcm" | "apns"',
									required: 'no',
									description: 'Defaults from platform when omitted.',
								},
								{
									param: 'input.metadata',
									type: 'Record<string, unknown>',
									required: 'no',
									description: 'For APNs include apns_environment.',
								},
								{
									param: 'input.idempotencyKey',
									type: 'string',
									required: 'no',
									description: 'Idempotency key.',
								},
								{
									param: 'input.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;EndpointRegistered&gt;</InlineCode>
						</Returns>
						<CodeBlock
							language="js"
							code={`await comraid.contacts.endpoints.register({
  external_user_id: "user_a",
  address: "fcm-or-apns-token",
  platform: "android",
  provider: "fcm",
});`}
						/>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.contacts.endpoints.list(externalUserId, options?)</InlineCode>{' '}
							→ OpenAPI <InlineCode>listContactEndpoints</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'externalUserId',
									type: 'string',
									required: 'yes',
									description: 'External user ID.',
								},
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;EndpointListResponse&gt;</InlineCode> (
							<InlineCode>{'{ endpoints: EndpointSummary[] }'}</InlineCode>). Provider tokens
							are omitted.
						</Returns>
						<CodeBlock
							language="js"
							code={`const { endpoints } = await comraid.contacts.endpoints.list("user_a");`}
						/>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.contacts.endpoints.deactivate(endpointId, options?)</InlineCode>{' '}
							→ OpenAPI <InlineCode>deactivateEndpoint</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'endpointId',
									type: 'string',
									required: 'yes',
									description: 'Endpoint id.',
								},
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;EndpointDeactivated&gt;</InlineCode> (
							<InlineCode>{'{ status: "deactivated" }'}</InlineCode>).
						</Returns>
						<CodeBlock
							language="js"
							code={`await comraid.contacts.endpoints.deactivate("11111111-1111-4111-8111-111111111111");`}
						/>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.attributes.upsert(externalUserId, input)</InlineCode> →
							OpenAPI <InlineCode>upsertContactAttributes</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'externalUserId',
									type: 'string',
									required: 'yes',
									description: 'External user ID.',
								},
								{
									param: 'input.attributes',
									type: 'Record<string, unknown>',
									required: 'yes',
									description: 'Attribute map to upsert.',
								},
								{
									param: 'input.idempotencyKey',
									type: 'string',
									required: 'no',
									description: 'Idempotency key.',
								},
								{
									param: 'input.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;ContactResponse&gt;</InlineCode>
						</Returns>
					</div>
				</div>

				<div className="space-y-5">
					<H3>Segments</H3>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.segments.list(options?)</InlineCode> → OpenAPI{' '}
							<InlineCode>listSegments</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;SegmentListResponse&gt;</InlineCode> (
							<InlineCode>{'{ segments: SegmentSummary[] }'}</InlineCode>).
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.segments.create(input)</InlineCode> → OpenAPI{' '}
							<InlineCode>createSegment</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'input.name',
									type: 'string',
									required: 'yes',
									description: 'Segment name.',
								},
								{
									param: 'input.rules',
									type: 'SegmentRules',
									required: 'yes',
									description: 'operator + conditions.',
								},
								{
									param: 'input.description',
									type: 'string',
									required: 'no',
									description: 'Description.',
								},
								{
									param: 'input.idempotencyKey',
									type: 'string',
									required: 'no',
									description: 'Idempotency key.',
								},
								{
									param: 'input.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;SegmentCreated&gt;</InlineCode>
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.segments.get(segmentId, options?)</InlineCode> → OpenAPI{' '}
							<InlineCode>getSegment</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'segmentId',
									type: 'string',
									required: 'yes',
									description: 'Segment id.',
								},
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;SegmentSummary&gt;</InlineCode>
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.segments.update(segmentId, input)</InlineCode> → OpenAPI{' '}
							<InlineCode>updateSegment</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'segmentId',
									type: 'string',
									required: 'yes',
									description: 'Segment id.',
								},
								{
									param: 'input.name',
									type: 'string',
									required: 'yes',
									description: 'Name.',
								},
								{
									param: 'input.rules',
									type: 'SegmentRules',
									required: 'yes',
									description: 'Rules.',
								},
								{
									param: 'input.description',
									type: 'string',
									required: 'no',
									description: 'Description.',
								},
								{
									param: 'input.idempotencyKey',
									type: 'string',
									required: 'no',
									description: 'Idempotency key.',
								},
								{
									param: 'input.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;SegmentSummary&gt;</InlineCode>
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.segments.archive(segmentId, options?)</InlineCode> →
							OpenAPI <InlineCode>archiveSegment</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'segmentId',
									type: 'string',
									required: 'yes',
									description: 'Segment id.',
								},
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;unknown&gt;</InlineCode> (OpenAPI archive response body).
						</Returns>
					</div>

					<div className="space-y-3">
						<H4>
							<InlineCode>comraid.segments.restore(segmentId, options?)</InlineCode> →
							OpenAPI <InlineCode>restoreSegment</InlineCode>
						</H4>
						<ParamTable
							rows={[
								{
									param: 'segmentId',
									type: 'string',
									required: 'yes',
									description: 'Segment id.',
								},
								{
									param: 'options.signal',
									type: 'AbortSignal',
									required: 'no',
									description: 'Cancellation.',
								},
							]}
						/>
						<Returns>
							<InlineCode>Promise&lt;unknown&gt;</InlineCode> (OpenAPI restore response body).
						</Returns>
					</div>
				</div>
			</section>

			<section className="space-y-4">
				<H2>Errors</H2>
				<P>
					Thrown by <InlineCode>FetchTransport</InlineCode> / <InlineCode>request</InlineCode>{' '}
					(and thus every namespace helper):
				</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[32rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Type</th>
								<th className="px-4 py-2.5 font-medium">When</th>
								<th className="px-4 py-2.5 font-medium">Notable fields</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							<tr className="border-b border-border">
								<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
									ComRaidError
								</td>
								<td className="px-4 py-2.5">
									Non-OK HTTP response, invalid JSON on success, or normalized transport
									failures
								</td>
								<td className="px-4 py-2.5 font-mono text-xs sm:text-sm">
									code?, status?, requestId?, retryable, details?
								</td>
							</tr>
							<tr>
								<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
									ComRaidTimeoutError
								</td>
								<td className="px-4 py-2.5">
									Per-attempt timeout (<InlineCode>timeoutMs</InlineCode>)
								</td>
								<td className="px-4 py-2.5 font-mono text-xs sm:text-sm">
									extends ComRaidError; timeoutMs; code: &quot;TIMEOUT&quot;; retryable:
									true
								</td>
							</tr>
						</tbody>
					</table>
				</div>
				<P>
					Retryable HTTP statuses include <InlineCode>408</InlineCode>,{' '}
					<InlineCode>409</InlineCode>, <InlineCode>425</InlineCode>,{' '}
					<InlineCode>429</InlineCode>, and <InlineCode>5xx</InlineCode>. Mutating
					non-idempotent methods (e.g. POST without <InlineCode>idempotencyKey</InlineCode>)
					are <strong className="font-medium text-foreground">not</strong> retried. See also{' '}
					<Link to="/errors" className="font-medium text-foreground underline underline-offset-2">
						Errors
					</Link>{' '}
					for the HTTP error JSON shape.
				</P>
				<CodeBlock
					language="js"
					code={`import { ComRaid, ComRaidError, ComRaidTimeoutError } from "@comraid/node";

try {
  await comraid.push.send({ /* … */ });
} catch (err) {
  if (err instanceof ComRaidTimeoutError) {
    // timed out; may retry with a fresh idempotency key if appropriate
  } else if (err instanceof ComRaidError && err.retryable) {
    // transient API / network failure
  } else {
    throw err;
  }
}`}
				/>
			</section>

			<section className="space-y-4">
				<H2>Not wrapped</H2>
				<P>
					These public OpenAPI <InlineCode>operationId</InlineCode>s have{' '}
					<strong className="font-medium text-foreground">no</strong> dedicated helper. Call
					them with <InlineCode>comraid.request()</InlineCode> or raw HTTP, and use the{' '}
					<Link to="/api-reference" className="font-medium text-foreground underline underline-offset-2">
						API Reference
					</Link>{' '}
					for schemas. Mobile routes are intended for App ID clients (Android / iOS / React
					Native SDKs), not this API-key package.
				</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[40rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Tag</th>
								<th className="px-4 py-2.5 font-medium">operationId</th>
								<th className="px-4 py-2.5 font-medium">Method + path</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							{(
								[
									['Ops', 'healthz', 'GET', '/healthz'],
									['Ops', 'readyz', 'GET', '/readyz'],
									[
										'Contacts',
										'listContactPreferences',
										'GET',
										'/contacts/{external_user_id}/preferences',
									],
									[
										'Contacts',
										'upsertContactPreferences',
										'PUT',
										'/contacts/{external_user_id}/preferences',
									],
									[
										'Contacts',
										'listContactOptOuts',
										'GET',
										'/contacts/{external_user_id}/opt-outs',
									],
									[
										'Contacts',
										'putContactChannelOptOut',
										'PUT',
										'/contacts/{external_user_id}/opt-outs/{channel}',
									],
									['Messages', 'previewTargeting', 'POST', '/messages/targeting/preview'],
									['Media', 'uploadMedia', 'POST', '/media'],
									['Campaigns', 'getCampaign', 'GET', '/campaigns/{id}'],
									[
										'Deliveries',
										'markDeliveryDelivered',
										'POST',
										'/deliveries/{id}/delivered',
									],
									['Deliveries', 'markDeliveryOpened', 'POST', '/deliveries/{id}/opened'],
									[
										'Mobile',
										'mobileListCategories',
										'GET',
										'/mobile/notification-categories',
									],
									['Mobile', 'mobileRegisterSubscription', 'POST', '/mobile/subscriptions'],
									[
										'Mobile',
										'mobileSubscriptionLogin',
										'POST',
										'/mobile/subscriptions/{id}/login',
									],
									[
										'Mobile',
										'mobileReplaceSubscriptionToken',
										'POST',
										'/mobile/subscriptions/{id}/token',
									],
									[
										'Mobile',
										'mobileSubscriptionSession',
										'POST',
										'/mobile/subscriptions/{id}/session',
									],
									[
										'Mobile',
										'mobileSubscriptionLogout',
										'POST',
										'/mobile/subscriptions/{id}/logout',
									],
									[
										'Mobile',
										'mobileSubscriptionOptOut',
										'POST',
										'/mobile/subscriptions/{id}/opt-out',
									],
									[
										'Mobile',
										'mobileSubscriptionOptIn',
										'POST',
										'/mobile/subscriptions/{id}/opt-in',
									],
									[
										'Mobile',
										'mobileSubscriptionUpsertAttributes',
										'PUT',
										'/mobile/subscriptions/{id}/attributes',
									],
								] as const
							).map(([tag, op, method, path]) => (
								<tr key={op} className="border-b border-border last:border-0">
									<td className="px-4 py-2.5">{tag}</td>
									<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
										{op}
									</td>
									<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
										<Link
											to={apiReferenceOp(tag, method, path)}
											className="underline underline-offset-2"
										>
											{method} {path}
										</Link>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<P>
					Wrapped elsewhere in this package: <InlineCode>createContact</InlineCode>,{' '}
					<InlineCode>upsertContact</InlineCode>,{' '}
					<InlineCode>upsertContactAttributes</InlineCode>,{' '}
					<InlineCode>createMessage</InlineCode> (via <InlineCode>push.send</InlineCode> /{' '}
					<InlineCode>push.broadcast</InlineCode>), <InlineCode>getMessage</InlineCode>,{' '}
					<InlineCode>cancelMessage</InlineCode>, <InlineCode>createCampaign</InlineCode> (via{' '}
					<InlineCode>push.multiSend</InlineCode>), and all six Segment operations.
				</P>
				<H3>
					<InlineCode>request()</InlineCode> escape hatch
				</H3>
				<P>
					Example: fetch a Campaign that Multi-send created — schemas in the{' '}
					<Link
						to={apiReferenceOp('Campaigns', 'GET', '/campaigns/{id}')}
						className="font-medium text-foreground underline underline-offset-2"
					>
						API Reference
					</Link>
					.
				</P>
				<CodeBlock
					language="js"
					code={`const campaign = await comraid.request({
  method: "GET",
  path: \`/campaigns/\${campaignId}\`,
});

// Preview Broadcast targeting before send
const preview = await comraid.request({
  method: "POST",
  path: "/messages/targeting/preview",
  body: { targeting: { everyone: true } },
  idempotencyKey: comraid.createIdempotencyKey(),
});`}
				/>
				<Ul>
					<li>
						Package README (parity mirror):{' '}
						<a
							href={NODE_README}
							className="font-medium text-foreground underline underline-offset-2"
							target="_blank"
							rel="noreferrer"
						>
							github.com/comraid-io/comraid-node
						</a>
					</li>
					<li>
						HTTP contract:{' '}
						<Link to="/api-reference" className="font-medium text-foreground underline underline-offset-2">
							API Reference
						</Link>
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
