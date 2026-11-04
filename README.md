# ComRaid Docs

Customer-facing documentation site for [docs.comraid.io](https://docs.comraid.io) (**Docs** surface).

Public hosts: Website https://comraid.io · Dashboard https://app.comraid.io · Docs https://docs.comraid.io · API https://api.comraid.io (unversioned paths: `/messages`, `/campaigns`, …). Canonical map: planning ADR 0011.

Vocabulary follows the workspace [`GLOSSARY.md`](../GLOSSARY.md): **Member**, **Endpoint**, **Subscription**, **Message**, **Notification** (push-facing guide name), **Campaign**, **Single send**, **Broadcast**, **Multi-send**, and `external_user_id`. The guide route `/guides/notifications` is the push docs page; the API path is `/messages`.

This is the standalone `comraid-io/docs` repository. The ComRaid API/server lives in the sibling `server` repo under the local workspace (`../server`).

## Stack

**Fumadocs + Next.js.** Author MDX under `content/docs/`. The API Reference is generated with Fumadocs OpenAPI (no Scalar). There is no Vite SPA in the shipping path.

## OpenAPI source of truth

Authoritative contract: **`src/openapi/openapi.yaml`** in the ComRaid server repo.

`public/openapi.yaml` is the site copy at `/openapi.yaml`. Edit the server file,
then sync — do not maintain a divergent public-only contract.

When developing in the `comraid-io` workspace, sync auto-discovers `../server/src`.
Override with `COMRAID_SERVER_ROOT` if needed.

```bash
# After editing src/openapi/openapi.yaml (normal path):
pnpm run sync:openapi

# Bootstrap / overwrite public-only drift:
FORCE_OPENAPI_SYNC=1 pnpm run sync:openapi

# Release / CI: fail if the copies diverge (when server is present)
pnpm run check:openapi
```

`pnpm run sync:openapi` overwrites a stale public file when it still matches the last
sync stamp, but refuses when public was edited independently (unless
`FORCE_OPENAPI_SYNC=1`). Standalone CI builds (no sibling server) keep the checked-in
public file.

## Develop

```bash
pnpm install
pnpm run sync:openapi
pnpm run dev
```

Open http://localhost:3000. MDX lives under `content/docs/`. Generated operation pages live
under `/reference/api/{tag}/{operationId}`.

## Checks and build

```bash
pnpm run check:all      # OpenAPI, routes, contracts, copy, reference, stubs, shipping path, Cloudflare path
pnpm run build          # opennextjs-cloudflare build → build:next (check:all + sync:openapi + next build) → .open-next/
```

## Cloudflare (OpenNext)

Docs ships to Cloudflare Workers via **`@opennextjs/cloudflare`** (adapts `next build`). Tip Cloudflare docs recommend vinext for *new* Next apps; this repo stays on OpenNext because Fumadocs MDX + OpenAPI need a standard `next build` pipeline. Worker name remains `docs`. Pin `compatibility_date` to ≤ the local workerd max (currently `2026-10-30` with wrangler 4.156.x) so `pnpm run preview` starts.

```bash
pnpm run check:cloudflare            # wrangler OpenNext shape (also in check:all)
pnpm run build:cloudflare             # opennextjs-cloudflare build → .open-next/
pnpm run check:cloudflare:artifacts  # require .open-next/worker.js + assets
pnpm run preview                     # Workers-runtime local preview
pnpm run deploy:staging              # deploy Worker (needs Cloudflare auth)
```

Local Node preview remains `pnpm run dev`. Prefer `opennextjs-cloudflare` scripts over raw `wrangler deploy`.

**Deploy proof (ticket 11):** `wrangler deploy --dry-run` succeeded after OpenNext build (Worker + `.open-next/assets` upload shape). Live `*.workers.dev` / staging upload is blocked without Cloudflare login (`wrangler whoami` unauthenticated; no `CLOUDFLARE_API_TOKEN`). Run `wrangler login` then `pnpm run deploy:staging` for a real staging Worker.

### Production cutover notes (ticket 13)

**Production deploy is deferred** (local browser verify first). Do **not** flip docs.comraid.io until a human runs the steps below with Cloudflare auth.

When cutting over:

1. Auth: `wrangler login` (or export `CLOUDFLARE_API_TOKEN` with Workers deploy scope).
2. Confirm staging/preview Worker serves Fumadocs routes (Vite SPA already removed from the repo shipping path).
3. Keep Worker **`name`: `docs`** and the existing docs.comraid.io route/custom domain binding.
4. Config flip already landed in-repo: SPA `assets.directory: dist` + `not_found_handling: single-page-application` → OpenNext `main: .open-next/worker.js` + `assets.directory: .open-next/assets` (binding `ASSETS`, `nodejs_compat`).
5. Build/deploy: `pnpm run build:cloudflare` then `pnpm run deploy:staging` (or Workers Builds running `opennextjs-cloudflare build` / deploy). Build must produce `.open-next/` (gitignored).
6. Smoke production: `pnpm run check:smoke` (defaults to `https://docs.comraid.io`). Paths: `/`, Get Started, an SDK, a Guide, Dashboard, API Reference, `/openapi.yaml`.
7. **Rollback:** redeploy the previous Worker version from the Cloudflare dashboard (Workers → `docs` → Deployments → rollback), or redeploy a known-good prior commit with the same `wrangler.jsonc` Worker name if the previous upload is still available.
8. Optional later: R2 incremental cache binding `NEXT_INC_CACHE_R2_BUCKET` in `wrangler.jsonc` + `open-next.config.ts`.

**Local smoke (preferred until cutover):**

```bash
pnpm run sync:openapi && pnpm run dev   # http://127.0.0.1:3000
DOCS_BASE_URL=http://127.0.0.1:3000 pnpm run check:smoke
```
