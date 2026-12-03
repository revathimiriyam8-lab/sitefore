import type { ElementType, InspectorPanelDescriptor } from '../types/siteforge.ts';

const ALL_PANELS: Record<InspectorPanelDescriptor['id'], InspectorPanelDescriptor> = {
  layout: { id: 'layout', title: 'Layout & Sizing', supportsResponsive: true },
  typography: { id: 'typography', title: 'Typography', supportsResponsive: true },
  spacing: { id: 'spacing', title: 'Spacing', supportsResponsive: true },
  appearance: { id: 'appearance', title: 'Borders & Shadows', supportsResponsive: true },
  background: { id: 'background', title: 'Background & Gradient', supportsResponsive: true },
  states: { id: 'states', title: 'Interactive States', supportsResponsive: false },
};

const TEXT_ELEMENT_TYPES = new Set<ElementType>([
  'heading',
  'paragraph',
  'button',
  'link',
  'navbar',
  'form-field',
]);

export function getInspectorPanelsForElement(type: ElementType): InspectorPanelDescriptor[] {
  const panels: InspectorPanelDescriptor[] = [ALL_PANELS.layout, ALL_PANELS.spacing];
  if (TEXT_ELEMENT_TYPES.has(type)) {
    panels.push(ALL_PANELS.typography);
  }
  panels.push(ALL_PANELS.appearance, ALL_PANELS.background, ALL_PANELS.states);
  return panels;
}
