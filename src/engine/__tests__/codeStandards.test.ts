import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkCodeStandards } from '../codeStandards.ts';

describe('codeStandards', () => {
  it('passes cleanly ordered imports and space-indented code', () => {
    const sample = [
      "import path from 'path';",
      "import { readFileSync } from 'node:fs';",
      "import { createId } from './treeOps.ts';",
      '',
      'export function ok(): string {',
      "  return path.join('a', createId('x'));",
      '}',
    ].join('\n');

    assert.deepEqual(checkCodeStandards(sample), []);
    assert.deepEqual(checkCodeStandards(''), []);
  });

  it('flags tab indentation and external imports placed after relative imports', () => {
    const bad = [
      "import { createId } from './treeOps.ts';",
      "import React from 'react';",
      'function badIndent() {',
      '\treturn true;',
      '}',
    ].join('\n');

    const issues = checkCodeStandards(bad);
    assert.equal(issues.length, 2);
    assert.equal(issues[0].rule, 'import-order');
    assert.equal(issues[1].rule, 'no-tab-indentation');
  });
});
