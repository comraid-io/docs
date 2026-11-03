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

## OpenAPI

- Authoritative contract: ComRaid server `src/openapi/openapi.yaml`
- Site copy: `public/openapi.yaml` (public URL `/openapi.yaml`)
- Sync with `pnpm run sync:openapi` (discovers sibling `server/src` from docs or docs worktrees, or `COMRAID_SERVER_ROOT`)
- API Reference: Fumadocs OpenAPI under `/reference/api/...` (no Scalar)
- Do not invent API shapes that disagree with the server OpenAPI

## Stack

Fumadocs + Next.js (shipping) with a temporary legacy Vite SPA. Keep docs copy consistent with [`../planning/GLOSSARY.md`](../planning/GLOSSARY.md): **Member**, **Endpoint**, **Subscription**, **Message** (`/messages`), **Campaign** (`/campaigns` for Multi-send), **Notification** (push-facing name), **Single send**, **Broadcast**, **Multi-send**, and `external_user_id`. Delivery outcomes: sent, delivered, skipped, failed; Message statuses: scheduled, preparing, processing, completed, failed, cancelled. Identity verification uses a **JWT** (Login field `jwt`). Unversioned public API paths. The guide route `/notifications` is the push docs page; the API path is `/messages`.

## Checks

```bash
pnpm run check:all
pnpm run build
```
