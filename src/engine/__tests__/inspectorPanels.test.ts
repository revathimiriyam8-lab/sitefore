import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getInspectorPanelsForElement } from '../inspectorPanels.ts';

describe('inspectorPanels', () => {
  it('returns typed inspector panels including typography for text-bearing elements', () => {
    const headingPanels = getInspectorPanelsForElement('heading');
    assert.ok(headingPanels.some((p) => p.id === 'typography'));
    assert.ok(headingPanels.some((p) => p.id === 'layout'));

    const dividerPanels = getInspectorPanelsForElement('divider');
    assert.equal(dividerPanels.some((p) => p.id === 'typography'), false);
    assert.ok(dividerPanels.some((p) => p.id === 'appearance'));
  });
});
