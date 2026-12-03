import { ElementStyle, ElementType, SiteElement } from '../types/siteforge.ts';

let idCounter = 0;

export function createId(prefix = 'el'): string {
  idCounter = (idCounter + 1) % 100000;
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${Date.now().toString(36)}_${rand}${idCounter.toString(36)}`;
}

export const CONTAINER_TYPES = new Set<ElementType>([
  'section',
  'container',
  'columns',
  'card',
  'hero',
  'testimonials',
  'pricing',
  'contact',
  'form',
  'footer',
]);

export function canAcceptChildren(type: ElementType): boolean {
  return CONTAINER_TYPES.has(type);
}

export function cloneElementWithNewIds(node: SiteElement): SiteElement {
  return {
    ...node,
    id: createId(node.type.slice(0, 3)),
    attributes: { ...node.attributes },
    styles: { ...node.styles },
    responsiveStyles: {
      ...(node.responsiveStyles?.laptop ? { laptop: { ...node.responsiveStyles.laptop } } : {}),
      ...(node.responsiveStyles?.tablet ? { tablet: { ...node.responsiveStyles.tablet } } : {}),
      ...(node.responsiveStyles?.mobile ? { mobile: { ...node.responsiveStyles.mobile } } : {}),
    },
    interaction: node.interaction ? { ...node.interaction } : undefined,
    navItems: node.navItems
      ? node.navItems.map((item) => ({
          ...item,
          id: createId('nav'),
          children: item.children?.map((c) => ({ ...c, id: createId('sub') })),
        }))
      : undefined,
    formField: node.formField
      ? {
          ...node.formField,
          options: node.formField.options ? [...node.formField.options] : undefined,
        }
      : undefined,
    settings: node.settings ? { ...node.settings } : undefined,
    children: node.children.map(cloneElementWithNewIds),
  };
}

export function findElementById(tree: SiteElement[], id: string): SiteElement | null {
  for (const node of tree) {
    if (node.id === id) return node;
    if (node.children.length > 0) {
      const found = findElementById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function findParentAndIndex(
  tree: SiteElement[],
  id: string,
  parent: SiteElement | null = null
): { parent: SiteElement | null; index: number; list: SiteElement[] } | null {
  for (let i = 0; i < tree.length; i++) {
    if (tree[i].id === id) {
      return { parent, index: i, list: tree };
    }
    if (tree[i].children.length > 0) {
      const found = findParentAndIndex(tree[i].children, id, tree[i]);
      if (found) return found;
    }
  }
  return null;
}

export function isDescendant(root: SiteElement, targetId: string): boolean {
  if (root.id === targetId) return true;
  return root.children.some((child) => isDescendant(child, targetId));
}

export function updateElementById(
  tree: SiteElement[],
  id: string,
  updater: (el: SiteElement) => SiteElement
): SiteElement[] {
  return tree.map((node) => {
    if (node.id === id) {
      return updater(node);
    }
    if (node.children.length > 0) {
      const updatedChildren = updateElementById(node.children, id, updater);
      if (updatedChildren !== node.children) {
        return { ...node, children: updatedChildren };
      }
    }
    return node;
  });
}

export function deleteElementById(tree: SiteElement[], id: string): SiteElement[] {
  const result: SiteElement[] = [];
  for (const node of tree) {
    if (node.id === id) continue;
    result.push(
      node.children.length > 0
        ? { ...node, children: deleteElementById(node.children, id) }
        : node
    );
  }
  return result;
}

export type DropPosition = 'before' | 'after' | 'inside';

export function insertElementAt(
  tree: SiteElement[],
  targetId: string | null,
  position: DropPosition,
  newElement: SiteElement
): SiteElement[] {
  if (!targetId) {
    return [...tree, newElement];
  }

  let inserted = false;

  function recurse(nodes: SiteElement[]): SiteElement[] {
    const out: SiteElement[] = [];
    for (const node of nodes) {
      if (node.id === targetId) {
        inserted = true;
        if (position === 'before') {
          out.push(newElement, node);
        } else if (position === 'after') {
          out.push(node, newElement);
        } else {
          if (canAcceptChildren(node.type)) {
            out.push({ ...node, children: [...node.children, newElement] });
          } else {
            out.push(node, newElement);
          }
        }
      } else {
        out.push(
          node.children.length > 0
            ? { ...node, children: recurse(node.children) }
            : node
        );
      }
    }
    return out;
  }

  const next = recurse(tree);
  return inserted ? next : [...tree, newElement];
}

export function duplicateElementById(
  tree: SiteElement[],
  id: string
): { tree: SiteElement[]; duplicatedId: string | null } {
  const original = findElementById(tree, id);
  if (!original) return { tree, duplicatedId: null };
  const copy = cloneElementWithNewIds(original);
  copy.name = `${original.name} Copy`;
  const nextTree = insertElementAt(tree, id, 'after', copy);
  return { tree: nextTree, duplicatedId: copy.id };
}

export function moveElement(
  tree: SiteElement[],
  sourceId: string,
  targetId: string,
  position: DropPosition
): SiteElement[] {
  if (sourceId === targetId) return tree;
  const sourceNode = findElementById(tree, sourceId);
  if (!sourceNode) return tree;
  if (isDescendant(sourceNode, targetId)) return tree;
  const withoutSource = deleteElementById(tree, sourceId);
  return insertElementAt(withoutSource, targetId, position, sourceNode);
}

export function reorderElementSibling(
  tree: SiteElement[],
  id: string,
  direction: 'up' | 'down'
): SiteElement[] {
  function recurse(nodes: SiteElement[]): SiteElement[] {
    const idx = nodes.findIndex((n) => n.id === id);
    if (idx !== -1) {
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= nodes.length) return nodes;
      const copy = [...nodes];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    }
    return nodes.map((n) =>
      n.children.length > 0 ? { ...n, children: recurse(n.children) } : n
    );
  }
  return recurse(tree);
}

export function wrapElementInContainer(
  tree: SiteElement[],
  id: string
): { tree: SiteElement[]; wrapperId: string | null } {
  const target = findElementById(tree, id);
  if (!target) return { tree, wrapperId: null };

  const wrapper: SiteElement = {
    id: createId('con'),
    name: 'Group Container',
    type: 'container',
    tag: 'div',
    attributes: {},
    styles: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      padding: '24px',
      width: '100%',
    },
    responsiveStyles: {},
    children: [target],
  };

  function recurse(nodes: SiteElement[]): SiteElement[] {
    return nodes.map((node) => {
      if (node.id === id) return wrapper;
      if (node.children.length > 0) {
        return { ...node, children: recurse(node.children) };
      }
      return node;
    });
  }

  return { tree: recurse(tree), wrapperId: wrapper.id };
}

export function countTreeElements(tree: SiteElement[]): number {
  let total = 0;
  for (const node of tree) {
    total += 1 + countTreeElements(node.children);
  }
  return total;
}

export function resolveEffectiveStyle(
  element: SiteElement,
  breakpoint: 'desktop' | 'laptop' | 'tablet' | 'mobile'
): ElementStyle {
  let merged: ElementStyle = { ...element.styles };
  if (breakpoint === 'laptop' || breakpoint === 'tablet' || breakpoint === 'mobile') {
    merged = { ...merged, ...(element.responsiveStyles?.laptop || {}) };
  }
  if (breakpoint === 'tablet' || breakpoint === 'mobile') {
    merged = { ...merged, ...(element.responsiveStyles?.tablet || {}) };
  }
  if (breakpoint === 'mobile') {
    merged = { ...merged, ...(element.responsiveStyles?.mobile || {}) };
  }
  return merged;
}

export function collectElementImages(tree: SiteElement[]): string[] {
  const urls: string[] = [];
  function walk(nodes: SiteElement[]) {
    for (const node of nodes) {
      if (node.attributes?.src) {
        urls.push(node.attributes.src);
      }
      if (node.children.length > 0) walk(node.children);
    }
  }
  walk(tree);
  return urls;
}
