import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * SachCheck AI frontend — OpenNext Cloudflare adapter config.
 *
 * Default (in-memory) incremental cache is sufficient: the app has no ISR
 * pages. `/` `/dashboard` `/history` `/investigate` are static and
 * `/investigations/[id]` is server-rendered on demand against the API.
 *
 * To add a durable cache later, create an R2 bucket, bind it as
 * NEXT_INC_CACHE_R2_BUCKET in wrangler.jsonc, and pass
 * `incrementalCache: r2IncrementalCache` below.
 */
export default defineCloudflareConfig({});
