import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function RateLimitsPage() {
	return (
		<DocPage
			title="Rate Limits"
			description="Operational rate limits protect publishable mobile endpoints. Limits are scoped by project and client IP, and return a clear 429 when exceeded."
		>
			<section className="space-y-3">
				<H2>Overview</H2>
				<P>
					ComRaid applies Redis-backed fixed-window rate limits to public mobile routes
					that only require a publishable <InlineCode>X-ComRaid-App-Id</InlineCode>. These
					are operational safeguards, not billing quotas.
				</P>
				<Ul>
					<li>
						Scoped by project (from the app id) and client IP (via{' '}
						<InlineCode>X-Forwarded-For</InlineCode> /{' '}
						<InlineCode>X-Real-IP</InlineCode> when present).
					</li>
					<li>Each route has its own counter and limit.</li>
					<li>
						Default window is <InlineCode>1m</InlineCode>.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Mobile endpoints</H2>
				<P>Default limits per project + IP, per one-minute window:</P>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[32rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Method</th>
								<th className="px-4 py-2.5 font-medium">Path</th>
								<th className="px-4 py-2.5 font-medium">Limit</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							{[
								['GET', `${API_BASE}/mobile/notification-categories`, '120 / min'],
								['POST', `${API_BASE}/mobile/subscriptions`, '30 / min'],
								['POST', `${API_BASE}/mobile/subscriptions/{id}/login`, '20 / min'],
								['POST', `${API_BASE}/mobile/subscriptions/{id}/logout`, '30 / min'],
							].map(([method, path, limit]) => (
								<tr key={path} className="border-b border-border last:border-0">
									<td className="px-4 py-2.5 font-mono text-foreground">{method}</td>
									<td className="px-4 py-2.5 font-mono text-xs text-foreground sm:text-sm">
										{path}
									</td>
									<td className="px-4 py-2.5 font-mono text-foreground">{limit}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<Callout>
					Product API key routes, dashboard session APIs, and delivery acknowledgements
					are not covered by these mobile limits.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Over-limit response</H2>
				<P>
					When a limit is exceeded, the API returns <InlineCode>429</InlineCode> with code{' '}
					<InlineCode>rate_limited</InlineCode> and a{' '}
					<InlineCode>Retry-After</InlineCode> header (seconds remaining in the window).
				</P>
				<CodeBlock
					language="http"
					code={`HTTP/1.1 429 Too Many Requests
Retry-After: 42
Content-Type: application/json

{
  "error": {
    "code": "rate_limited",
    "message": "Too many requests. Retry after 42 seconds.",
    "request_id": "req_..."
  }
}`}
				/>
				<P>
					See <Link to="/errors">Errors</Link> for the shared error shape and status codes.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Self-host configuration</H2>
				<P>
					Tune or disable mobile rate limits with environment variables (defaults shown):
				</P>
				<CodeBlock
					language="bash"
					code={`COMRAID_MOBILE_RATE_LIMIT_ENABLED=true
COMRAID_MOBILE_RATE_LIMIT_WINDOW=1m
COMRAID_MOBILE_RATE_LIMIT_CATEGORIES=120
COMRAID_MOBILE_RATE_LIMIT_SUBSCRIBE=30
COMRAID_MOBILE_RATE_LIMIT_LOGIN=20
COMRAID_MOBILE_RATE_LIMIT_LOGOUT=30`}
				/>
				<P>
					Documented in <InlineCode>.env.example</InlineCode>. Redis must be available; if
					rate limiting cannot reach Redis while enabled, mobile routes may return{' '}
					<InlineCode>503</InlineCode> with code{' '}
					<InlineCode>service_unavailable</InlineCode>.
				</P>
			</section>
		</DocPage>
	);
}
