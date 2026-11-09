'use client';

import {openConsentBanner} from '@/lib/consent';

/** Reopens the cookie banner so a visitor can change their choice. */
export function CookieSettingsButton() {
	return (
		<button
			className="rounded-full border border-fd-border bg-fd-secondary px-4 py-2 text-sm font-semibold hover:bg-fd-accent"
			onClick={openConsentBanner}
			type="button"
		>
			Cookie settings
		</button>
	);
}
