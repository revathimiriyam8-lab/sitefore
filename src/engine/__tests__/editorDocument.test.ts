import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WEBSITE_TEMPLATES } from '../../data/templates.ts';
import {
  createEditorDocument,
  getActivePage,
  selectActivePage,
  setDocumentBreakpoint,
  setSelectedIds,
  updateActivePageTree,
} from '../editorDocument.ts';

describe('editorDocument', () => {
  it('initializes active page, switches pages safely, and validates selections', () => {
    const project = WEBSITE_TEMPLATES[0].createProject('Doc Test', 'doc-test');
    const firstPage = project.pages[0];
    const firstEl = firstPage.elements[0];

    const doc = createEditorDocument(project);
    assert.equal(getActivePage(doc)?.id, firstPage.id);
    assert.equal(doc.breakpoint, 'desktop');

    const withSelection = setSelectedIds(doc, [firstEl.id, 'non-existent', firstEl.id]);
    assert.deepEqual(withSelection.selectedIds, [firstEl.id]);

    const invalidSwitch = selectActivePage(withSelection, 'missing-page');
    assert.equal(invalidSwitch, withSelection);

    const mobileDoc = setDocumentBreakpoint(withSelection, 'mobile');
    assert.equal(mobileDoc.breakpoint, 'mobile');
  });

  it('updates active page elements immutably without mutating original document', () => {
    const project = WEBSITE_TEMPLATES[0].createProject('Immutable Doc', 'immutable-doc');
    const doc = createEditorDocument(project);
    const initialCount = getActivePage(doc)?.elements.length ?? 0;

    const updated = updateActivePageTree(
      doc,
      (els) => els.slice(0, Math.max(0, els.length - 1)),
      '2026-12-03T12:00:00.000Z'
    );

    assert.equal(getActivePage(doc)?.elements.length, initialCount);
    assert.equal(getActivePage(updated)?.elements.length, Math.max(0, initialCount - 1));
    assert.equal(updated.project.updatedAt, '2026-12-03T12:00:00.000Z');
  });
});
