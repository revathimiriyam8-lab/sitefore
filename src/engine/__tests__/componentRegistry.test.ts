import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildComponentRegistry,
  getComponentDefinition,
  getElementPropSchema,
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
});
