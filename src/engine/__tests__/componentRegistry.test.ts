import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildComponentRegistry,
  getComponentDefinition,
  getElementPropSchema,
  resolveSemanticTag,
  searchComponentDefinitions,
} from '../../data/componentRegistry.ts';
import { COMPONENT_LIBRARY } from '../../data/components.ts';
import { validateElementTree } from '../treeValidation.ts';

describe('componentRegistry', () => {
  it('indexes every built-in component definition and produces valid element trees', () => {
    const registry = buildComponentRegistry();
    assert.equal(registry.size, COMPONENT_LIBRARY.length);

    for (const entry of registry.values()) {
      const element = entry.create();
      const validation = validateElementTree([element]);
      assert.equal(
        validation.valid,
        true,
        `Component "${entry.id}" failed validation: ${JSON.stringify(validation.issues)}`
      );
    }
  });

  it('filters components by query and category and exposes typed prop schemas', () => {
    const matches = searchComponentDefinitions('hero', 'All');
    assert.ok(matches.length >= 1);
    assert.equal(searchComponentDefinitions('definitely-missing-xyz', 'All').length, 0);
    assert.ok(getComponentDefinition('section'));
    assert.equal(getComponentDefinition('missing'), undefined);

    const headingSchema = getElementPropSchema('heading');
    assert.ok(headingSchema.some((field) => field.key === 'tag'));
    assert.deepEqual(getElementPropSchema('divider'), []);
  });

  it('resolves valid semantic HTML tags and falls back safely for disallowed tags', () => {
    assert.equal(resolveSemanticTag('section', 'article'), 'article');
    assert.equal(resolveSemanticTag('section', 'script'), 'section');
    assert.equal(resolveSemanticTag('navbar', 'nav'), 'nav');
    assert.ok(getComponentDefinition('semantic-article'));
    assert.ok(getComponentDefinition('semantic-aside'));
  });

  it('includes advanced layout primitives with child-accepting containers', () => {
    const registry = buildComponentRegistry();
    for (const id of ['stack-row', 'grid-3', 'split-asymmetric']) {
      const entry = registry.get(id);
      assert.ok(entry, `Missing layout primitive ${id}`);
      assert.equal(entry.acceptsChildren, true);
    }
  });

  it('provides reusable navigation and multi-column footer blocks', () => {
    const navDef = getComponentDefinition('navbar-centered');
    const footerDef = getComponentDefinition('footer-columns');
    assert.ok(navDef && footerDef);

    const nav = navDef.create();
    assert.equal(nav.type, 'navbar');
    assert.equal(nav.navItems?.length, 4);

    const footer = footerDef.create();
    assert.equal(footer.type, 'footer');
    assert.equal(footer.children[0].children.length, 3);
  });
});
