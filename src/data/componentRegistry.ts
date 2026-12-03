import { COMPONENT_LIBRARY } from './components.ts';
import { canAcceptChildren } from '../engine/treeOps.ts';
import type {
  ComponentCategory,
  ComponentDefinition,
  ComponentPropSchema,
  ComponentRegistryEntry,
  ElementType,
} from '../types/siteforge.ts';

const ELEMENT_PROP_SCHEMAS: Partial<Record<ElementType, ComponentPropSchema[]>> = {
  heading: [
    { key: 'content', label: 'Heading Text', kind: 'text', required: true },
    { key: 'tag', label: 'Heading Level', kind: 'select', options: ['h1', 'h2', 'h3', 'h4'] },
  ],
  paragraph: [{ key: 'content', label: 'Body Copy', kind: 'text', required: true }],
  button: [
    { key: 'content', label: 'Button Label', kind: 'text', required: true },
    { key: 'href', label: 'Target URL', kind: 'url' },
  ],
  link: [
    { key: 'content', label: 'Link Label', kind: 'text', required: true },
    { key: 'href', label: 'Link URL', kind: 'url', required: true },
  ],
  image: [
    { key: 'src', label: 'Image Source', kind: 'url', required: true },
    { key: 'alt', label: 'Alt Text', kind: 'text', required: true },
  ],
};

const SEMANTIC_TAG_OPTIONS: Partial<Record<ElementType, string[]>> = {
  section: ['section', 'main', 'article', 'aside'],
  container: ['div', 'main', 'aside', 'figure'],
  card: ['article', 'section', 'div'],
  heading: ['h1', 'h2', 'h3', 'h4'],
  navbar: ['header', 'nav'],
  footer: ['footer'],
};

export function resolveSemanticTag(
  type: ElementType,
  requestedTag?: string,
  defaultTag = 'div'
): string {
  const allowed = SEMANTIC_TAG_OPTIONS[type];
  if (!allowed || allowed.length === 0) return defaultTag;
  if (requestedTag && allowed.includes(requestedTag)) {
    return requestedTag;
  }
  return allowed[0];
}

export function getElementPropSchema(type: ElementType): ComponentPropSchema[] {
  return ELEMENT_PROP_SCHEMAS[type] ?? [];
}

export function buildComponentRegistry(
  library: readonly ComponentDefinition[] = COMPONENT_LIBRARY
): Map<string, ComponentRegistryEntry> {
  const registry = new Map<string, ComponentRegistryEntry>();
  for (const def of library) {
    const sample = def.create();
    const semanticTags = SEMANTIC_TAG_OPTIONS[sample.type];
    registry.set(def.id, {
      id: def.id,
      type: sample.type,
      category: def.category,
      label: def.label,
      description: def.description,
      acceptsChildren: canAcceptChildren(sample.type),
      allowedTags: semanticTags && semanticTags.length > 0 ? [...semanticTags] : [sample.tag],
      propSchema: getElementPropSchema(sample.type),
      create: def.create,
    });
  }
  return registry;
}

export function getComponentDefinition(
  id: string,
  library: readonly ComponentDefinition[] = COMPONENT_LIBRARY
): ComponentDefinition | undefined {
  return library.find((item) => item.id === id);
}

export function searchComponentDefinitions(
  query: string,
  category: ComponentCategory | 'All',
  library: readonly ComponentDefinition[] = COMPONENT_LIBRARY
): ComponentDefinition[] {
  const q = query.trim().toLowerCase();
  return library.filter((c) => {
    const catMatch = category === 'All' || c.category === category;
    const textMatch =
      !q ||
      c.label.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q);
    return catMatch && textMatch;
  });
}
