import type {Metadata} from 'next';
import Link from 'next/link';
import {CookieSettingsButton} from '@/components/cookie-settings-button';

export const metadata: Metadata = {
	title: 'Privacy',
	description:
		'How ComRaid Docs uses analytics (Microsoft Clarity and Google Analytics) and how to change your cookie choice.',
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
				<h2>Cookies and analytics</h2>
				<p>
					We use Microsoft Clarity and Google Analytics
					on Docs to understand how developers navigate guides and API reference
					pages. They set cookies only if you choose Accept all in our cookie
					banner. If you choose Reject all, or do nothing, they store nothing on
					your device. Masking in Clarity is set to Balanced so sensitive fields
					stay obscured in recordings. These tools only run on the live site.
				</p>
				<p>
					Clarity is operated by Microsoft and Google Analytics by Google. See their
					documentation for how data is processed. You can change your choice at any
					time:
				</p>
				<p>
					<CookieSettingsButton />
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
