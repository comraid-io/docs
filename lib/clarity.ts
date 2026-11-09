type ClarityFn = {
	(...args: unknown[]): void;
	q?: unknown[];
};

declare global {
	interface Window {
		clarity?: ClarityFn;
	}
}

export function shouldInitClarity(isProd: boolean, projectId: string | undefined): boolean {
	return isProd && typeof projectId === 'string' && projectId.trim().length > 0;
}

/**
 * Inject the Clarity tag. Consent is set before the script loads and cookies stay
 * off (denied), so no banner is needed. Balanced masking is a Clarity project
 * setting, not something this code controls.
 */
export function loadClarity(projectId: string): void {
	const id = projectId.trim();
	if (typeof document === 'undefined' || !id) {
		return;
	}
	const alreadyLoaded = Array.from(document.querySelectorAll('script[data-comraid-clarity]')).some(
		(node) => node.getAttribute('data-comraid-clarity') === id,
	);
	if (alreadyLoaded) {
		return;
	}

	// The standard Clarity queue stub: calls made before the tag loads are replayed.
	const clarity: ClarityFn =
		window.clarity ||
		function (...args: unknown[]) {
			(clarity.q = clarity.q || []).push(args);
		};
	window.clarity = clarity;

	clarity('consentv2', {
		ad_Storage: 'denied',
		analytics_Storage: 'denied',
	});

	const script = document.createElement('script');
	script.async = true;
	script.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
	script.dataset.comraidClarity = id;
	document.head.appendChild(script);
}

/** Clarity project "ComRaid Docs". The id is public (it ships in the page), so it lives in code. */
const CLARITY_PROJECT_ID = 'zb13v7pdfs';

/** Production builds only. */
export function initClarity(): void {
	if (shouldInitClarity(process.env.NODE_ENV === 'production', CLARITY_PROJECT_ID)) {
		loadClarity(CLARITY_PROJECT_ID);
	}
}
