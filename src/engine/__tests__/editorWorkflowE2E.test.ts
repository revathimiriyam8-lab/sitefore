import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteElement, SiteProject } from '../../types/siteforge.ts';

import { runExportPreflight } from '../exportPreflight.ts';
import {
  createHistoryStack,
  pushHistoryState,
  undoHistory,
} from '../history.ts';
import { addPageToProject } from '../multiPage.ts';
import { buildMultiPageExportBundle } from '../multiPageExport.ts';
import {
  createProjectArchive,
  restoreProjectArchive,
} from '../projectArchive.ts';
import { updateElementById } from '../treeOps.ts';

const INITIAL_PROJECT: SiteProject = {
  slug: 'e2e-site',
  name: 'E2E Site',
  description: 'End-to-end test project',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  theme: {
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
  },
  breakpoints: { desktop: 1280, laptop: 1024, tablet: 768, mobile: 390 },
  assets: [],
  customComponents: [],
  pages: [
    {
      id: 'p-home',
      name: 'Home',
      slug: 'index',
      title: 'Home',
      description: 'Home page',
      elements: [],
    },
  ],
};

test('editorWorkflowE2E', async (t) => {
  await t.test('executes full project edit, history, export, and archive/restore lifecycle', () => {
    const heroHeading: SiteElement = {
      id: 'hero-h1',
      type: 'heading',
      tag: 'h1',
      name: 'Hero',
      content: 'Launch with SiteForge',
      attributes: {},
      styles: { fontSize: '44px' },
      responsiveStyles: {},
      children: [],
    };

    let project = {
      ...INITIAL_PROJECT,
      pages: [
        {
          ...INITIAL_PROJECT.pages[0],
          elements: [heroHeading],
        },
      ],
    };

    let history = createHistoryStack(project);
    const updatedElements = updateElementById(
      project.pages[0].elements,
      'hero-h1',
      (el) => ({ ...el, content: 'Updated Headline' })
    );
    project = {
      ...project,
      pages: [{ ...project.pages[0], elements: updatedElements }],
    };
    history = pushHistoryState(history, project);
    assert.equal(history.present.pages[0].elements[0].content, 'Updated Headline');

    history = undoHistory(history);
    assert.equal(
      history.present.pages[0].elements[0].content,
      'Launch with SiteForge'
    );

    const withAbout = addPageToProject(history.present, 'About');
    assert.equal(withAbout.project.pages.length, 2);

    const preflight = runExportPreflight(withAbout.project);
    assert.equal(preflight.ready, true);

    const bundle = buildMultiPageExportBundle(withAbout.project);
    assert.ok(bundle.files['index.html']);
    assert.ok(bundle.files['pages/about.html']);

    const archive = createProjectArchive(withAbout.project);
    const restored = restoreProjectArchive(archive);
    assert.equal(restored.ok, true);
    assert.equal(restored.project?.pages.length, 2);
  });
});
