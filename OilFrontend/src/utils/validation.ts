const CONTROL_CHAR_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/gu;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizePlainText(value: string, allowNewlines = false): string {
  if (typeof value !== 'string') return '';
  const noCtrl = value.normalize('NFC').replace(CONTROL_CHAR_RE, '');
  if (allowNewlines) return noCtrl.replace(/\r\n?/g, '\n').trim();
  return noCtrl.replace(/\s+/gu, ' ').trim();
}

export function validateEmailField(value: string, required = true): string {
  const clean = typeof value === 'string' ? value.normalize('NFC').trim().toLowerCase() : '';
  if (!clean) return required ? 'Email address is required.' : '';
  if (clean.length > 254 || /[<>]/.test(clean) || !EMAIL_RE.test(clean)) {
    return 'Enter a valid email address.';
  }
  return '';
}

export function validatePhoneField(value: string, required = true): string {
  const clean = typeof value === 'string' ? value.normalize('NFC').replace(/[\s()-]/g, '').trim() : '';
  if (!clean) return required ? 'Phone number is required.' : '';
  if (!/^\+?\d{10,15}$/.test(clean)) return 'Enter a valid 10 to 15 digit phone number.';
  return '';
}

export function validatePersonNameField(value: string, label = 'Full name'): string {
  const clean = sanitizePlainText(value);
  if (!clean) return `${label} is required.`;
  if (/[<>]/.test(clean)) return `${label} must not contain < or > characters.`;
  if (clean.length < 2 || clean.length > 100) return `${label} must be 2 to 100 characters.`;
  if (!/\p{L}/u.test(clean) || !/^[\p{L}\p{M} .\u2019'-]+$/u.test(clean)) {
    return `${label} must include letters and valid name characters.`;
  }
  return '';
}

export function validatePasswordField(value: string, min = 6): string {
  if (typeof value !== 'string' || !value) return 'Password is required.';
  if (!value.trim()) return 'Password cannot contain only spaces.';
  if (value.length < min) return `Password must be at least ${min} characters.`;
  return '';
}

export function validateOtpField(value: string): string {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (!/^\d{6}$/.test(clean)) return 'Verification code must be 6 digits.';
  return '';
}

export function validateTextField(
  value: string,
  label = 'Field',
  opts: { required?: boolean; min?: number; max?: number; allowNewlines?: boolean } = {}
): string {
  const { required = true, min = 1, max = 300, allowNewlines = false } = opts;
  const clean = sanitizePlainText(value, allowNewlines);
  if (!clean) return required ? `${label} is required.` : '';
  if (/[<>]/.test(clean)) return `${label} must not contain < or > characters.`;
  if (clean.length < min) return `${label} must be at least ${min} characters.`;
  if (clean.length > max) return `${label} must not exceed ${max} characters.`;
  return '';
}
