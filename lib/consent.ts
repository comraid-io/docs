export type ConsentChoice = 'granted' | 'denied';

const STORAGE_KEY = 'comraid-cookie-consent';

/** Fired on `window` to reopen the banner (footer 'Cookie settings'). */
export const OPEN_CONSENT_EVENT = 'comraid:open-cookie-consent';

/** Fired on `window` after the visitor picks; `detail` is the choice. */
export const CONSENT_CHANGED_EVENT = 'comraid:cookie-consent-changed';

/** The saved choice, or null when the visitor has not chosen (or storage is blocked). */
export function readConsent(): ConsentChoice | null {
	try {
		const value = window.localStorage.getItem(STORAGE_KEY);
		return value === 'granted' || value === 'denied' ? value : null;
	} catch {
		return null;
	}
}

export function saveConsent(choice: ConsentChoice): void {
	try {
		window.localStorage.setItem(STORAGE_KEY, choice);
	} catch {
		// Storage can be blocked; the choice still applies for this page view.
	}
	window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: choice }));
}

export function openConsentBanner(): void {
	window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}
