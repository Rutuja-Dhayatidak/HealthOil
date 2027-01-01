const mongoose = require('mongoose');
const {
  escapeRegex,
  normalizeEmail,
  isValidEmail,
  sanitizePlainText
} = require('./sanitize');

const CONTROL_CHAR_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/gu;

function cleanMultilineText(value) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFC')
    .replace(CONTROL_CHAR_RE, '')
    .replace(/\r\n?/g, '\n')
    .trim();
}

function validatePlainText(value, label = 'Field', opts = {}) {
  const { required = false, min = 0, max = 500, allowNewlines = false, allowMarkup = false } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: `${label} must be text.` };
  }
  const cleaned = allowNewlines ? cleanMultilineText(value) : sanitizePlainText(value);
  if (!cleaned) {
    if (required) return { ok: false, error: `${label} cannot be empty or whitespace only.` };
    return { ok: true, value: '' };
  }
  if (!allowMarkup && /[<>]/u.test(cleaned)) {
    return { ok: false, error: `${label} must not contain < or > characters.` };
  }
  if (cleaned.length < min) {
    return { ok: false, error: `${label} must be at least ${min} characters.` };
  }
  if (cleaned.length > max) {
    return { ok: false, error: `${label} must not exceed ${max} characters.` };
  }
  return { ok: true, value: cleaned };
}

function validatePersonName(value, label = 'Name', opts = {}) {
  const { required = true, min = 2, max = 100 } = opts;
  const res = validatePlainText(value, label, { required, min, max });
  if (!res.ok) return res;
  if (!res.value) return res;
  if (!/\p{L}/u.test(res.value)) {
    return { ok: false, error: `${label} must include letters and cannot be numeric only.` };
  }
  if (!/^[\p{L}\p{M} .\u2019'-]+$/u.test(res.value)) {
    return { ok: false, error: `${label} contains unsupported characters.` };
  }
  return res;
}

function validateEmail(value, label = 'Email', opts = {}) {
  const { required = true } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: `${label} must be a valid email address.` };
  }
  const clean = normalizeEmail(value);
  if (!clean) {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (!isValidEmail(clean)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  return { ok: true, value: clean };
}

function validatePhone(value, label = 'Phone number', opts = {}) {
  const { required = true, indian10Only = false } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: `${label} must be a text phone number.` };
  }
  const clean = value.normalize('NFC').replace(/[\s()-]/g, '').trim();
  if (!clean) {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (indian10Only) {
    const stripped = clean.startsWith('+91') ? clean.slice(3) : clean;
    if (!/^[6-9]\d{9}$/.test(stripped) && !/^\d{10}$/.test(stripped)) {
      return { ok: false, error: `${label} must be a valid 10-digit mobile number.` };
    }
    return { ok: true, value: stripped };
  }
  if (!/^\+?\d{10,15}$/.test(clean)) {
    return { ok: false, error: `${label} must contain 10 to 15 digits.` };
  }
  return { ok: true, value: clean };
}

function validatePassword(value, label = 'Password', opts = {}) {
  const { required = true, min = 6, maxBytes = 72 } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: `${label} must be text.` };
  }
  if (!value.trim()) {
    return { ok: false, error: `${label} cannot contain only spaces.` };
  }
  if (value.length < min) {
    return { ok: false, error: `${label} must be at least ${min} characters.` };
  }
  if (Buffer.byteLength(value, 'utf8') > maxBytes) {
    return { ok: false, error: `${label} exceeds maximum ${maxBytes}-byte length.` };
  }
  // Never trim, normalize, or mutate password characters.
  return { ok: true, value };
}

function validateOtp(value, label = 'Verification code') {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return { ok: false, error: `${label} must be a 6-digit code.` };
  }
  const clean = String(value).trim();
  if (!/^\d{6}$/.test(clean)) {
    return { ok: false, error: `${label} must be 6 digits.` };
  }
  return { ok: true, value: clean };
}

function validatePincode(value, label = 'PIN code', opts = {}) {
  const { required = true } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string' && typeof value !== 'number') {
    return { ok: false, error: `${label} must be 6 digits.` };
  }
  const clean = String(value).trim();
  if (!/^\d{6}$/.test(clean)) {
    return { ok: false, error: `${label} must be a valid 6-digit PIN code.` };
  }
  return { ok: true, value: clean };
}

