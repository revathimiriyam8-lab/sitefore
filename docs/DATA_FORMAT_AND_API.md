# SiteForge Data Format & Local API Reference

## Project Storage Layout (`SiteForgeProjects/<slug>/`)
- `project.json` — Primary `SiteProject` document (`schemaVersion: 2`).
- `backups/` — Timestamped JSON snapshots managed with bounded backup rotation.
- `uploads/` — Local image and `.woff2` font assets validated before storage.

## Core Data Types
- **`SiteProject`**: `{ schemaVersion, slug, name, description, createdAt, updatedAt, theme, breakpoints, pages, assets, customComponents }`
- **`SitePage`**: `{ id, name, slug, title, description, seo?, elements, customHtmlOverride?, customCss?, customJs? }`
- **`SiteElement`**: `{ id, type, tag, name, content?, attributes, styles, responsiveStyles, children, symbolId?, hidden?, locked? }`

## Interchange Formats
- **Archive Envelope (`siteforge/archive-v1`)**: `{ format, archivedAt, checksum, project }` with deterministic FNV-1a integrity verification.
- **Export Manifest (`siteforge/export-manifest-v1`)**: `{ format, projectSlug, generatedAt, totalFiles, totalBytes, files[] }`.

## Local Express API Endpoints
- `GET /api/projects` — List project summaries.
- `POST /api/projects` — Create a new project.
- `GET /api/projects/:slug` — Load and migrate `project.json`.
- `PUT /api/projects/:slug` — Save updated `project.json` with path confinement and schema validation.
- `DELETE /api/projects/:slug` — Delete a project directory.
- `GET /api/projects/:slug/backups` — List project backups.
- `POST /api/projects/:slug/export` — Export standalone static HTML/CSS/JS bundle.
