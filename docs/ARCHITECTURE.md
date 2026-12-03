# SiteForge Architecture

SiteForge is a local-first React + TypeScript visual website builder backed by a lightweight Express server (`server.ts`) and Vite middleware. No external database is required; projects, assets, backups, and ZIP exports are stored directly on disk.

## High-Level Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Entry & Routing | `src/App.tsx`, `src/main.tsx` | Switches between landing view, project dashboard, and editor workspace |
| Editor UI | `src/components/*` | `VisualCanvas`, `LeftSidebar`, `RightInspector`, `CodeEditorView`, `LivePreviewView`, `DashboardView`, `SettingsModal` |
| Domain & Engine | `src/engine/*`, `src/types/siteforge.ts` | Immutable tree operations (`treeOps.ts`), schema validation (`treeValidation.ts`), HTML/CSS/JS export (`codeGenerator.ts`), API error helpers (`apiErrors.ts`), standards & bundle checks |
| Data & Templates | `src/data/components.ts`, `src/data/templates.ts` | Component library definitions and starter website templates |
| Client API | `src/api/projectsApi.ts` | Typed `fetch` wrappers for `/api/projects/*` endpoints |
| Local Server | `server.ts`, `src/server/*` | Express REST API, runtime env validation (`envConfig.ts`), confined path/slug checks (`pathSecurity.ts`), secret scanner (`securityScan.ts`), Vite dev/static serving |

## Local-First Storage Layout

By default, projects live under `SiteForgeProjects/<slug>/` (configurable via `SITEFORGE_PROJECTS_DIR`):

- `project.json` — full `SiteProject` document (pages, element trees, theme tokens, breakpoints, asset metadata, custom components)
- `assets/` — uploaded local images (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`)
- `backups/` — timestamped JSON snapshots (`backup-*.json`)
- `exports/` — generated standalone static website ZIP archives

## Request Validation & Security Boundaries

- **Path confinement:** `resolveConfined`, `validateSlug`, and `validateFilename` in `src/server/pathSecurity.ts` reject traversal (`..`), null bytes, drive prefixes, and Windows reserved device names.
- **Tree schema validation:** `validateProjectSchema` and `validateElementTree` in `src/engine/treeValidation.ts` verify element types, unique IDs, tag names, safe URL schemes, and nesting depth (`MAX_TREE_DEPTH = 64`).
- **Structured API errors:** `toApiErrorPayload` in `src/engine/apiErrors.ts` normalizes HTTP error responses and prevents leaking internal error details on `500` responses.
