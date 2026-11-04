import {defineCloudflareConfig} from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

// Docs pages are fully prerendered (generateStaticParams, no revalidation), so
// serve the build-time HTML/RSC from Workers static assets. Without an
// incremental cache OpenNext re-renders every request, and heavy pages
// (Notifications, API Reference) exceed Worker resource limits.
export default {
	...defineCloudflareConfig({
		incrementalCache: staticAssetsIncrementalCache,
		enableCacheInterception: true,
	}),
	// `pnpm run build` is the OpenNext build (so Workers Builds always produces
	// .open-next/ for `wrangler deploy`); it calls back into this script for the
	// checks + Next build. Pointing at "build" here would recurse.
	buildCommand: 'pnpm run build:next',
};
