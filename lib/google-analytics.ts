type DataLayerWindow = Window & { dataLayer?: unknown[] };

/**
 * Google Analytics 4 Measurement ID for docs.comraid.io (property 'ComRaid', stream
 * 'ComRaid Docs'). The id is public (it ships in the page), so it lives in code.
 */
export const GA_MEASUREMENT_ID = 'G-F18Y3XJ4TN';

/**
 * Google Tag Manager container id (looks like GTM-XXXXXXX). Leave empty to load
 * Google Analytics directly; set it to load Tag Manager instead. Do not use both
 * for the same Measurement ID, or visits are counted twice.
 */
export const GTM_CONTAINER_ID = '';

export function googleTagConfigured(): boolean {
	return GA_MEASUREMENT_ID.trim().length > 0 || GTM_CONTAINER_ID.trim().length > 0;
}

function gtag(..._args: unknown[]): void {
	// Google tags need `arguments` objects in the data layer, not arrays.
	// eslint-disable-next-line prefer-rest-params
	(window as DataLayerWindow).dataLayer?.push(arguments);
}

/**
 * Load Google tags in Consent Mode: everything starts denied, so no Google cookies are
 * set until the visitor accepts in the banner. Production builds only.
 */
export function initGoogleTag(): void {
	if (typeof document === 'undefined' || process.env.NODE_ENV !== 'production' || !googleTagConfigured()) {
		return;
	}
	const gtmId = GTM_CONTAINER_ID.trim();
	const gaId = GA_MEASUREMENT_ID.trim();
	const id = gtmId || gaId;
	if (document.querySelector(`script[data-comraid-google-tag='${id}']`)) {
		return;
	}
	const w = window as DataLayerWindow;
	w.dataLayer = w.dataLayer || [];
	gtag('consent', 'default', {
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied',
		analytics_storage: 'denied',
		wait_for_update: 500,
	});
	const script = document.createElement('script');
	script.async = true;
	script.dataset.comraidGoogleTag = id;
	if (gtmId) {
		w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
		script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
	} else {
		gtag('js', new Date());
		gtag('config', gaId);
		script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
	}
	document.head.appendChild(script);
}

/** Tell Google tags what the visitor chose. Only analytics is ever granted; ads stay denied. */
export function setGoogleConsent(granted: boolean): void {
	if (typeof window === 'undefined' || !(window as DataLayerWindow).dataLayer) {
		return;
	}
	gtag('consent', 'update', {
		analytics_storage: granted ? 'granted' : 'denied',
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied',
	});
}
