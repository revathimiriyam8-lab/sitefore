import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';
import { parseRuntimeConfig } from '../envConfig.ts';

describe('envConfig', () => {
  it('applies safe defaults when environment variables are omitted', () => {
    const root = path.resolve('workspace-root');
    const cfg = parseRuntimeConfig({}, root);

    assert.equal(cfg.port, 3000);
    assert.equal(cfg.nodeEnv, 'development');
    assert.equal(cfg.projectsDir, path.join(root, 'SiteForgeProjects'));
    assert.equal(cfg.maxBodyMb, 12);
    assert.equal(cfg.geminiApiKeyConfigured, false);
  });

  it('parses valid overrides without exposing secret values', () => {
    const root = path.resolve('workspace-root');
    const cfg = parseRuntimeConfig(
      {
        PORT: '4100',
        NODE_ENV: 'production',
        SITEFORGE_PROJECTS_DIR: 'custom-projects',
        SITEFORGE_MAX_BODY_MB: '25',
        GEMINI_API_KEY: 'test-key-value',
      },
      root
    );

    assert.equal(cfg.port, 4100);
    assert.equal(cfg.nodeEnv, 'production');
    assert.equal(cfg.projectsDir, path.join(root, 'custom-projects'));
    assert.equal(cfg.maxBodyMb, 25);
    assert.equal(cfg.geminiApiKeyConfigured, true);
  });

  it('rejects malformed ports, invalid NODE_ENV, and unsafe project dir overrides', () => {
    assert.throws(() => parseRuntimeConfig({ PORT: '0' }), /PORT must be between 1 and 65535/);
    assert.throws(() => parseRuntimeConfig({ PORT: 'abc' }), /PORT must be an integer/);
    assert.throws(() => parseRuntimeConfig({ NODE_ENV: 'staging' }), /NODE_ENV must be one of/);
    assert.throws(() => parseRuntimeConfig({ SITEFORGE_MAX_BODY_MB: '500' }), /SITEFORGE_MAX_BODY_MB/);
    assert.throws(
      () => parseRuntimeConfig({ SITEFORGE_PROJECTS_DIR: 'bad\0dir' }),
      /SITEFORGE_PROJECTS_DIR contains invalid characters/
    );
  });
});
