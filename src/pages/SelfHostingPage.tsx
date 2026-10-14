import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function SelfHostingPage() {
	return (
		<DocPage
			title="Self-hosting"
			description="ComRaid is open-source and self-hostable. Run the API, push worker, dashboard, Postgres, and Redis on your own infrastructure."
		>
			<section className="space-y-3">
				<H2>Requirements</H2>
				<Ul>
					<li>Go 1.27+ (the toolchain may fetch a newer Go for dependencies).</li>
					<li>Docker and Docker Compose (Postgres 16, Redis 7, MinIO for media).</li>
					<li>Node 20+ for the dashboard and docs site.</li>
					<li>Firebase service-account fields for live FCM sends.</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Quick start</H2>
				<P>
					From the repository root, copy the example environment file, set a Resend
					API key for signup and invite email, start the datastores, run migrations,
					then start each service.
				</P>
				<CodeBlock
					language="bash"
					code={`cp .env.example .env
# Set COMRAID_RESEND_API_KEY (and COMRAID_SMTP_FROM / COMRAID_RESEND_FROM)
docker compose up -d postgres redis minio minio-init   # Postgres :15432, Redis :16379, MinIO :19000
make migrate
make api         # API + dashboard session routes on :8080
make worker      # push worker + schedule poller
make dashboard   # dashboard UI on :5173
# Sign up → verify email → create organization and project`}
				/>
				<Callout>
					Compose maps host ports <InlineCode>15432</InlineCode> (Postgres),{' '}
					<InlineCode>16379</InlineCode> (Redis), and{' '}
					<InlineCode>19000</InlineCode>/<InlineCode>19001</InlineCode> (MinIO
					API/console) to avoid clashing with local installs. Override them in{' '}
					<InlineCode>docker-compose.yml</InlineCode> or{' '}
					<InlineCode>.env</InlineCode> if needed. If the schema drifts after a
					migration rewrite, run <InlineCode>make db-reset</InlineCode> (wipes
					volumes and migrates; no dummy data).
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Media storage (MinIO / S3)</H2>
				<P>
					Notification images upload to S3-compatible object storage. Local Compose
					starts MinIO and initializes a public-read{' '}
					<InlineCode>comraid-media</InlineCode> bucket. Configure:
				</P>
				<CodeBlock
					language="bash"
					code={`COMRAID_S3_ENDPOINT=http://localhost:19000
COMRAID_S3_REGION=us-east-1
COMRAID_S3_BUCKET=comraid-media
COMRAID_S3_ACCESS_KEY=minioadmin
COMRAID_S3_SECRET_KEY=minioadmin
COMRAID_S3_FORCE_PATH_STYLE=true
COMRAID_MEDIA_PUBLIC_BASE_URL=http://localhost:19000/comraid-media`}
				/>
				<P>
					Dashboard uploads use{' '}
					<InlineCode>POST /dashboard/projects/{'{projectId}'}/media</InlineCode>; the
					public API uses <InlineCode>POST /media</InlineCode> with a project API key.
					JPEG/PNG only, max 1 MiB. If storage is not configured, uploads return{' '}
					<InlineCode>503</InlineCode>.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Accounts and tenants</H2>
				<P>
					ComRaid does not auto-provision an admin account. Sign up in the dashboard,
					verify your email, then create an organization and first project — the same
					flow as hosted ComRaid.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Mobile rate limits</H2>
				<P>
					Publishable mobile routes use Redis-backed operational rate limits. See{' '}
					<Link to="/rate-limits">Rate Limits</Link> for defaults and{' '}
					<InlineCode>COMRAID_MOBILE_RATE_LIMIT_*</InlineCode> env vars (also listed in{' '}
					<InlineCode>.env.example</InlineCode>).
				</P>
			</section>

			<section className="space-y-3">
				<H2>Base URL</H2>
				<P>
					Self-host uses a single API base URL for both the public product API and the{' '}
					<InlineCode>/dashboard/*</InlineCode> session routes — for example{' '}
					<InlineCode>http://localhost:8080</InlineCode>. There is no{' '}
					<InlineCode>/v1</InlineCode> prefix; public paths such as{' '}
					<InlineCode>/contacts</InlineCode> and <InlineCode>/notifications</InlineCode>{' '}
					are served directly.
				</P>
			</section>

			<section className="space-y-3">
				<H2>FCM credentials</H2>
				<P>
					ComRaid delivers Android and iOS push through Firebase Cloud Messaging.
					Configure a Firebase service account in the dashboard under{' '}
					<strong className="font-medium text-foreground">Push → Push settings</strong>{' '}
					with three fields (not a JSON file path):
				</P>
				<Ul>
					<li>
						Firebase <InlineCode>project_id</InlineCode>
					</li>
					<li>
						<InlineCode>client_email</InlineCode>
					</li>
					<li>
						<InlineCode>private_key</InlineCode>
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Split hosting (Vercel + API)</H2>
				<P>
					When the dashboard is on a different host than the API (for example Vercel
					and DigitalOcean App Platform), set matching public URLs and CORS, and
					point the dashboard build at the API:
				</P>
				<CodeBlock
					language="bash"
					code={`# API (DigitalOcean)
COMRAID_APP_PUBLIC_URL=https://your-dashboard.vercel.app
COMRAID_API_PUBLIC_URL=https://your-api.ondigitalocean.app
COMRAID_CORS_ORIGINS=https://your-dashboard.vercel.app
# COMRAID_SESSION_COOKIE_SAMESITE=auto  # default: None; Secure when hosts differ

# Dashboard (Vercel build env)
VITE_COMRAID_API_URL=https://your-api.ondigitalocean.app`}
				/>
				<Callout>
					Cross-site credentialed requests need <InlineCode>SameSite=None; Secure</InlineCode>{' '}
					session cookies. With <InlineCode>COMRAID_SESSION_COOKIE_SAMESITE=auto</InlineCode>{' '}
					(default), ComRaid enables that when the app and API hosts differ. Localhost
					keeps <InlineCode>Lax</InlineCode> for the Vite proxy.
				</Callout>
				<P>
					Engineering runbook for Vercel + DigitalOcean App Platform + existing
					Postgres/Redis: <InlineCode>internal-docs/hosted-deploy.md</InlineCode> in the
					repository (includes worker command, env checklist, and Vercel project settings).
				</P>
			</section>

			<section className="space-y-3">
				<H2>Email (Resend)</H2>
				<P>
					Signup verification and invite emails are delivered through{' '}
					<a
						className="font-medium text-foreground underline-offset-4 hover:underline"
						href="https://resend.com/"
						target="_blank"
						rel="noreferrer"
					>
						Resend
					</a>
					. Configure the same way locally and in production:
				</P>
				<CodeBlock
					language="bash"
					code={`COMRAID_RESEND_API_KEY=re_...
COMRAID_RESEND_FROM=noreply@yourdomain.com`}
				/>
				<Callout>
					Without a Resend API key, ComRaid skips sending and prints the
					verification (or invite) link on the API process stdout — look for{' '}
					<InlineCode>dev: email verification link</InlineCode>. Set a key for
					real delivery like production.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Health checks</H2>
				<Ul>
					<li>
						<InlineCode>GET /healthz</InlineCode> — the API process is up
						(does not check dependencies).
					</li>
					<li>
						<InlineCode>GET /readyz</InlineCode> — Postgres is reachable, and
						Redis is reachable when the API has a Streams client configured.
						Returns <InlineCode>503</InlineCode> when a dependency is down.
					</li>
				</Ul>
				<P>
					Both probes are documented in the{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/api-reference"
					>
						API reference
					</Link>{' '}
					OpenAPI file under the Ops tag.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Push pipeline (outbox and worker)</H2>
				<P>
					Notification create writes durable delivery rows and{' '}
					<InlineCode>outbox_events</InlineCode>. The push worker (
					<InlineCode>make worker</InlineCode>) publishes pending outbox rows to a
					Redis Stream (default key <InlineCode>comraid:push</InlineCode>, group{' '}
					<InlineCode>push-workers</InlineCode>), sends FCM, and also activates due{' '}
					<InlineCode>scheduled</InlineCode> notifications. There is no separate
					scheduler process in the current tree.
				</P>
				<Ul>
					<li>
						Env overrides: <InlineCode>COMRAID_PUSH_STREAM_KEY</InlineCode>,{' '}
						<InlineCode>COMRAID_PUSH_CONSUMER_GROUP</InlineCode>,{' '}
						<InlineCode>COMRAID_WORKER_CONSUMER_NAME</InlineCode>.
					</li>
					<li>
						Delivery is <strong>at-least-once</strong>: a crash immediately after the
						provider accepts a send can produce a duplicate on reclaim. Transient
						provider failures retry with jittered backoff up to three attempts;
						invalid tokens deactivate the endpoint only when the token version still
						matches; permanent config errors fail without treating them as transient.
					</li>
					<li>
						DB processing lease and Redis idle reclaim are both five minutes. Workers
						ACK stream messages only after durable completion or durable retry
						scheduling; still-leased deliveries stay in the pending entry list. A
						sweeper requeues stuck <InlineCode>processing</InlineCode> rows.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Diagnostic signals</H2>
				<Ul>
					<li>
						API request logs (chi middleware) and worker stdout (
						<InlineCode>published N outbox events</InlineCode>, delivery errors).
					</li>
					<li>
						About every 30s the worker logs JSON metrics including{' '}
						<InlineCode>pending_outbox</InlineCode>,{' '}
						<InlineCode>oldest_outbox_age_seconds</InlineCode>,{' '}
						<InlineCode>stale_processing</InlineCode>,{' '}
						<InlineCode>retry_backlog</InlineCode>,{' '}
						<InlineCode>fcm_failures</InlineCode>, and worker completed/deferred/failed
						counts. There is no Prometheus scrape endpoint.
					</li>
					<li>
						Dashboard Overview shows recent send / failure counts for a project —
						useful for product ops, not a substitute for host metrics.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Troubleshooting stalled or failed push</H2>
				<Ul>
					<li>
						Confirm <InlineCode>make api</InlineCode> and{' '}
						<InlineCode>make worker</InlineCode> are both running, and{' '}
						<InlineCode>/readyz</InlineCode> returns ready.
					</li>
					<li>
						Check FCM credentials under Push → Push settings and that endpoints are
						active.
					</li>
					<li>
						Inspect pending outbox:{' '}
						<InlineCode>
							SELECT status, COUNT(*) FROM outbox_events GROUP BY 1;
						</InlineCode>
					</li>
					<li>
						Inspect recent deliveries:{' '}
						<InlineCode>
							{`SELECT status, error_code, COUNT(*) FROM deliveries WHERE updated_at > now() - interval '1 hour' GROUP BY 1, 2;`}
						</InlineCode>
					</li>
					<li>
						Redis stream depth / pending:{' '}
						<InlineCode>XLEN comraid:push</InlineCode>,{' '}
						<InlineCode>XPENDING comraid:push push-workers</InlineCode>.
					</li>
					<li>
						Provider failures with codes appear on the notification detail Failures
						table in the dashboard. Open rate and button clicks require mobile
						acknowledgements.
					</li>
				</Ul>
				<Callout>
					Deeper engineer notes (exact claim windows, what is <em>not</em> implemented):{' '}
					<InlineCode>internal-docs/operations-async-pipeline.md</InlineCode> in the
					repository. Do not assume tracing or metrics products exist beyond the
					signals above.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Security notes</H2>
				<Ul>
					<li>Never put project API keys in the browser bundle.</li>
					<li>The dashboard uses HTTP-only session cookies plus a CSRF header.</li>
					<li>
						Mobile acknowledgement endpoints use per-delivery attribution tokens from
						the push payload, not project API keys.
					</li>
					<li>Redact FCM tokens and secrets in logs.</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Next steps</H2>
				<P>
					With the stack running, follow{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/authentication"
					>
						Authentication
					</Link>{' '}
					to make your first authenticated request, then{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/notifications"
					>
						Notifications
					</Link>{' '}
					to send a push. Machine-readable paths:{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/api-reference"
					>
						API reference
					</Link>{' '}
					(<InlineCode>/openapi.yaml</InlineCode>).
				</P>
			</section>
		</DocPage>
	);
}
