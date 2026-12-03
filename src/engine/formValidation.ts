import type { FormFieldConfig } from '../types/siteforge.ts';

export interface FormFieldValidationResult {
  valid: boolean;
  error?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_FIELD_NAME_RE = /^[a-zA-Z][a-zA-Z0-9_-]{0,48}$/;

export function normalizeFormFieldConfig(config: FormFieldConfig): FormFieldConfig {
  const safeName = SAFE_FIELD_NAME_RE.test(config.name)
    ? config.name
    : config.name.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/^[^a-zA-Z]+/, 'field_') || 'field';

  return {
    ...config,
    label: config.label.trim() || 'Field',
    name: safeName,
    placeholder: config.placeholder?.trim(),
  };
}

export function validateFormFieldValue(
  config: FormFieldConfig,
  rawValue: string
): FormFieldValidationResult {
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';
  const customErr = config.validation?.errorMessage?.trim();

  if (config.required && !value) {
    return { valid: false, error: customErr || `${config.label} is required.` };
  }
  if (!value) {
    return { valid: true };
  }
  if (config.fieldType === 'email' && !EMAIL_RE.test(value)) {
    return { valid: false, error: customErr || 'Please enter a valid email address.' };
  }
  const minLen = config.validation?.minLength;
  if (typeof minLen === 'number' && value.length < minLen) {
    return {
      valid: false,
      error: customErr || `${config.label} must be at least ${minLen} characters.`,
    };
  }
  const maxLen = config.validation?.maxLength;
  if (typeof maxLen === 'number' && value.length > maxLen) {
    return {
      valid: false,
      error: customErr || `${config.label} must be at most ${maxLen} characters.`,
    };
  }
  if (config.validation?.pattern) {
    try {
      const re = new RegExp(config.validation.pattern);
      if (!re.test(value)) {
        return { valid: false, error: customErr || `${config.label} format is invalid.` };
      }
    } catch {
      return { valid: false, error: 'Invalid validation pattern configured.' };
    }
  }
  return { valid: true };
}
