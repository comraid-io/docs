import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function AuthenticationPage() {
	return (
		<DocPage
			title="Authentication"
			description="Authenticate product APIs with secret project keys, and mobile SDK calls with a publishable app id."
		>
			<section className="space-y-3">
				<H2>Bearer API keys (backend only)</H2>
				<P>
					Pass your project API key in the <InlineCode>Authorization</InlineCode> header.
					The key resolves exactly one project. Do not send a trusted{' '}
					<InlineCode>project_id</InlineCode> from the client — tenancy comes from the key.
				</P>
				<CodeBlock
					language="http"
					code={`Authorization: Bearer cr_sk_...
Idempotency-Key: acme_event_8392_user_123`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Key prefixes</H2>
				<CodeBlock
					language="text"
					code={`cr_sk_...    # secret project API key (backend only)
cr_app_...   # publishable mobile app id (safe to embed in apps)`}
				/>
				<Ul>
					<li>
						Secret keys (<InlineCode>cr_sk_</InlineCode>) may call all public
						product APIs for their project. There is a single secret prefix — no
						separate production vs sandbox/test key types.
					</li>
					<li>
						Publishable app ids (<InlineCode>cr_app_</InlineCode>) may
						only call <InlineCode>/mobile/*</InlineCode> endpoints.
					</li>
					<li>
						There are no per-secret-key capability scopes in v1.
					</li>
					<li>
						Create and revoke secret keys from the API Keys page. The
						mobile app id is created automatically per project and
						stays copyable under{' '}
						<strong className="font-medium text-foreground">
							Push → Push settings → Platforms
						</strong>
						.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Mobile app id</H2>
				<P>
					React Native apps initialize with{' '}
					<InlineCode>ComRaid.initialize({'{ appId: COMRAID_APP_ID }'})</InlineCode>{' '}
					and send:
				</P>
				<CodeBlock
					language="http"
					code={`X-ComRaid-App-Id: cr_app_...`}
				/>
				<P>
					This grants category sync and anonymous push registration
					only. It never authorizes Notification sends, contact lists,
					segments, dashboard data, API keys, FCM credentials, or
					delivery inspection.
				</P>
				<Callout>
					Never embed <InlineCode>cr_sk_...</InlineCode> in mobile apps. Use your
					product backend as a proxy for those APIs. See{' '}
					<a className="underline" href="/sdks/react-native">
						React Native SDK
					</a>{' '}
					for register and <InlineCode>login(externalUserId, jwt)</InlineCode>.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Mobile login</H2>
				<P>
					After anonymous <InlineCode>POST /mobile/subscriptions</InlineCode>,
					the response includes a <InlineCode>subscription_credential</InlineCode>{' '}
					(issued once). Store it with the subscription id. Then bind the device
					with <InlineCode>ComRaid.login(externalUserId, jwt)</InlineCode>{' '}
					(<InlineCode>POST /mobile/subscriptions/{'{id}'}/login</InlineCode>).
				</P>
				<Ul>
					<li>
						Body always includes <InlineCode>external_user_id</InlineCode> and{' '}
						<InlineCode>subscription_credential</InlineCode> once issued.
					</li>
					<li>
						Projects can require an RS256 <InlineCode>jwt</InlineCode> for Identity
						verification (issuer <InlineCode>comraid:{'{project_id}'}</InlineCode>, audience{' '}
						<InlineCode>comraid:identity</InlineCode>, recommend 5 minutes, max 10).
						Configure public keys and the required toggle under Push settings.
					</li>
					<li>
						Identity verification stays <strong className="font-medium text-foreground">optional</strong>{' '}
						per project. Leave the required toggle off when you do not need verified login —
						optional mode allows login without a JWT (unverified bind). Any supplied invalid
						JWT is still rejected.
					</li>
					<li>
						When the same FCM/APNs token registers without ownership, the previous
						endpoint is deactivated and unbound (last-writer-wins).
					</li>
					<li>
						Token rotation keeps the same <InlineCode>subscription_id</InlineCode>{' '}
						via <InlineCode>POST /mobile/subscriptions/{'{id}'}/token</InlineCode>{' '}
						with <InlineCode>subscription_credential</InlineCode>. The SDK refreshes
						the device token this way; do not re-register anonymously for the same
						install when you still hold the credential.
					</li>
				</Ul>
				<Callout>
					New projects default to required verification. Existing projects stay
					optional until an admin enables the toggle. Enable only after uploading
					an active identity key — required mode fails closed without one.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Minting an Identity verification JWT</H2>
				<P>
					When verification is on, your backend mints a short-lived RS256 JWT and the
					app passes it to <InlineCode>ComRaid.login(externalUserId, jwt)</InlineCode>.
					Use <InlineCode>@comraid/node</InlineCode>{' '}
					<InlineCode>identity.createToken</InlineCode> so claims match server
					verification.
				</P>
				<CodeBlock
					language="bash"
					code={`# 1. Generate a key pair (keep the private key on your backend only)
openssl genrsa -out comraid-identity.pem 2048
openssl rsa -in comraid-identity.pem -pubout -out comraid-identity.pub.pem`}
				/>
				<P>
					Upload <InlineCode>comraid-identity.pub.pem</InlineCode> under Push settings →
					Identity verification (choose a <InlineCode>kid</InlineCode>). Then mint and
					return a token from your session endpoint:
				</P>
				<CodeBlock
					language="js"
					code={`import { identity } from "@comraid/node";
import { readFileSync } from "node:fs";

const privateKey = readFileSync("./comraid-identity.pem", "utf8");

export function mintComRaidIdentityJwt(externalUserId) {
  return identity.createToken(externalUserId, {
    projectId: process.env.COMRAID_PROJECT_ID,
    privateKey,
    kid: process.env.COMRAID_IDENTITY_KID,
    expiresIn: 300, // seconds; default 300, max 600
  });
}

// App: ComRaid.login(externalUserId, mintComRaidIdentityJwt(externalUserId))`}
				/>
				<P>
					See the{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/sdks/node"
					>
						Node SDK
					</Link>{' '}
					method reference for parameters. Leaving verification off skips this flow
					entirely.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Mobile session (HTTP-only)</H2>
				<P>
					<InlineCode>POST /mobile/subscriptions/{'{id}'}/session</InlineCode> (
					<InlineCode>mobileSubscriptionSession</InlineCode>) records an SDK session:
					increments <InlineCode>session_count</InlineCode>, refreshes{' '}
					<InlineCode>last_seen_at</InlineCode>, and upserts first-class Properties
					(locale, timezone, app/OS versions). It is distinct from Contact attributes.
				</P>
				<P>
					There is <strong className="font-medium text-foreground">no SDK method</strong>{' '}
					for session today — call it over HTTP with{' '}
					<InlineCode>X-ComRaid-App-Id</InlineCode> and{' '}
					<InlineCode>subscription_credential</InlineCode>. Do not invent wrappers in app
					code docs. Request and response schemas are in the{' '}
					<Link className="underline underline-offset-4" to="/api-reference">
						API Reference
					</Link>{' '}
					(Mobile tag).
				</P>
				<Callout>
					Session is HTTP-only until product work adds an SDK wrapper. Prefer the SDK for
					register, login, logout, token rotation, opt-in/out, and attributes when your
					platform ships those methods.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Idempotency</H2>
				<P>
					For retry-safe creates that trigger communication (especially{' '}
					<InlineCode>POST /messages</InlineCode> and{' '}
					<InlineCode>POST /campaigns</InlineCode>), send an{' '}
					<InlineCode>Idempotency-Key</InlineCode> header. Keys are scoped to the
					authenticated project.
				</P>
				<Ul>
					<li>Same key + same body → stored response, no duplicate rows.</li>
					<li>Same key + different body → <InlineCode>409 idempotency_conflict</InlineCode>.</li>
					<li>
						Same key while the first request is in flight →{' '}
						<InlineCode>409 idempotency_in_progress</InlineCode>.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Host</H2>
				<CodeBlock language="text" code={API_BASE} />
			</section>
		</DocPage>
	);
}
