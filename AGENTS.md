# AGENTS.md

Guidance for AI coding agents working in `comraid-io/docs` (https://docs.comraid.io).

## Role

Public developer documentation site (**Docs** surface). Not engineering/planning docs.

## Public hosts

Canonical map: [`../planning/agent-docs/adr/0011-public-product-surface-hostnames.md`](../planning/agent-docs/adr/0011-public-product-surface-hostnames.md). Call the Member UI the **Dashboard** (not “the app”).

| Surface | Hostname |
|---------|----------|
| Website | https://comraid.io |
| Dashboard | https://app.comraid.io |
| Docs | https://docs.comraid.io |
| API | https://api.comraid.io |

## Stack

**Fumadocs + Next.js** only. Author pages as MDX under `content/docs/` (sidebar/meta from Fumadocs). App routes live under `app/`. Do not reintroduce a Vite SPA, React Router docs shell, or Scalar.

Keep docs copy consistent with [`../planning/GLOSSARY.md`](../planning/GLOSSARY.md): **Member**, **Endpoint**, **Subscription**, **Message** (`/messages`), **Campaign** (`/campaigns` for Multi-send), **Notification** (push-facing name), **Single send**, **Broadcast**, **Multi-send**, and `external_user_id`. Delivery outcomes: sent, delivered, skipped, failed; Message statuses: scheduled, preparing, processing, completed, failed, cancelled. Identity verification uses a **JWT** (Login field `jwt`). Unversioned public API paths. The guide route `/guides/notifications` is the push docs page; the API path is `/messages`.

## OpenAPI

- Authoritative contract: ComRaid server `src/openapi/openapi.yaml`
- Site copy: `public/openapi.yaml` (public URL `/openapi.yaml`)
- Sync with `pnpm run sync:openapi` (discovers sibling `server/src` from docs or docs worktrees, or `COMRAID_SERVER_ROOT`)
- API Reference: Fumadocs OpenAPI under `/reference/api/...` (no Scalar)
- Do not invent API shapes that disagree with the server OpenAPI

## Push payload contract

- Authoritative contract: sibling `planning/contracts/push-payload/contract.json` (ADR 0017)
- Vendored copy: `contracts/push-payload/contract.json` (committed; CI reads only this)
- Sync with `pnpm run sync:push-payload-contract` (or `COMRAID_PLANNING_ROOT`); locally run `pnpm run sync:push-payload-contract -- --check` after a contract change
- The single Reserved-key table lives on `/reference/notification-attribution`; `check:push-payload-contract` (in `check:all`) asserts it matches the vendored copy. SDK pages and acknowledgements link there instead of listing keys.

## Local workflow

```bash
pnpm install
pnpm run sync:openapi
pnpm run dev          # http://localhost:3000
pnpm run check:all
pnpm run build        # opennextjs-cloudflare build → build:next (check:all + sync:openapi + next build) → .open-next/
```

Cloudflare hosting uses **`@opennextjs/cloudflare`** (`wrangler.jsonc` → `.open-next/worker.js` + `.open-next/assets`). Prefer `pnpm run build:cloudflare` / `preview` / `deploy:staging` over raw `wrangler deploy`. Workers Builds deploys `main` to docs.comraid.io; keep the static-assets incremental cache in `open-next.config.ts` (see README → Production).

## Checks

```bash
pnpm run check:all
pnpm run build
```

`check:all` covers OpenAPI sync/validate, router coverage, contract examples, Push payload Reserved-key table vs vendored contract, MDX copy/glossary consistency, OpenAPI Reference operation coverage, stub IA routes, shipping-path (no Vite/Scalar leftovers), and Cloudflare OpenNext deploy-path shape.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
