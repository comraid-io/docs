'use client';

import Link from 'next/link';
import {useEffect, useState} from 'react';
import {OPEN_CONSENT_EVENT, readConsent, saveConsent} from '@/lib/consent';

const BUTTON =
	'flex-1 rounded-full border border-fd-border bg-fd-secondary px-4 py-2.5 text-sm font-semibold text-fd-secondary-foreground transition-colors hover:bg-fd-accent';

/**
 * Cookie banner. Shows once, until the visitor chooses; the Privacy page has a
 * "Cookie settings" button that reopens it so the choice can be changed.
 */
export function CookieConsent() {
	const [open, setOpen] = useState(false);

	useEffect(() => {
		if (readConsent() === null) {
			setOpen(true);
		}
		const reopen = () => setOpen(true);
		window.addEventListener(OPEN_CONSENT_EVENT, reopen);
		return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
	}, []);

	if (!open) {
		return null;
	}

	const choose = (choice: 'granted' | 'denied') => {
		saveConsent(choice);
		setOpen(false);
	};

	return (
		<section
			aria-labelledby="consent-title"
			className="fixed right-5 bottom-5 z-50 w-[min(420px,calc(100vw-2.5rem))] rounded-xl border border-fd-border bg-fd-card p-5 text-fd-card-foreground shadow-2xl"
			role="region"
		>
			<h2 className="mb-2 text-lg font-bold" id="consent-title">
				Before you continue
			</h2>
			<p className="text-sm leading-relaxed text-fd-muted-foreground">
				We use cookies to understand how our site is used and to make it better. You can accept or reject
				cookies that are not essential. See our{' '}
				<Link className="text-fd-foreground underline underline-offset-4" href="/privacy">
					Privacy page
				</Link>{' '}
				to learn more.
			</p>
			<div className="mt-4 flex gap-2.5">
				<button className={BUTTON} onClick={() => choose('denied')} type="button">
					Reject all
				</button>
				<button className={BUTTON} onClick={() => choose('granted')} type="button">
					Accept all
				</button>
			</div>
		</section>
	);
}
