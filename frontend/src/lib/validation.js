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

export function validatePhoneField(value, { required = true, indian10Only = false } = {}) {
  const clean = typeof value === 'string' ? value.normalize('NFC').replace(/[\s()-]/g, '').trim() : '';
  if (!clean) return required ? 'Phone number is required.' : '';
  if (indian10Only) {
    const stripped = clean.startsWith('+91') ? clean.slice(3) : clean;
    if (!/^\d{10}$/.test(stripped)) return 'Enter a valid 10-digit mobile number.';
    return '';
  }
  if (!/^\+?\d{10,15}$/.test(clean)) return 'Enter a valid 10 to 15 digit phone number.';
  return '';
}

export function validatePersonNameField(value, label = 'Full name', { required = true, min = 2, max = 100 } = {}) {
  const clean = sanitizePlainText(value);
  if (!clean) return required ? `${label} is required.` : '';
  if (/[<>]/.test(clean)) return `${label} must not contain < or > characters.`;
  if (clean.length < min || clean.length > max) return `${label} must be ${min} to ${max} characters.`;
  if (!/\p{L}/u.test(clean) || !/^[\p{L}\p{M} .\u2019'-]+$/u.test(clean)) {
    return `${label} must include letters and valid name characters.`;
  }
  return '';
}

export function validateTextField(value, label = 'Field', { required = true, min = 1, max = 500, allowNewlines = false } = {}) {
  const clean = sanitizePlainText(value, allowNewlines);
  if (!clean) return required ? `${label} is required.` : '';
  if (/[<>]/.test(clean)) return `${label} must not contain < or > characters.`;
  if (clean.length < min) return `${label} must be at least ${min} characters.`;
  if (clean.length > max) return `${label} must not exceed ${max} characters.`;
  return '';
}

export function validatePincodeField(value, required = true) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (!clean) return required ? 'PIN code is required.' : '';
  if (!/^\d{6}$/.test(clean)) return 'Enter a valid 6-digit PIN code.';
  return '';
}

export function validatePasswordField(value, { required = true, min = 6 } = {}) {
  if (typeof value !== 'string' || !value) return required ? 'Password is required.' : '';
  if (!value.trim()) return 'Password cannot contain only spaces.';
  if (value.length < min) return `Password must be at least ${min} characters.`;
  return '';
}

export function validateOtpField(value) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (!/^\d{6}$/.test(clean)) return 'Verification code must be 6 digits.';
  return '';
}

export function extractApiErrors(err, fallbackMessage = 'Request failed') {
  const data = err?.response?.data || err;
  if (data?.errors && typeof data.errors === 'object') {
    return { message: data.message || fallbackMessage, fieldErrors: data.errors };
  }
  return { message: data?.message || err?.message || fallbackMessage, fieldErrors: {} };
}
