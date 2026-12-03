import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { scanTextForSecrets } from '../securityScan.ts';

describe('securityScan', () => {
  it('returns empty array for clean source text and empty input', () => {
    assert.deepEqual(scanTextForSecrets(''), []);
    assert.deepEqual(scanTextForSecrets('const port = 3000;\nexport default port;'), []);
  });

  it('flags synthetic GitHub token and private key patterns with line numbers', () => {
    const fakeToken = ['ghp', '_AbCdEfGhIjKlMnOpQrStUvWxYz123456'].join('');
    const fakeHeader = ['-----BEGIN ', 'PRIVATE KEY-----'].join('');
    const sample = `line1\nconst t = "${fakeToken}";\n${fakeHeader}`;

    const matches = scanTextForSecrets(sample);
    assert.equal(matches.length, 2);
    assert.deepEqual(matches[0], { rule: 'github-classic-pat', line: 2 });
    assert.deepEqual(matches[1], { rule: 'private-key-block', line: 3 });
  });
});
