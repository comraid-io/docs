import {Link} from 'react-router-dom';
import {CodeBlock} from '@/components/CodeBlock';
import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';
import {API_BASE} from '@/lib/nav';

export function SegmentsPage() {
	return (
		<DocPage
			title="Segments"
			description="Saved, reusable audiences defined by rules over contact attributes, locale/timezone, endpoints, and communication preferences."
		>
			<section className="space-y-3">
				<H2>Overview</H2>
				<P>
					A segment is a named set of rules evaluated against your project&apos;s
					contacts at query time. Reference a saved segment from a notification with{' '}
					<InlineCode>targeting.segment_id</InlineCode>, or preview its size with{' '}
					<Link
						className="font-medium text-foreground underline-offset-4 hover:underline"
						to="/notifications"
					>
						targeting preview
					</Link>
					.
				</P>
				<Callout>
					Built-in system segments (IDs prefixed <InlineCode>seg_sys_</InlineCode>)
					are provided by ComRaid and cannot be updated or archived through these
					endpoints. <InlineCode>seg_sys_subscribed</InlineCode> is the dashboard’s{' '}
					<strong>All eligible contacts</strong> audience (contacts with at least one
					active push endpoint). Empty <InlineCode>conditions: []</InlineCode> matches
					all project contacts and is broader — do not use it as a substitute for
					eligible push audiences.
				</Callout>
			</section>

			<section className="space-y-3">
				<H2>Rules shape</H2>
				<P>
					<InlineCode>rules</InlineCode> is an object with a top-level{' '}
					<InlineCode>operator</InlineCode> (<InlineCode>and</InlineCode> or{' '}
					<InlineCode>or</InlineCode>) and a list of <InlineCode>conditions</InlineCode>.
					Each condition has a <InlineCode>field</InlineCode>, an{' '}
					<InlineCode>op</InlineCode>, an optional <InlineCode>value</InlineCode>, and a{' '}
					<InlineCode>key</InlineCode> for fields that address a named attribute or
					category.
				</P>
				<CodeBlock
					language="json"
					code={`{
  "operator": "and",
  "conditions": [
    {"field": "endpoint.is_active", "op": "eq", "value": true},
    {"field": "endpoint.platform", "op": "in", "value": ["android", "ios"]},
    {"field": "contact_attribute", "key": "plan", "op": "eq", "value": "pro"},
    {"field": "contact.locale", "op": "in", "value": ["en", "en-US"]},
    {"field": "communication_preference", "key": "orders", "op": "eq", "value": true}
  ]
}`}
				/>
				<P>Supported fields and their operators:</P>
				<Ul>
					<li>
						<InlineCode>contact_attribute</InlineCode> (requires{' '}
						<InlineCode>key</InlineCode>) —{' '}
						<InlineCode>exists</InlineCode>, <InlineCode>not_exists</InlineCode>,{' '}
						<InlineCode>eq</InlineCode>, <InlineCode>neq</InlineCode>,{' '}
						<InlineCode>in</InlineCode>.
					</li>
					<li>
						<InlineCode>contact.locale</InlineCode>,{' '}
						<InlineCode>contact.timezone</InlineCode> —{' '}
						<InlineCode>exists</InlineCode>, <InlineCode>not_exists</InlineCode>,{' '}
						<InlineCode>eq</InlineCode>, <InlineCode>neq</InlineCode>,{' '}
						<InlineCode>in</InlineCode>.
					</li>
					<li>
						<InlineCode>endpoint.platform</InlineCode> —{' '}
						<InlineCode>eq</InlineCode>, <InlineCode>in</InlineCode> (values{' '}
						<InlineCode>android</InlineCode>, <InlineCode>ios</InlineCode>).
					</li>
					<li>
						<InlineCode>endpoint.is_active</InlineCode> —{' '}
						<InlineCode>eq</InlineCode> (boolean <InlineCode>value</InlineCode>).
					</li>
					<li>
						<InlineCode>communication_preference</InlineCode> (requires{' '}
						<InlineCode>key</InlineCode> = category) —{' '}
						<InlineCode>exists</InlineCode>, <InlineCode>not_exists</InlineCode>,{' '}
						<InlineCode>eq</InlineCode>.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Create a segment</H2>
				<CodeBlock
					language="http"
					code={`POST ${API_BASE}/segments
Authorization: Bearer cr_live_...
Content-Type: application/json

{
  "name": "Active pro users",
  "description": "Pro-plan contacts with an active endpoint",
  "rules": {
    "operator": "and",
    "conditions": [
      {"field": "endpoint.is_active", "op": "eq", "value": true},
      {"field": "contact_attribute", "key": "plan", "op": "eq", "value": "pro"}
    ]
  }
}`}
				/>
				<P>
					Returns <InlineCode>201 Created</InlineCode> with the new{' '}
					<InlineCode>segment_id</InlineCode>.
				</P>
				<CodeBlock
					language="json"
					code={`{
  "segment_id": "b2f4c1a0-3d5e-4a71-9c2b-8e0f1d2a3b4c",
  "status": "active"
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>List segments</H2>
				<CodeBlock
					language="http"
					code={`GET ${API_BASE}/segments
Authorization: Bearer cr_live_...`}
				/>
				<P>Returns the project&apos;s active segments.</P>
			</section>

			<section className="space-y-3">
				<H2>Get a segment</H2>
				<CodeBlock
					language="http"
					code={`GET ${API_BASE}/segments/{id}
Authorization: Bearer cr_live_...`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Update a segment</H2>
				<P>
					Send the full segment body, same shape as create. The request replaces{' '}
					<InlineCode>name</InlineCode>, <InlineCode>description</InlineCode>, and{' '}
					<InlineCode>rules</InlineCode>.
				</P>
				<CodeBlock
					language="http"
					code={`PUT ${API_BASE}/segments/{id}
Authorization: Bearer cr_live_...
Content-Type: application/json

{
  "name": "Active pro users",
  "description": "Updated definition",
  "rules": {
    "operator": "or",
    "conditions": [
      {"field": "contact_attribute", "key": "plan", "op": "in", "value": ["pro", "team"]}
    ]
  }
}`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Archive and restore</H2>
				<P>
					Deleting a segment archives it (soft delete: <InlineCode>status=archived</InlineCode>{' '}
					and <InlineCode>archived_at</InlineCode>). Restore clears the archive and returns it to
					active. Labels stay Archive / Restore — this is not a deactivate of recipients or queued
					work.
				</P>
				<Ul>
					<li>
						Archived segments remain readable by id and visible in the dashboard when including
						archived. Public list endpoints hide them by default.
					</li>
					<li>
						New sends and audience previews that pass an archived{' '}
						<InlineCode>targeting.segment_id</InlineCode> are rejected until the segment is
						restored.
					</li>
					<li>
						Archived segments cannot be updated until restored.
					</li>
					<li>
						A scheduled notification that referenced the segment keeps its rules frozen at
						creation time. Archiving does not cancel or rewrite already-scheduled sends.
					</li>
				</Ul>
				<CodeBlock
					language="http"
					code={`DELETE ${API_BASE}/segments/{id}          # archive
POST   ${API_BASE}/segments/{id}/restore  # restore`}
				/>
			</section>

			<section className="space-y-3">
				<H2>Notes</H2>
				<Ul>
					<li>
						Segments are scoped to the project resolved from your API key; you cannot
						read or write another project&apos;s segments.
					</li>
					<li>
						Use a segment in a send via{' '}
						<InlineCode>targeting.segment_id</InlineCode> — see{' '}
						<Link
							className="font-medium text-foreground underline-offset-4 hover:underline"
							to="/notifications"
						>
							Notifications
						</Link>
						.
					</li>
				</Ul>
			</section>
		</DocPage>
	);
}
