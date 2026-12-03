export type EditorHelpTopicId =
  | 'canvas'
  | 'inspector'
  | 'layers'
  | 'pages'
  | 'preview'
  | 'export';

export interface ContextualHelpEntry {
  topic: EditorHelpTopicId;
  title: string;
  summary: string;
  tips: string[];
}

export const CONTEXTUAL_HELP_ENTRIES: Record<
  EditorHelpTopicId,
  ContextualHelpEntry
> = {
  canvas: {
    topic: 'canvas',
    title: 'Visual Canvas',
    summary: 'Drag blocks from the sidebar, double-click text to edit inline, or use arrow keys to navigate.',
    tips: [
      'Hold Shift while resizing to preserve aspect ratio.',
      'Press Delete or Backspace to remove the selected element.',
    ],
  },
  inspector: {
    topic: 'inspector',
    title: 'Style & Property Inspector',
    summary: 'Customize typography, spacing, borders, and responsive breakpoint overrides.',
    tips: [
      'Switch to Tablet or Mobile breakpoint to set device-specific overrides.',
      'Lock an element to prevent accidental edits or drags.',
    ],
  },
  layers: {
    topic: 'layers',
    title: 'Layers & Structure',
    summary: 'Inspect the nested DOM hierarchy and reorder sibling elements.',
    tips: [
      'Use symbols to reuse shared headers or footers across pages.',
    ],
  },
  pages: {
    topic: 'pages',
    title: 'Multi-Page Manager',
    summary: 'Create secondary pages and configure per-page SEO titles and descriptions.',
    tips: [
      'Link buttons to internal pages using #page:<slug>.',
    ],
  },
  preview: {
    topic: 'preview',
    title: 'Live Preview',
    summary: 'Test interactive navigation, forms, and responsive layouts in a sandboxed iframe.',
    tips: [
      'Check the console panel for runtime warnings or errors.',
    ],
  },
  export: {
    topic: 'export',
    title: 'Static Website Export',
    summary: 'Download a standalone HTML/CSS/JS ZIP bundle with zero backend dependencies.',
    tips: [
      'Run preflight validation to catch broken internal links or missing alt text.',
    ],
  },
};

export function getContextualHelp(
  topic: EditorHelpTopicId
): ContextualHelpEntry {
  return CONTEXTUAL_HELP_ENTRIES[topic];
}
