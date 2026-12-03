const SAFE_PROTOCOL_RE = /^(https?:|mailto:|tel:)/i;
const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);/i;
const ATTRIBUTE_NAME_RE = /^[a-zA-Z][a-zA-Z0-9:-]*$/;

export function sanitizeUrlStrict(raw: string | undefined, fallback = '#'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  // Strip control characters and whitespace before scheme inspection
  const normalized = trimmed.replace(/[\u0000-\u001f\u007f\s]+/g, '');
  const lower = normalized.toLowerCase();

  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return fallback;
  }

  if (lower.startsWith('data:')) {
    return SAFE_DATA_IMAGE_RE.test(lower) ? trimmed : fallback;
  }

  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../')
  ) {
    return trimmed;
  }

  if (SAFE_PROTOCOL_RE.test(lower)) {
    return trimmed;
  }

  return fallback;
}

export function isSafeAttributeName(name: string): boolean {
  const trimmed = name.trim();
  if (!ATTRIBUTE_NAME_RE.test(trimmed)) return false;
  return !trimmed.toLowerCase().startsWith('on');
}

export function sanitizeElementAttributes(
  attrs: Record<string, string>
): Record<string, string> {
  const clean: Record<string, string> = {};
  for (const [rawKey, rawValue] of Object.entries(attrs)) {
    const key = rawKey.trim();
    if (!isSafeAttributeName(key)) continue;
    const value = String(rawValue ?? '').replace(/[\u0000-\u001f\u007f]/g, '');
    if (key.toLowerCase() === 'href' || key.toLowerCase() === 'src') {
      clean[key] = sanitizeUrlStrict(value);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}
