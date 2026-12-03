import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizeFormFieldConfig, validateFormFieldValue } from '../formValidation.ts';
import type { FormFieldConfig } from '../../types/siteforge.ts';

describe('formValidation', () => {
  it('validates required, email, length, and pattern rules', () => {
    const emailField: FormFieldConfig = {
      fieldType: 'email',
      label: 'Work Email',
      name: 'work_email',
      required: true,
      validation: { minLength: 5, maxLength: 60 },
    };

    assert.equal(validateFormFieldValue(emailField, '').valid, false);
    assert.equal(validateFormFieldValue(emailField, 'not-an-email').valid, false);
    assert.equal(validateFormFieldValue(emailField, 'alex@studio.io').valid, true);

    const codeField: FormFieldConfig = {
      fieldType: 'text',
      label: 'Invite Code',
      name: 'invite',
      validation: { pattern: '^[A-Z]{3}-\\d{3}$', errorMessage: 'Use ABC-123 format' },
    };
    assert.equal(validateFormFieldValue(codeField, 'bad').error, 'Use ABC-123 format');
    assert.equal(validateFormFieldValue(codeField, 'SFG-101').valid, true);
  });

  it('normalizes unsafe field names and handles malformed regex patterns gracefully', () => {
    const normalized = normalizeFormFieldConfig({
      fieldType: 'text',
      label: '  Full Name  ',
      name: '123 bad name!',
    });
    assert.equal(normalized.label, 'Full Name');
    assert.match(normalized.name, /^[a-zA-Z][a-zA-Z0-9_-]*$/);

    const badRegex: FormFieldConfig = {
      fieldType: 'text',
      label: 'Broken',
      name: 'broken',
      validation: { pattern: '[unclosed' },
    };
    assert.equal(validateFormFieldValue(badRegex, 'abc').valid, false);
  });
});
