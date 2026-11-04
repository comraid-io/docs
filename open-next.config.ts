import {defineCloudflareConfig} from '@opennextjs/cloudflare';

// Incremental cache (R2) is optional; enable when a NEXT_INC_CACHE_R2_BUCKET
// binding is provisioned for production. Preview/staging works without it.
export default defineCloudflareConfig();
