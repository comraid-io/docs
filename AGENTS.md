# AGENTS.md

Guidance for AI coding agents working in `comraid-io/docs` (docs.comraid.io).

## Role

Public developer documentation site. Not engineering/planning docs — those live in `comraid/internal-docs/`.

## OpenAPI

- Authoritative contract: ComRaid server `server/openapi/openapi.yaml`
- Site copy: `public/openapi.yaml`
- Sync with `pnpm run sync:openapi` (discovers `../comraid/server` in the workspace, or `COMRAID_SERVER_ROOT`)
- Do not invent API shapes that disagree with the server OpenAPI

## Stack

Vite + React + Tailwind CSS v4. Keep docs copy consistent with product terminology: **notifications** (not a second send resource), unversioned public API paths.

## Checks

```bash
pnpm run check:all
pnpm run build
```
