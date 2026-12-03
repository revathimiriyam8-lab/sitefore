import assert from 'node:assert/strict';
import test from 'node:test';

import type { ThemeTokens } from '../../types/siteforge.ts';

import {
  buildThemeCssVariablesBlock,
  deduplicateCssDeclarations,
} from '../cssVariables.ts';

const SAMPLE_THEME: ThemeTokens = {
  id: 'default',
  name: 'Default',
  primary: '#2563eb',
  secondary: '#0f172a',
  accent: '#10b981',
  background: '#ffffff',
  surface: '#f8fafc',
  text: '#0f172a',
  mutedText: '#64748b',
  border: '#e2e8f0',
  headingFont: 'Plus Jakarta Sans',
  bodyFont: 'DM Sans',
  borderRadius: '10px',
};

test('cssVariables', async (t) => {
  await t.test('builds :root CSS variables block from theme tokens', () => {
    const block = buildThemeCssVariablesBlock(SAMPLE_THEME);
    assert.match(block, /:root \{/);
    assert.match(block, /--sf-primary: #2563eb;/);
    assert.match(block, /--sf-radius: 10px;/);
  });

  await t.test('deduplicates CSS declarations keeping the last override', () => {
    const deduped = deduplicateCssDeclarations([
      ['color', '#000000'],
      ['padding', '12px'],
      ['color', '#ffffff'],
      ['margin', ''],
    ]);
    assert.deepEqual(deduped, [
      ['color', '#ffffff'],
      ['padding', '12px'],
    ]);
  });
});
