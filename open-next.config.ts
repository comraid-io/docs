import {defineCloudflareConfig} from '@opennextjs/cloudflare';

// Incremental cache (R2) is optional; enable when a NEXT_INC_CACHE_R2_BUCKET
// binding is provisioned for production. Preview/staging works without it.
export default {
	...defineCloudflareConfig(),
	// `pnpm run build` is the OpenNext build (so Workers Builds always produces
	// .open-next/ for `wrangler deploy`); it calls back into this script for the
	// checks + Next build. Pointing at "build" here would recurse.
	buildCommand: 'pnpm run build:next',
};
