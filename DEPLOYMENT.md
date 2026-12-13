# SachCheck AI — Frontend Deployment (Cloudflare Workers)

Next.js 16 App Router, deployed with the official OpenNext Cloudflare adapter
(`@opennextjs/cloudflare`). Next 16.5.1 satisfies the adapter's peer range
(`next >=15.5.29 <16 || >=16.4.5`), so no framework migration is required.

## Files

- `wrangler.jsonc` — Worker name, `nodejs_compat`, assets and self-reference bindings
- `open-next.config.ts` — adapter config (default in-memory incremental cache)
- `public/_headers` — immutable caching for `/_next/static/*`

Build output `.open-next/` is git-ignored.

## Scripts

    npm run cf-build    # build the Worker bundle only
    npm run preview     # build + run locally in workerd
    npm run deploy      # build + deploy to Cloudflare
    npm run cf-typegen  # regenerate cloudflare-env.d.ts

## Required build variable

`NEXT_PUBLIC_API_BASE` is inlined by Next at **build** time, so it must be
present when the Worker is built:

    NEXT_PUBLIC_API_BASE=https://api.sachcheck.tech

- **Workers Builds (CI):** Workers & Pages -> the project -> Settings ->
  Build -> *Build variables and secrets*.
- **Local deploy:** set it in the shell before `npm run deploy`, or in a local
  `.env.production`. That file is deliberately **git-ignored** and must stay so.

Without it the bundle falls back to `http://localhost:8000` and production will
fail with CORS and connection errors.

If you set any runtime variables in the Cloudflare dashboard, deploy with
`opennextjs-cloudflare deploy -- --keep-vars` so the deploy does not clear them.

## First deploy

    npx wrangler login
    NEXT_PUBLIC_API_BASE=https://api.sachcheck.tech npm run deploy

This publishes to `sachcheck-frontend.<your-subdomain>.workers.dev`. Confirm
the real URL from the deploy output — do not assume it.

## Custom domain: sachcheck.tech

`sachcheck.tech` must first be an **active zone** in this Cloudflare account
(Add a site, then repoint the registrar's nameservers to the two Cloudflare
nameservers shown). A Custom Domain cannot be attached to a hostname that
already has a conflicting CNAME record.

Then either attach it in the dashboard (Worker -> Settings -> Domains & Routes
-> Add -> Custom Domain), or uncomment the `routes` block in `wrangler.jsonc`:

    "routes": [
      { "pattern": "sachcheck.tech", "custom_domain": true },
      { "pattern": "www.sachcheck.tech", "custom_domain": true }
    ]

Cloudflare creates the DNS records and the TLS certificate automatically.
Custom Domains match an exact hostname, so apex and `www` are listed separately.

## Backend API subdomain

`api.sachcheck.tech` is a **DNS record in the same zone**, not a Worker route:

| Type | Name | Target | Proxy |
| --- | --- | --- | --- |
| CNAME | `api` | the Render service hostname (`<service>.onrender.com`) | Proxied |

Take the Render hostname from the Render dashboard after the service exists.
The backend's `CORS_ORIGINS` must list `https://sachcheck.tech` and
`https://www.sachcheck.tech` — the origins the browser sends, not the API host.
