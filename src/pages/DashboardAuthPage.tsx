import {Callout, DocPage, H2, InlineCode, P, Ul} from '@/components/DocPage';

export function DashboardAuthPage() {
	return (
		<DocPage
			title="Auth and workspace"
			description="Sign up, verify email, accept invites, and switch organizations and projects."
		>
			<section className="space-y-3">
				<H2>Accounts</H2>
				<Ul>
					<li>
						Sign up creates an account only. After email verification and
						login, users with no organization complete onboarding to name their
						organization and first project.
					</li>
					<li>Email verification is required before login when mail is configured.</li>
					<li>
						Without Resend, the API prints verification and invite links on
						stdout (e.g. <InlineCode>dev: email verification link</InlineCode>
						). Prefer configuring Resend locally the same way as production.
					</li>
					<li>
						Password reset is not available in v1 — use a new invite from an org
						admin.
					</li>
				</Ul>
			</section>

			<section className="space-y-3">
				<H2>Invites</H2>
				<P>
					Admins invite members from organization settings. The accept link opens{' '}
					<InlineCode>/invite?token=…</InlineCode> on the dashboard. After accept, a
					session cookie is set and the member can open projects they belong to.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Organizations and projects</H2>
				<Ul>
					<li>Switch org/project from the workspace selector after login.</li>
					<li>Admins create and delete projects, set org timezone, and manage members.</li>
					<li>
						Deleting a project marks it deleted so it no longer appears in the
						workspace selector — treat it as destructive for operators even though
						rows are soft-deleted.
					</li>
				</Ul>
				<Callout>
					Session auth uses an HTTP-only cookie plus a CSRF header on writes. When the
					dashboard and API are on different hosts (Vercel → DigitalOcean), configure
					CORS and public URLs as described in Self-hosting.
				</Callout>
			</section>
		</DocPage>
	);
}
