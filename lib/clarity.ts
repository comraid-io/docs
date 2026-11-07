type ClarityFn = {
	(...args: unknown[]): void;
	q?: unknown[];
};

declare global {
	interface Window {
		clarity?: ClarityFn;
	}
}

export function shouldInitClarity(
	isProd: boolean,
	projectId: string | undefined,
): boolean {
	return isProd && typeof projectId === "string" && projectId.trim().length > 0;
}

/**
 * Inject the Clarity tag. Cookies stay off (consent denied) so no banner is
 * needed; Balanced masking is a Clarity project setting (infra ticket 19).
 */
export function loadClarity(projectId: string): void {
	const id = projectId.trim();
	if (typeof document === "undefined" || !id) {
		return;
	}
	const alreadyLoaded = Array.from(
		document.querySelectorAll("script[data-comraid-clarity]"),
	).some((node) => node.getAttribute("data-comraid-clarity") === id);
	if (alreadyLoaded) {
		return;
	}

	const w = window;
	w.clarity =
		w.clarity ||
		function (...args: unknown[]) {
			(w.clarity!.q = w.clarity!.q || []).push(args);
		};

	const script = document.createElement("script");
	script.async = true;
	script.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
	script.dataset.comraidClarity = id;
	document.head.appendChild(script);

	w.clarity("consentv2", {
		ad_Storage: "denied",
		analytics_Storage: "denied",
	});
}

/** Production builds only; no-op when NEXT_PUBLIC_CLARITY_PROJECT_ID is unset. */
export function initClarity(): void {
	const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
	if (!shouldInitClarity(process.env.NODE_ENV === "production", projectId)) {
		return;
	}
	loadClarity(projectId!);
}
