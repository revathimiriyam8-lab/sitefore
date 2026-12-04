import type { ComponentRegistryEntry, InspectorPanelDescriptor } from '../types/siteforge.ts';

export interface SiteForgePluginManifest {
  id: string;
  name: string;
  version: string;
  apiVersion: '1.0';
}

export interface SiteForgePlugin {
  manifest: SiteForgePluginManifest;
  components?: ComponentRegistryEntry[];
  inspectorPanels?: InspectorPanelDescriptor[];
}

export function registerPluginSafely(
  registry: Map<string, SiteForgePlugin>,
  plugin: SiteForgePlugin
): { ok: boolean; error?: string } {
  const id = plugin.manifest.id.trim();
  if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(id)) {
    return { ok: false, error: 'Plugin ID must be lowercase alphanumeric with hyphens.' };
  }
  if (plugin.manifest.apiVersion !== '1.0') {
    return { ok: false, error: `Unsupported plugin API version: ${plugin.manifest.apiVersion}` };
  }
  if (registry.has(id)) {
    return { ok: false, error: `Plugin "${id}" is already registered.` };
  }
  registry.set(id, plugin);
  return { ok: true };
}
