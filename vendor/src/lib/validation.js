const CONTROL_CHAR_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/gu;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizePlainText(value, allowNewlines = false) {
  if (typeof value !== 'string') return '';
  const noCtrl = value.normalize('NFC').replace(CONTROL_CHAR_RE, '');
  if (allowNewlines) return noCtrl.replace(/\r\n?/g, '\n').trim();
  return noCtrl.replace(/\s+/gu, ' ').trim();
}

export function validateEmailField(value, required = true) {
  const clean = typeof value === 'string' ? value.normalize('NFC').trim().toLowerCase() : '';
  if (!clean) return required ? 'Email address is required.' : '';
  if (clean.length > 254 || /[<>]/.test(clean) || !EMAIL_RE.test(clean)) {
    return 'Enter a valid email address.';
  }
  return '';
}

export function validateNumberField(value, label = 'Value', { required = true, integer = false, min = 0, max = Infinity } = {}) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return required ? `${label} is required.` : '';
  }
  const num = Number(String(value).trim());
  if (!Number.isFinite(num)) return `${label} must be a valid number.`;
  if (integer && !Number.isInteger(num)) return `${label} must be a whole number.`;
  if (num < min) return `${label} must be at least ${min}.`;
  if (num > max) return `${label} must not exceed ${max}.`;
  return '';
}

export function extractApiErrors(err, fallbackMessage = 'Request failed') {
  const data = err?.response?.data || err;
  if (data?.errors && typeof data.errors === 'object') {
    return { message: data.message || fallbackMessage, fieldErrors: data.errors };
  }
  return { message: data?.message || err?.message || fallbackMessage, fieldErrors: {} };
}
