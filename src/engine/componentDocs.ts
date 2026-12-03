import { buildComponentRegistry } from '../data/componentRegistry.ts';
import type { ComponentCategory, ComponentRegistryEntry } from '../types/siteforge.ts';

export interface ComponentDocEntry {
  id: string;
  label: string;
  category: ComponentCategory;
  description: string;
  defaultTag: string;
  acceptsChildren: boolean;
  propCount: number;
}

export function buildComponentGalleryDocs(
  registry: Map<string, ComponentRegistryEntry> = buildComponentRegistry()
): ComponentDocEntry[] {
  const docs: ComponentDocEntry[] = [];
  for (const entry of registry.values()) {
    docs.push({
      id: entry.id,
      label: entry.label,
      category: entry.category,
      description: entry.description,
      defaultTag: entry.allowedTags[0] || 'div',
      acceptsChildren: entry.acceptsChildren,
      propCount: entry.propSchema.length,
    });
  }
  return docs;
}

export function groupComponentDocsByCategory(
  docs: readonly ComponentDocEntry[]
): Record<string, ComponentDocEntry[]> {
  const grouped: Record<string, ComponentDocEntry[]> = {};
  for (const doc of docs) {
    if (!grouped[doc.category]) {
      grouped[doc.category] = [];
    }
    grouped[doc.category].push(doc);
  }
  return grouped;
}
