import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WEBSITE_TEMPLATES } from '../../data/templates.ts';
import {
  createSymbolFromElement,
  detachSymbolInstance,
  instantiateSymbol,
  syncSymbolInstances,
} from '../symbols.ts';
import type { SiteElement } from '../../types/siteforge.ts';

function makeBanner(content = 'Initial Banner'): SiteElement {
  return {
    id: 'banner-src',
    name: 'Promo Banner',
    type: 'card',
    tag: 'div',
    content,
    children: [],
    attributes: {},
    styles: { padding: '16px' },
    responsiveStyles: {},
  };
}

describe('symbols', () => {
  it('creates reusable symbols, instantiates linked copies, and syncs updates across pages', () => {
    const baseProject = WEBSITE_TEMPLATES[0].createProject('Symbols', 'symbols');
    const symbol = createSymbolFromElement(makeBanner(), 'Hero CTA');
    const instA = instantiateSymbol(symbol);
    const instB = instantiateSymbol(symbol);

    assert.equal(instA.symbolId, symbol.id);
    assert.notEqual(instA.id, instB.id);

    const updatedSymbol = {
      ...symbol,
      element: { ...symbol.element, content: 'Updated Banner' },
    };

    const projectWithSymbols = {
      ...baseProject,
      customComponents: [updatedSymbol],
      pages: [
        { ...baseProject.pages[0], elements: [instA] },
        { ...baseProject.pages[0], id: 'pg-2', slug: 'about', elements: [instB] },
      ],
    };

    const synced = syncSymbolInstances(projectWithSymbols, symbol.id);
    assert.equal(synced.pages[0].elements[0].id, instA.id);
    assert.equal(synced.pages[0].elements[0].content, 'Updated Banner');
    assert.equal(synced.pages[1].elements[0].content, 'Updated Banner');
  });

  it('detaches symbol instances and ignores missing symbol IDs cleanly', () => {
    const symbol = createSymbolFromElement(makeBanner());
    const inst = instantiateSymbol(symbol);
    const detached = detachSymbolInstance(inst);
    assert.equal(detached.symbolId, undefined);
    assert.equal(detachSymbolInstance(detached), detached);

    const baseProject = WEBSITE_TEMPLATES[0].createProject('Missing Sym', 'missing-sym');
    assert.equal(syncSymbolInstances(baseProject, 'non-existent'), baseProject);
  });
});
