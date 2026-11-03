import {CodeBlock} from '@/components/CodeBlock';
import {DocPage, H2, InlineCode, Ul} from '@/components/DocPage';
import {Link} from 'react-router-dom';

export function ErrorsPage() {
	return (
		<DocPage
			title="Errors"
			description="All API errors use a consistent JSON shape with a stable code and message."
		>
			<section className="space-y-3">
				<H2>Error shape</H2>
				<CodeBlock
					language="json"
					code={`{
  "error": {
    "code": "contact_not_found",
    "message": "Contact was not found for this project."
  }
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Status codes</H2>
				<div className="overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[28rem] text-left text-sm">
						<thead className="border-b border-border bg-muted/40 text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-medium">Status</th>
								<th className="px-4 py-2.5 font-medium">Meaning</th>
							</tr>
						</thead>
						<tbody className="text-muted-foreground">
							{[
								['400', 'Invalid request'],
								['401', 'Missing or invalid authentication'],
								['403', 'Authenticated but not allowed'],
								['404', 'Resource not found in this project'],
								['409', 'Idempotency or uniqueness conflict'],
								['422', 'Valid JSON but invalid domain operation'],
								['429', 'Rate limited (Retry-After may be set)'],
								['500', 'Internal error'],
								['503', 'Service temporarily unavailable'],
							].map(([status, meaning]) => (
								<tr key={status} className="border-b border-border last:border-0">
									<td className="px-4 py-2.5 font-mono text-foreground">{status}</td>
									<td className="px-4 py-2.5">{meaning}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section className="space-y-3">
				<H2>Common codes</H2>
				<Ul>
					<li>
						<InlineCode>contact_not_found</InlineCode> — single-recipient send with unknown
						contact.
					</li>
					<li>
						<InlineCode>no_active_endpoints</InlineCode> — no delivery could be created.
					</li>
					<li>
						<InlineCode>idempotency_conflict</InlineCode> — same key, different body.
					</li>
					<li>
						<InlineCode>idempotency_in_progress</InlineCode> — first request still running.
					</li>
					<li>
						<InlineCode>rate_limited</InlineCode> — request exceeded an operational rate
						limit; honor <InlineCode>Retry-After</InlineCode> (seconds) when present. See{' '}
						<Link to="/rate-limits">Rate Limits</Link>.
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
