# SiteForge Backup & Restore User Guide

## Where Projects Are Stored
All SiteForge projects are stored locally in the `SiteForgeProjects/` directory (configured via `SITEFORGE_PROJECTS_DIR` if customized). Each project lives in its own folder:
- `project.json`: Current project document.
- `backups/`: Timestamped snapshots created during project saves.
- `uploads/`: Uploaded images and `.woff2` font files.

## Automatic Backup Rotation
SiteForge retains up to 20 recent backups per project by default (`DEFAULT_MAX_BACKUPS = 20`) and prunes older snapshots via `planBackupRotation` to keep disk usage bounded.

## Exporting & Restoring Portable Archives
1. **Create Archive**: Use `createProjectArchive(project)` to export a self-contained JSON envelope (`siteforge/archive-v1`) protected by an FNV-1a checksum.
2. **Restore Archive**: Use `restoreProjectArchive(rawArchive)` to verify the checksum, validate the element tree schema, and migrate older project versions to the current schema automatically.
3. **Corruption Protection**: If an archive is modified or truncated, checksum verification fails before overwriting any local project files.
