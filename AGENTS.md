# AGENTS.md

Guidance for AI coding agents working in `comraid-io/docs` (docs.comraid.io).

## Role

Public developer documentation site. Not engineering/planning docs.

## OpenAPI

- Authoritative contract: ComRaid server `src/openapi/openapi.yaml`
- Site copy: `public/openapi.yaml`
- Sync with `pnpm run sync:openapi` (discovers `../server/src` in the workspace, or `COMRAID_SERVER_ROOT`)
- Do not invent API shapes that disagree with the server OpenAPI

## Stack

Vite + React + Tailwind CSS v4. Keep docs copy consistent with workspace [`../GLOSSARY.md`](../GLOSSARY.md): **Message** in the API (`/messages`), **Campaign** for Multi-send (`/campaigns`), **Notification** as the push-facing name in push docs. Unversioned public API paths.

## Checks

```bash
pnpm run check:all
pnpm run build
```
