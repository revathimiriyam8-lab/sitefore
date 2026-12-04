# SiteForge 1.0.0 Release Notes

## Highlights
SiteForge is a local-first visual website builder powered by React, TypeScript, Vite, and an Express local project storage server (`SiteForgeProjects/`).

### Key Capabilities
- **Visual Drag-and-Drop Canvas:** Snap-to-grid guides, aspect-ratio resize handles, inline text editing, and desktop/laptop/tablet/mobile breakpoint previews.
- **Safe Static Code Export:** Multi-page HTML/CSS/JS export with semantic `<main id="main-content">` landmarks, relative offline asset paths, CSP-friendly delegated event scripts, and checksummed export manifests.
- **Local-First Storage & Recovery:** Atomic project saves, backup rotation, checksummed JSON archives, and React ErrorBoundary recovery.

### Verification
- Strict TypeScript (`tsc --noEmit --strict`), automated code standards (`check:standards`), secret scanning (`audit:secrets`), and 220+ unit/integration tests via `node --import tsx --test`.
