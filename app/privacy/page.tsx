import type {Metadata} from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
	title: 'Privacy',
	description:
		'How ComRaid Docs uses Microsoft Clarity: cookieless session analytics with Balanced masking.',
};

export default function PrivacyPage() {
	return (
		<main className="mx-auto max-w-2xl px-6 py-16">
			<p className="mb-6 text-sm text-fd-muted-foreground">
				<Link className="underline underline-offset-4" href="/">
					← Docs home
				</Link>
			</p>
			<article className="prose prose-neutral dark:prose-invert">
				<h1>Privacy</h1>
				<p>
					ComRaid Docs explains the public product API and SDKs. This page
					covers analytics on the Docs site only.
				</p>
				<h2>Microsoft Clarity</h2>
				<p>
					We use Microsoft Clarity on Docs to understand how developers navigate
					guides and API reference pages (session recordings and aggregated
					heatmaps). Clarity runs in cookieless mode on our projects — it does
					not set Clarity cookies, and we do not show a cookie consent banner
					for it. Masking is set to Balanced so sensitive fields stay obscured
					in recordings.
				</p>
				<p>
					Clarity is operated by Microsoft. See Microsoft’s Clarity
					documentation for how recordings are processed.
				</p>
				<h2>More about privacy</h2>
				<p>
					For how ComRaid handles personal data across the Dashboard, API and
					website, read the{' '}
					<a href="https://comraid.io/privacy">Privacy Policy</a>. See also the{' '}
					<a href="https://comraid.io/terms">Terms and Conditions</a> and the{' '}
					<a href="https://comraid.io/dpa">Data Processing Agreement</a>. To ask
					for an account to be deleted, use{' '}
					<a href="https://comraid.io/account-deletion">Account deletion</a>.
				</p>
			</article>
		</main>
	);
}
