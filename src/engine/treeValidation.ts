import type { ElementType, SiteElement, SiteProject } from '../types/siteforge.ts';

export const MAX_TREE_DEPTH = 64;

export const VALID_ELEMENT_TYPES: ReadonlySet<ElementType> = new Set<ElementType>([
  'section',
  'container',
  'columns',
  'heading',
  'paragraph',
  'image',
  'button',
  'link',
  'card',
  'navbar',
  'footer',
  'hero',
  'testimonials',
  'pricing',
  'contact',
  'form',
  'form-field',
  'divider',
]);

export interface TreeValidationIssue {
  path: string;
  message: string;
}

export interface TreeValidationResult {
  valid: boolean;
  issues: TreeValidationIssue[];
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSafeAttributeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return true;
  if (trimmed.startsWith('javascript:') || trimmed.startsWith('vbscript:')) {
    return false;
  }
  if (trimmed.startsWith('data:') && !trimmed.startsWith('data:image/')) {
    return false;
  }
  return true;
}

function validateNode(
  node: unknown,
  path: string,
  depth: number,
  seenIds: Set<string>,
  issues: TreeValidationIssue[]
): void {
  if (depth > MAX_TREE_DEPTH) {
    issues.push({ path, message: `Element tree exceeds maximum nesting depth of ${MAX_TREE_DEPTH}.` });
    return;
  }

  if (!isPlainRecord(node)) {
    issues.push({ path, message: 'Element must be a plain object.' });
    return;
  }

  if (typeof node.id !== 'string' || node.id.trim().length === 0) {
    issues.push({ path: `${path}.id`, message: 'Element id must be a non-empty string.' });
  } else if (seenIds.has(node.id)) {
    issues.push({ path: `${path}.id`, message: `Duplicate element id "${node.id}".` });
  } else {
    seenIds.add(node.id);
  }

  if (typeof node.type !== 'string' || !VALID_ELEMENT_TYPES.has(node.type as ElementType)) {
    issues.push({ path: `${path}.type`, message: `Unsupported element type "${String(node.type)}".` });
  }

  if (typeof node.tag !== 'string' || !/^[a-zA-Z][a-zA-Z0-9-]*$/.test(node.tag)) {
    issues.push({ path: `${path}.tag`, message: 'Element tag must be a valid HTML tag name.' });
  }

  if (typeof node.name !== 'string') {
    issues.push({ path: `${path}.name`, message: 'Element name must be a string.' });
  }

  if (node.attributes !== undefined) {
    if (!isPlainRecord(node.attributes)) {
      issues.push({ path: `${path}.attributes`, message: 'Element attributes must be an object.' });
    } else {
      for (const [key, val] of Object.entries(node.attributes)) {
        if (typeof val !== 'string') {
          issues.push({ path: `${path}.attributes.${key}`, message: 'Attribute values must be strings.' });
          continue;
        }
        if ((key === 'href' || key === 'src') && !isSafeAttributeUrl(val)) {
          issues.push({ path: `${path}.attributes.${key}`, message: `Unsafe URL scheme in "${key}".` });
        }
      }
    }
  }

  if (node.styles !== undefined && !isPlainRecord(node.styles)) {
    issues.push({ path: `${path}.styles`, message: 'Element styles must be an object.' });
  }

  if (node.responsiveStyles !== undefined && !isPlainRecord(node.responsiveStyles)) {
    issues.push({ path: `${path}.responsiveStyles`, message: 'Element responsiveStyles must be an object.' });
  }

  if (!Array.isArray(node.children)) {
    issues.push({ path: `${path}.children`, message: 'Element children must be an array.' });
    return;
  }

  node.children.forEach((child, idx) => {
    validateNode(child, `${path}.children[${idx}]`, depth + 1, seenIds, issues);
  });
}

export function validateElementTree(tree: unknown): TreeValidationResult {
  const issues: TreeValidationIssue[] = [];
  if (!Array.isArray(tree)) {
    return {
      valid: false,
      issues: [{ path: '$', message: 'Element tree must be an array.' }],
    };
  }

  const seenIds = new Set<string>();
  tree.forEach((node, idx) => {
    validateNode(node, `$[${idx}]`, 0, seenIds, issues);
  });

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function validateProjectSchema(project: unknown): TreeValidationResult {
  const issues: TreeValidationIssue[] = [];
  if (!isPlainRecord(project)) {
    return {
      valid: false,
      issues: [{ path: '$', message: 'Project payload must be an object.' }],
    };
  }

  if (typeof project.name !== 'string' || project.name.trim().length === 0) {
    issues.push({ path: '$.name', message: 'Project name must be a non-empty string.' });
  }

  if (!isPlainRecord(project.theme)) {
    issues.push({ path: '$.theme', message: 'Project theme must be an object.' });
  }

  if (!Array.isArray(project.pages) || project.pages.length === 0) {
    issues.push({ path: '$.pages', message: 'Project must contain at least one page.' });
  } else {
    const seenIds = new Set<string>();
    project.pages.forEach((page, pageIdx) => {
      const pagePath = `$.pages[${pageIdx}]`;
      if (!isPlainRecord(page)) {
        issues.push({ path: pagePath, message: 'Page entry must be an object.' });
        return;
      }
      if (typeof page.id !== 'string' || page.id.trim().length === 0) {
        issues.push({ path: `${pagePath}.id`, message: 'Page id must be a non-empty string.' });
      }
      if (typeof page.slug !== 'string' || page.slug.trim().length === 0) {
        issues.push({ path: `${pagePath}.slug`, message: 'Page slug must be a non-empty string.' });
      }
      if (!Array.isArray(page.elements)) {
        issues.push({ path: `${pagePath}.elements`, message: 'Page elements must be an array.' });
        return;
      }
      page.elements.forEach((el, elIdx) => {
        validateNode(el, `${pagePath}.elements[${elIdx}]`, 0, seenIds, issues);
      });
    });
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function isValidElementTree(tree: unknown): tree is SiteElement[] {
  return validateElementTree(tree).valid;
}

export function isValidSiteProject(project: unknown): project is SiteProject {
  return validateProjectSchema(project).valid;
}