function validateUrl(value, label = 'URL', opts = {}) {
  const { required = false, allowRelative = true } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: `${label} must be a valid URL.` };
  }
  const clean = value.normalize('NFC').replace(CONTROL_CHAR_RE, '').trim();
  if (!clean) {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (allowRelative && clean.startsWith('/') && !clean.startsWith('//')) {
    return { ok: true, value: clean };
  }
  try {
    const parsed = new URL(clean);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { ok: false, error: `${label} must use http or https.` };
    }
    return { ok: true, value: clean };
  } catch {
    return { ok: false, error: `${label} must be a valid URL.` };
  }
}

function validateObjectId(value, label = 'ID', opts = {}) {
  const { required = true } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string' || !mongoose.Types.ObjectId.isValid(value.trim())) {
    return { ok: false, error: `Invalid ${label}.` };
  }
  return { ok: true, value: value.trim() };
}

function validateNumber(value, label = 'Value', opts = {}) {
  const { required = true, integer = false, min = -Infinity, max = Infinity, precision = null } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: undefined };
  }
  if (typeof value === 'boolean' || typeof value === 'object') {
    return { ok: false, error: `${label} must be a valid number.` };
  }
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num)) {
    return { ok: false, error: `${label} must be a finite number.` };
  }
  if (integer && !Number.isInteger(num)) {
    return { ok: false, error: `${label} must be a whole integer.` };
  }
  if (integer && !Number.isSafeInteger(num)) {
    return { ok: false, error: `${label} is outside safe integer range.` };
  }
  if (num < min) {
    return { ok: false, error: `${label} must be at least ${min}.` };
  }
  if (num > max) {
    return { ok: false, error: `${label} must not exceed ${max}.` };
  }
  if (precision !== null) {
    const factor = Math.pow(10, precision);
    return { ok: true, value: Math.round(num * factor) / factor };
  }
  return { ok: true, value: num };
}

function validateDate(value, label = 'Date', opts = {}) {
  const { required = true } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: null };
  }
  if (typeof value !== 'string' && !(value instanceof Date)) {
    return { ok: false, error: `${label} must be a valid date.` };
  }
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) {
    return { ok: false, error: `${label} is not a valid date.` };
  }
  return { ok: true, value: d };
}

function validateEnum(value, allowed, label = 'Selection', opts = {}) {
  const { required = true } = opts;
  if (value === undefined || value === null || value === '') {
    if (required) return { ok: false, error: `${label} is required.` };
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string' || !allowed.includes(value)) {
    return { ok: false, error: `${label} must be one of: ${allowed.join(', ')}.` };
  }
  return { ok: true, value };
}

function validateCoordinates(lat, lng) {
  const latRes = validateNumber(lat, 'Latitude', { required: true, min: -90, max: 90 });
  if (!latRes.ok) return latRes;
  const lngRes = validateNumber(lng, 'Longitude', { required: true, min: -180, max: 180 });
  if (!lngRes.ok) return lngRes;
  return { ok: true, value: { lat: latRes.value, lng: lngRes.value } };
}

function validatePagination(query = {}, opts = {}) {
  const { defaultLimit = 20, maxLimit = 100 } = opts;
  const pageRes = validateNumber(query.page ?? 1, 'Page', { required: false, integer: true, min: 1, max: 100000 });
  const limitRes = validateNumber(query.limit ?? defaultLimit, 'Limit', { required: false, integer: true, min: 1, max: maxLimit });
  const page = pageRes.ok && pageRes.value ? pageRes.value : 1;
  const limit = limitRes.ok && limitRes.value ? limitRes.value : defaultLimit;
  return { page, limit, skip: (page - 1) * limit };
}

function validateSearchQuery(q, max = 100) {
  if (typeof q !== 'string') return { raw: '', escaped: '' };
  const raw = sanitizePlainText(q).slice(0, max);
  return { raw, escaped: escapeRegex(raw) };
}

function escapeCsvCell(value) {
  if (value === undefined || value === null) return '';
  const str = String(value).replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

module.exports = {
  cleanMultilineText,
  validatePlainText,
  validatePersonName,
  validateEmail,
  validatePhone,
  validatePassword,
  validateOtp,
  validatePincode,
  validateUrl,
  validateObjectId,
  validateNumber,
  validateDate,
  validateEnum,
  validateCoordinates,
  validatePagination,
  validateSearchQuery,
  escapeCsvCell
};
