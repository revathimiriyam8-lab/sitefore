import assert from 'node:assert/strict';
import test from 'node:test';

import {
  type SiteForgePlugin,
  registerPluginSafely,
} from '../pluginInterface.ts';

test('pluginInterface', async (t) => {
  await t.test('registers valid plugins and prevents duplicate or invalid IDs', () => {
    const registry = new Map<string, SiteForgePlugin>();
    const plugin: SiteForgePlugin = {
      manifest: {
        id: 'acme-blocks',
        name: 'Acme Blocks',
        version: '1.0.0',
        apiVersion: '1.0',
      },
    };

    assert.equal(registerPluginSafely(registry, plugin).ok, true);
    assert.equal(registerPluginSafely(registry, plugin).ok, false);
    assert.equal(
      registerPluginSafely(registry, {
        manifest: {
          id: 'Invalid ID!',
          name: 'Bad',
          version: '1.0.0',
          apiVersion: '1.0',
        },
      }).ok,
      false
    );
  });
});
