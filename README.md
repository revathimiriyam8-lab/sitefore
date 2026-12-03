<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# SiteForge — Visual Website Builder

A local-first React and TypeScript visual website builder with drag-and-drop component tree editing, responsive breakpoints, live preview, code inspection, local project persistence, backups, and standalone HTML/CSS/JS ZIP export.

## Quick Start

1. Install dependencies:
   ```bash
   npm ci --legacy-peer-deps
   ```
2. Optional: copy `.env.example` to `.env.local` to customize `PORT`, `SITEFORGE_PROJECTS_DIR`, or `GEMINI_API_KEY`.
3. Start the local server (`http://localhost:3000`):
   ```bash
   npm run dev
   ```

## Quality & Build Commands

- `npm run lint` — run TypeScript checks (`tsc --noEmit`)
- `npm run typecheck` — run strict TypeScript checks
- `npm test` — run unit tests (`node --import tsx --test`)
- `npm run check:standards` — check indentation and import ordering
- `npm run audit:secrets` — scan tracked files for secret patterns
- `npm run build` — produce production bundle in `dist/`
- `npm run build:report` — inspect bundle sizes against baseline budget

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Local Development Guide](docs/LOCAL_DEVELOPMENT.md)
