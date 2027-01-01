// Plain-text normalization, not HTML encoding. React escapes displayed values.
export function sanitizeRegistrationText(value) {
  return typeof value === 'string' ? value.normalize('NFC')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff<>]/gu, '')
    .replace(/\s+/gu, ' ').trim() : ''
}

export function normalizeRegistration(values = {}) {
  return {
    name: sanitizeRegistrationText(values.name || ''),
    email: typeof values.email === 'string' ? values.email.normalize('NFC').replace(/[\s<>]/g, '').toLowerCase() : '',
    phone: typeof values.phone === 'string' ? values.phone.normalize('NFC').replace(/(?!^\+)[^\d]/g, '').slice(0, 16) : '',
    password: typeof values.password === 'string' ? values.password : '',
  }
}

export function validateRegistration(values) {
  const data = normalizeRegistration(values)
  const errors = {}
  if (data.name.length < 2 || data.name.length > 100) errors.name = 'Full name must be between 2 and 100 characters.'
  else if (!/\p{L}/u.test(data.name) || !/^[\p{L}\p{M} .\u2019'-]+$/u.test(data.name)) errors.name = 'Full name must include letters and can contain spaces, apostrophes, dots and hyphens.'
  if (data.email.length > 254 || /[\u0000-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff<>]/u.test(data.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Please enter a valid email address.'
  if (!/^\+?\d{10,15}$/.test(data.phone)) errors.phone = 'Please enter 10 to 15 digits, optionally starting with +.'
  if (!data.password.trim() || data.password.length < 6) errors.password = 'Password must be at least 6 characters and cannot contain only spaces.'
  return errors
}
