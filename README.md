# ComRaid Docs

Customer-facing documentation site for [docs.comraid.io](https://docs.comraid.io) (**Docs** surface).

Public hosts: Website https://comraid.io · Dashboard https://app.comraid.io · Docs https://docs.comraid.io · API https://api.comraid.io (unversioned paths: `/messages`, `/campaigns`, …). Canonical map: planning ADR 0011.

Vocabulary follows the workspace [`GLOSSARY.md`](../GLOSSARY.md): **Member**, **Endpoint**, **Subscription**, **Message**, **Notification** (push-facing guide name), **Campaign**, **Single send**, **Broadcast**, **Multi-send**, and `external_user_id`. The guide route `/notifications` is the push docs page; the API path is `/messages`.

This is the standalone `comraid-io/docs` repository. The ComRaid API/server lives in the sibling `server` repo under the local workspace (`../server`).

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

## Develop (Fumadocs + Next)

Primary local preview is the Fumadocs + Next app (API Reference via Fumadocs OpenAPI):

```bash
pnpm install
pnpm run sync:openapi
pnpm run dev
```

Open http://localhost:3000. MDX lives under `content/docs/`. Generated operation pages live
under `/reference/api/{tag}/{operationId}`. Quality gates (`pnpm run check:all`) cover OpenAPI
sync/validate, router coverage, contract examples, MDX copy/glossary consistency, OpenAPI
Reference operation coverage, and stub IA routes.

Legacy Vite SPA (temporary, until cutover):

```bash
pnpm run sync:openapi
pnpm run dev:vite
```

## Build

```bash
pnpm run build          # check:all + sync:openapi + next build
pnpm run build:vite     # legacy Vite production build (OpenAPI gates only)
```
