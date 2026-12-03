import { cloneElementWithNewIds, createId } from './treeOps.ts';
import type {
  ComponentCategory,
  CustomComponent,
  SiteElement,
  SiteProject,
} from '../types/siteforge.ts';

export function createSymbolFromElement(
  element: SiteElement,
  name?: string,
  category: ComponentCategory = 'Content'
): CustomComponent {
  const cleanName = name?.trim() || `${element.name} Block`;
  const templateRoot = cloneElementWithNewIds(element);
  delete templateRoot.symbolId;

  return {
    id: createId('cmp'),
    name: cleanName,
    category,
    createdAt: new Date().toISOString(),
    element: templateRoot,
  };
}

export function instantiateSymbol(symbol: CustomComponent): SiteElement {
  const instance = cloneElementWithNewIds(symbol.element);
  return {
    ...instance,
    symbolId: symbol.id,
  };
}

export function detachSymbolInstance(element: SiteElement): SiteElement {
  if (!element.symbolId) return element;
  const copy: SiteElement = { ...element };
  delete copy.symbolId;
  return copy;
}

function syncElementsTree(
  elements: SiteElement[],
  symbol: CustomComponent
): SiteElement[] {
  return elements.map((node) => {
    if (node.symbolId === symbol.id) {
      const fresh = cloneElementWithNewIds(symbol.element);
      return {
        ...fresh,
        id: node.id,
        symbolId: symbol.id,
      };
    }
    if (node.children.length > 0) {
      const nextChildren = syncElementsTree(node.children, symbol);
      if (nextChildren !== node.children) {
        return { ...node, children: nextChildren };
      }
    }
    return node;
  });
}

export function syncSymbolInstances(
  project: SiteProject,
  symbolId: string
): SiteProject {
  const symbol = project.customComponents.find((c) => c.id === symbolId);
  if (!symbol) return project;

  return {
    ...project,
    pages: project.pages.map((page) => ({
      ...page,
      elements: syncElementsTree(page.elements, symbol),
    })),
  };
}
