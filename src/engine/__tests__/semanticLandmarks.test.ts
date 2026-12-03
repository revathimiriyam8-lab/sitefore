import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteElement } from '../../types/siteforge.ts';

import {
  auditDocumentLandmarks,
  partitionTopLevelLandmarks,
} from '../semanticLandmarks.ts';

function makeEl(id: string, type: SiteElement['type'], tag: string): SiteElement {
  return {
    id,
    type,
    tag,
    name: id,
    attributes: {},
    styles: {},
    responsiveStyles: {},
    children: [],
  };
}

test('semanticLandmarks', async (t) => {
  await t.test('partitions top-level elements into header, main, and footer regions', () => {
    const elements = [
      makeEl('nav-1', 'navbar', 'nav'),
      makeEl('hero-1', 'hero', 'section'),
      makeEl('foot-1', 'footer', 'footer'),
    ];
    const partitioned = partitionTopLevelLandmarks(elements);
    assert.equal(partitioned.headerElements.length, 1);
    assert.equal(partitioned.mainElements.length, 1);
    assert.equal(partitioned.footerElements.length, 1);
  });

  await t.test('audits exported HTML for single main landmark and reports missing/duplicate main', () => {
    const valid = auditDocumentLandmarks(
      '<body><header></header><main id="main-content"></main><footer></footer></body>'
    );
    assert.equal(valid.hasMain, true);
    assert.equal(valid.hasHeader, true);
    assert.equal(valid.hasFooter, true);
    assert.deepEqual(valid.issues, []);

    const missing = auditDocumentLandmarks('<body><div>No main</div></body>');
    assert.equal(missing.hasMain, false);
    assert.equal(missing.issues.length, 1);
  });
});
