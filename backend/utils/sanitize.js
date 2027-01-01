const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeValue(val) {
  if (Array.isArray(val)) {
    return val.map(sanitizeValue);
  }
  if (val && typeof val === 'object' && !(val instanceof Date)) {
    const clean = {};
    for (const [key, v] of Object.entries(val)) {
      if (key.startsWith('$') || key.includes('.') || ['__proto__', 'prototype', 'constructor'].includes(key)) {
        continue;
      }
      clean[key] = sanitizeValue(v);
    }
    return clean;
  }
  return val;
}

function sanitizeRequestMiddleware(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  next();
}

function escapeRegex(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeEmail(email) {
  return typeof email === 'string' ? email.normalize('NFC').trim().toLowerCase() : '';
}

function isValidEmail(email) {
  return typeof email === 'string' && email.trim().length <= 254 &&
    !/[\u0000-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff<>]/u.test(email.trim()) && EMAIL_REGEX.test(email.trim());
}

// Registration is plain text. Normalize display text, never opaque passwords.
function sanitizePlainText(value) {
  return typeof value === 'string' ? value.normalize('NFC')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/gu, '')
    .replace(/\s+/gu, ' ').trim() : '';
}

function normalizePhone(phone) {
  if (typeof phone !== 'string' && typeof phone !== 'number') return '';
  return String(phone).replace(/\D/g, '');
}

function isValidPhone(phone) {
  const digits = normalizePhone(phone);
  return digits.length >= 10 && digits.length <= 15;
}

module.exports = {
  sanitizeValue,
  sanitizeRequestMiddleware,
  escapeRegex,
  normalizeEmail,
  isValidEmail,
  normalizePhone,
  isValidPhone,
  sanitizePlainText
};
