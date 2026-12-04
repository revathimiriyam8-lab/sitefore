# SiteForge Plugin Extension Interface (RFC)

## Overview
This proposal defines a declarative, capability-scoped plugin interface (`SiteForgePlugin`) for extending SiteForge with custom component blocks and inspector panels without granting arbitrary DOM or filesystem access.

## Contract (`apiVersion: '1.0'`)
- `manifest`: `{ id, name, version, apiVersion }`
- `components?`: `ComponentRegistryEntry[]`
- `inspectorPanels?`: `InspectorPanelDescriptor[]`

## Safety Guarantees
- Plugin IDs must match `^[a-z0-9][a-z0-9-]{1,63}$`.
- Duplicate plugin registrations are rejected deterministically.
- All generated HTML/CSS/URLs from plugin components pass through SiteForge's standard sanitizers (`attributeSanitizer`, `cssValidation`).
