# ComRaid Docs

Customer-facing documentation site for [docs.comraid.io](https://docs.comraid.io).

Public API base: `https://api.comraid.io` (unversioned paths).

This is the standalone `comraid-io/docs` repository. The ComRaid API/server lives in the sibling `comraid` repo under the local workspace (`../comraid`).

## OpenAPI source of truth

Authoritative contract: **`server/openapi/openapi.yaml`** in the ComRaid server repo.

`public/openapi.yaml` is the site copy at `/openapi.yaml`. Edit the server file,
then sync — do not maintain a divergent public-only contract.

When developing in the `comraid-io` workspace, sync auto-discovers `../comraid/server`.
Override with `COMRAID_SERVER_ROOT` if needed.

```bash
# After editing server/openapi/openapi.yaml (normal path):
pnpm run sync:openapi

# Bootstrap / overwrite public-only drift:
FORCE_OPENAPI_SYNC=1 pnpm run sync:openapi

# Release / CI: fail if the copies diverge (when server is present)
pnpm run check:openapi
```

`pnpm run build` runs `check:openapi` then `sync:openapi`. Sync overwrites a stale
public file when it still matches the last sync stamp, but refuses when public was
edited independently (unless `FORCE_OPENAPI_SYNC=1`).

Standalone CI builds (no sibling server) keep the checked-in public file.

## Develop

```bash
pnpm install
pnpm run sync:openapi
pnpm run dev
```

## Build

```bash
pnpm run build
```

Engineering/planning markdown lives in `comraid/internal-docs/`, not this repo.
