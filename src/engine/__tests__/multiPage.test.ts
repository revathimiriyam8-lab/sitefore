import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WEBSITE_TEMPLATES } from '../../data/templates.ts';
import {
  addPageToProject,
  deletePageFromProject,
  duplicatePageInProject,
  ensureUniquePageSlug,
  normalizePageSlug,
  reorderPagesInProject,
} from '../multiPage.ts';

describe('multiPage', () => {
  it('adds, duplicates, and reorders pages with unique slugs and fresh element IDs', () => {
    const project = WEBSITE_TEMPLATES[0].createProject('Multi', 'multi');
    const added = addPageToProject(project, 'About Us');
    assert.equal(added.project.pages.length, project.pages.length + 1);
    assert.equal(added.page.slug, 'about-us');

    const addedAgain = addPageToProject(added.project, 'About Us');
    assert.equal(addedAgain.page.slug, 'about-us-2');

    const duplicated = duplicatePageInProject(addedAgain.project, addedAgain.project.pages[0].id);
    assert.ok(duplicated.page);
    assert.notEqual(duplicated.page.id, addedAgain.project.pages[0].id);
    if (addedAgain.project.pages[0].elements[0] && duplicated.page.elements[0]) {
      assert.notEqual(
        duplicated.page.elements[0].id,
        addedAgain.project.pages[0].elements[0].id
      );
    }

    const reordered = reorderPagesInProject(duplicated.project, 0, 1);
    assert.equal(reordered.pages[1].id, duplicated.project.pages[0].id);
  });

  it('prevents deleting the last page and handles empty or invalid inputs', () => {
    const project = WEBSITE_TEMPLATES[0].createProject('Guard', 'guard');
    const singlePage = { ...project, pages: [project.pages[0]] };
    assert.equal(deletePageFromProject(singlePage, singlePage.pages[0].id), singlePage);

    assert.equal(normalizePageSlug('   '), 'page');
    assert.equal(ensureUniquePageSlug(singlePage.pages, 'Home', singlePage.pages[0].id), 'home');
    assert.equal(duplicatePageInProject(singlePage, 'missing').page, null);
    assert.equal(reorderPagesInProject(singlePage, 0, 5), singlePage);
  });
});
