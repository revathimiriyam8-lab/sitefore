# SiteForge 1.0 Release Candidate Checklist

- [x] Phases 1–10 (PRs 001–100) implemented and merged into `main`.
- [x] `npm run check:standards` passes across all TypeScript files.
- [x] `npm run check:lockfile` verifies lockfile v2+ integrity and HTTPS registries.
- [x] `npm run audit:secrets` passes with zero secret findings.
- [x] `npm run lint` and `npm run typecheck` (`tsc --noEmit --strict`) pass.
- [x] `npm test` (`node --import tsx --test "src/**/*.test.ts"`) passes all suites.
- [x] `npm run build` and `npm run build:report` succeed cleanly.
- [x] GitHub Actions CI, Security Audit, and Release workflows configured under `.github/workflows/`.
