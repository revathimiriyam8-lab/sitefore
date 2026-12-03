import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AppRequestError,
  parseApiErrorMessage,
  statusToErrorCode,
  toApiErrorPayload,
} from '../apiErrors.ts';

describe('apiErrors', () => {
  it('formats AppRequestError and standard Error payloads cleanly', () => {
    const appErr = new AppRequestError('Project not found', 404, 'NOT_FOUND', ['slug=demo']);
    assert.deepEqual(toApiErrorPayload(appErr), {
      error: 'Project not found',
      code: 'NOT_FOUND',
      status: 404,
      details: ['slug=demo'],
    });

    const badReq = toApiErrorPayload(new Error('Invalid project identifier'), 400);
    assert.deepEqual(badReq, {
      error: 'Invalid project identifier',
      code: 'BAD_REQUEST',
      status: 400,
    });
  });

  it('masks internal error details on 500 responses and handles SyntaxError', () => {
    const internal = toApiErrorPayload(new Error('ENOENT secret path'), 500);
    assert.equal(internal.status, 500);
    assert.equal(internal.code, 'INTERNAL_ERROR');
    assert.equal(internal.error, 'Internal server error.');

    const syntax = toApiErrorPayload(new SyntaxError('Unexpected token'));
    assert.equal(syntax.status, 400);
    assert.equal(syntax.code, 'INVALID_INPUT');
  });

  it('handles empty or non-Error values and parses client error payloads safely', () => {
    assert.equal(toApiErrorPayload(null, 400).error, 'Request failed.');
    assert.equal(statusToErrorCode(413), 'PAYLOAD_TOO_LARGE');

    assert.equal(parseApiErrorMessage({ error: 'Invalid filename', code: 'BAD_REQUEST' }, 400), 'Invalid filename');
    assert.equal(parseApiErrorMessage(null, 502), 'Request failed (502)');
    assert.equal(parseApiErrorMessage({ error: '   ' }, 404), 'Request failed (404)');
  });
});
