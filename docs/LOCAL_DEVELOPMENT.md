# Local Development Guide

## Prerequisites

- **Node.js 22+** (uses native `node --test` runner alongside `tsx`)
- **npm** (or `bun` with `bun.lock`)

## Setup

1. Install dependencies using the lockfile:

   ```bash
   npm ci --legacy-peer-deps
   ```

   *(The `--legacy-peer-deps` flag resolves an optional `esbuild` peer dependency range mismatch in `vite@8` when installing via npm.)*

2. Optional environment configuration: copy `.env.example` to `.env.local` and adjust values as needed:
   - `PORT` (default `3000`, valid range `1`–`65535`)
   - `NODE_ENV` (`development`, `production`, or `test`)
   - `SITEFORGE_PROJECTS_DIR` (default `SiteForgeProjects`)
   - `SITEFORGE_MAX_BODY_MB` (default `12`, valid range `1`–`100`)
   - `GEMINI_API_KEY` (optional)

3. Start the local server (Express API + Vite dev middleware on `http://localhost:3000`):

   ```bash
   npm run dev
   ```

## Verification Scripts

| Command | Purpose |
| --- | --- |
| `npm run lint` | TypeScript check (`tsc --noEmit`) |
| `npm run typecheck` | Strict TypeScript check (`tsc --noEmit --strict`) |
| `npm test` | Run unit tests (`node --import tsx --test "src/**/*.test.ts"`) |
| `npm run check:standards` | Verify 2-space indentation and import ordering |
| `npm run audit:secrets` | Scan tracked source/config files for accidental secret patterns |
| `npm run audit:deps` | Run `npm audit --audit-level=high` |
| `npm run build` | Build production client bundle into `dist/` |
| `npm run build:report` | Print `dist/` asset sizes and verify JS bundle budget |

## CI Workflows

- `.github/workflows/ci.yml`: runs `npm ci --legacy-peer-deps`, `lint`, `check:standards`, `typecheck`, `test`, `build`, and `build:report` on pushes and pull requests to `main`.
- `.github/workflows/security-audit.yml`: runs secret scanning and dependency auditing on pushes, pull requests, and weekly schedules.
