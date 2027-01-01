const { sanitizePlainText, normalizeEmail, isValidEmail } = require('../utils/sanitize');

const invalid = message => { throw Object.assign(new Error(message), { status: 400 }); };
function object(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(`${label} must be an object`);
  return value;
}
function string(value, label) {
  if (typeof value !== 'string') invalid(`${label} must be text`);
  return value;
}
function text(value, label, max = 300) {
  const clean = sanitizePlainText(string(value, label));
  if (/[<>]/u.test(clean)) invalid(`${label} must be plain text without markup`);
  if (clean.length > max) invalid(`${label} is too long`);
  return clean;
}
function person(value, label) {
  const clean = text(value, label, 100);
  if (clean.length < 2 || !/\p{L}/u.test(clean) || !/^[\p{L}\p{M} .\u2019'-]+$/u.test(clean)) invalid(`${label} must contain a valid full name`);
  return clean;
}
function email(value) {
  const clean = normalizeEmail(string(value, 'Email'));
  if (!isValidEmail(clean)) invalid('Please enter a valid email address');
  return clean;
}
function phone(value, label, vendor = false) {
  const clean = string(value, label).normalize('NFC').replace(/[\s()-]/gu, '');
  if (!(vendor ? /^\d{10}$/ : /^\+?\d{10,15}$/).test(clean)) invalid(`${label} must contain ${vendor ? '10' : '10 to 15'} digits`);
  return clean;
}
function code(value, label, pattern, upper = false) {
  let clean = string(value, label).normalize('NFC').replace(/\s/gu, '');
  if (upper) clean = clean.toUpperCase();
  if (clean && !pattern.test(clean)) invalid(`${label} has an invalid format`);
  return clean;
}
function password(value) {
  // Do not trim, normalize, escape, or strip password characters.
  const original = string(value, 'Password');
  if (original.length < 6 || !original.trim()) invalid('Password must be at least 6 characters and cannot contain only spaces');
  return original;
}
function optionalFields(source, rules) {
  const clean = {};
  for (const [key, rule] of Object.entries(rules)) if (Object.hasOwn(source, key)) clean[key] = rule(source[key]);
  return clean;
}
function platform(value = 'website') {
  if (!['website', 'mobile'].includes(value)) invalid('Invalid platform');
  return value;
}
function address(value, pickup = false) {
  const source = object(value, 'Address');
  const rules = Object.fromEntries(['addressLine1', 'addressLine2', 'landmark', 'subCity', 'city', 'state'].map(key => [key, v => text(v, key)]));
  rules.pincode = v => code(v, 'Pincode', /^\d{6}$/);
  if (pickup) {
    rules.contactName = v => text(v, 'Contact name', 100);
    rules.mobile = v => typeof v === 'string' && !v.trim() ? '' : phone(v, 'Pickup mobile');
  }
  return optionalFields(source, rules);
}
function business(value) {
  const source = object(value, 'Business details');
  return optionalFields(source, {
    storeName: v => text(v, 'Store name', 150), legalBusinessName: v => text(v, 'Legal business name', 150),
    businessType: v => text(v, 'Business type', 100),
    businessEmail: v => typeof v === 'string' && !v.trim() ? '' : email(v),
    businessPhone: v => typeof v === 'string' && !v.trim() ? '' : phone(v, 'Business phone'),
    gstNumber: v => code(v, 'GST number', /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, true),
    panNumber: v => code(v, 'PAN number', /^[A-Z]{5}[0-9]{4}[A-Z]$/, true), address: v => address(v),
  });
}
function bank(value) {
  const source = object(value, 'Bank details');
  const clean = optionalFields(source, {
    accountHolderName: v => text(v, 'Account holder name', 100), bankName: v => text(v, 'Bank name', 150),
    accountNumber: v => code(v, 'Account number', /^\d{9,18}$/),
    confirmAccount: v => code(v, 'Account confirmation', /^\d{9,18}$/),
    confirmAccountNumber: v => code(v, 'Account confirmation', /^\d{9,18}$/),
    ifscCode: v => code(v, 'IFSC code', /^[A-Z]{4}0[A-Z0-9]{6}$/, true), accountType: v => text(v, 'Account type', 30),
  });
  if (clean.accountNumber !== undefined) clean.accountNumberLast4 = clean.accountNumber.slice(-4);
  return clean;
}
function sanitizeFor(kind) {
  if (!['customer', 'otp', 'vendor', 'business', 'pickup', 'bank'].includes(kind)) throw new Error('Unsupported registration sanitization mode');
  return (req, res, next) => {
    try {
      const source = object(req.body, 'Registration data');
      if (kind === 'customer') {
        const otp = code(source.otp, 'Verification code', /^\d{6}$/);
        if (!otp) invalid('Verification code is required');
        req.body = { name: person(source.name, 'Full name'), email: email(source.email), phone: phone(source.phone, 'Phone number'), password: password(source.password), otp, platform: platform(source.platform) };
      } else if (kind === 'otp') req.body = { email: email(source.email), platform: platform(source.platform) };
      else if (kind === 'vendor') req.body = { fullName: person(source.fullName, 'Owner name'), email: email(source.email), mobile: phone(source.mobile, 'Mobile number', true), password: password(source.password) };
      else if (kind === 'business') req.body = business(source);
      else if (kind === 'pickup') req.body = address(source, true);
      else if (kind === 'bank') req.body = bank(source);
      next();
    } catch (error) { next(error); }
  };
}
module.exports = { sanitizeFor };
