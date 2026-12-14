export function cleanText(value, maxLen = 500) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function cleanMultilineText(value, maxLen = 2000) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function cleanPhone(value, maxLen = 28) {
  return String(value ?? '')
    .replace(/[^0-9+\-\s()]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email) {
  const clean = String(email || '').trim();
  return clean.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
}

export function isSafeAssetUrl(rawUrl, allowEmpty = true) {
  const val = String(rawUrl ?? '').trim();
  if (!val) return allowEmpty;
  if (val.startsWith('/media/') || val.startsWith('/uploads/')) {
    return !val.includes('..');
  }
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeSslcommerzRedirect(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'sandbox.sslcommerz.com' ||
      parsed.hostname === 'securepay.sslcommerz.com' ||
      parsed.hostname.endsWith('.sslcommerz.com')
    );
  } catch {
    return false;
  }
}
