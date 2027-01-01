export const registrationLabels = {
  ownerName: 'Owner full name', mobile: 'Mobile number', email: 'Email address',
  password: 'Password', confirmPassword: 'Confirm password', shopName: 'Shop name',
  city: 'City', address: 'Shop address', state: 'State', subCity: 'Area', pincode: 'Pincode',
  businessType: 'Business type', mapsLocation: 'Maps location URL', latitude: 'Latitude', longitude: 'Longitude',
  gstNumber: 'GST number', panNumber: 'PAN number', fssaiNumber: 'FSSAI number', shopRegNumber: 'Shop registration number',
  holderName: 'Account holder name', bankName: 'Bank name', accountNumber: 'Bank account number',
  confirmAccount: 'Confirm account number', ifscCode: 'IFSC code', accountType: 'Account type',
  panDoc: 'PAN document', gstDoc: 'GST document', fssaiDoc: 'FSSAI document', aadhaarDoc: 'Owner ID document',
}

export function sanitizeRegistrationText(value) {
  return typeof value === 'string' ? value.normalize('NFC')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/gu, '')
    .replace(/\s+/gu, ' ').trim() : ''
}

export function normalizeVendorRegistration(values) {
  const clean = { ...values }
  for (const field of ['ownerName', 'shopName', 'address', 'subCity', 'city', 'state', 'holderName', 'bankName', 'businessType', 'accountType', 'shopRegNumber']) clean[field] = sanitizeRegistrationText(values[field])
  clean.email = values.email.normalize('NFC').trim().toLowerCase()
  clean.mobile = values.mobile.normalize('NFC').replace(/[\s()-]/gu, '')
  for (const field of ['gstNumber', 'panNumber', 'ifscCode', 'pincode', 'fssaiNumber', 'accountNumber', 'confirmAccount']) clean[field] = String(values[field] || '').normalize('NFC').replace(/\s/gu, '')
  for (const field of ['gstNumber', 'panNumber', 'ifscCode']) clean[field] = clean[field].toUpperCase()
  for (const field of ['mapsLocation', 'latitude', 'longitude']) clean[field] = String(values[field] || '').normalize('NFC').trim()
  // Passwords and file objects are intentionally left untouched.
  return clean
}

export function validateRegistrationFile(file) {
  if (!file) return ''
  const extensions = { 'application/pdf': /\.pdf$/i, 'image/jpeg': /\.jpe?g$/i, 'image/png': /\.png$/i }
  if (!extensions[file.type]?.test(file.name)) return 'Choose a PDF, JPG or PNG file.'
  if (file.size === 0) return 'The selected file is empty.'
  if (file.size > 5 * 1024 * 1024) return 'The selected file must be 5 MB or smaller.'
  return ''
}

export function validateVendorRegistrationStep(step, values) {
  values = normalizeVendorRegistration(values)
  const errors = {}
  const text = name => String(values[name] || '').trim()
  if (step === 1) {
    if (text('ownerName').length < 2 || text('ownerName').length > 100 || !/\p{L}/u.test(text('ownerName')) || !/^[\p{L}\p{M} .\u2019'-]+$/u.test(text('ownerName'))) errors.ownerName = 'Enter an owner name with 2 to 100 characters, using letters and name punctuation.'
    if (!/^\d{10}$/.test(text('mobile'))) errors.mobile = 'Please enter a valid 10-digit mobile number.'
    if (text('email').length > 254 || /[\u0000-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff<>]/u.test(text('email')) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text('email'))) errors.email = 'Please enter a valid email address.'
    if (!text('password') || values.password.length < 6) errors.password = 'Password must be at least 6 characters and cannot contain only spaces.'
    if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your password.'
    else if (values.password !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  }
  if (step === 2) {
    if (text('shopName').length < 2 || text('shopName').length > 150) errors.shopName = 'Shop name must be between 2 and 150 characters.'
    if (!text('city')) errors.city = 'Please select or enter your city.'
    if (text('pincode') && !/^\d{6}$/.test(text('pincode'))) errors.pincode = 'Pincode must contain exactly 6 digits.'
    if (text('mapsLocation')) {
      try {
        const url = new URL(text('mapsLocation'))
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || /[\u0000-\u001f\u007f-\u009f]/u.test(text('mapsLocation'))) errors.mapsLocation = 'Enter a valid HTTP or HTTPS location URL without credentials.'
      }
      catch { errors.mapsLocation = 'Enter a valid HTTP or HTTPS location URL.' }
    }
    for (const [field, limit] of [['latitude', 90], ['longitude', 180]]) {
      if (text(field) && (!Number.isFinite(Number(text(field))) || Math.abs(Number(text(field))) > limit)) errors[field] = `${registrationLabels[field]} must be between -${limit} and ${limit}.`
    }
  }
  if (step === 3) {
    if (text('gstNumber') && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(text('gstNumber').toUpperCase())) errors.gstNumber = 'Enter a valid 15-character GSTIN.'
    if (text('panNumber') && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(text('panNumber').toUpperCase())) errors.panNumber = 'Enter a valid PAN (e.g. ABCDE1234F).'
    if (text('fssaiNumber') && !/^\d{14}$/.test(text('fssaiNumber'))) errors.fssaiNumber = 'FSSAI licence number must contain 14 digits.'
  }
  if (step === 4) {
    for (const field of ['panDoc', 'gstDoc', 'fssaiDoc', 'aadhaarDoc']) {
      const error = validateRegistrationFile(values[field])
      if (error) errors[field] = error
    }
  }
  if (step === 5) {
    if (text('accountNumber') && !/^\d{9,18}$/.test(text('accountNumber'))) errors.accountNumber = 'Bank account number must contain 9 to 18 digits.'
    if (text('accountNumber') !== text('confirmAccount')) errors.confirmAccount = 'Account numbers do not match.'
    if (text('ifscCode') && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(text('ifscCode').toUpperCase())) errors.ifscCode = 'Enter a valid IFSC code (e.g. SBIN0001234).'
  }
  const fieldsByStep = {
    1: ['ownerName'], 2: ['shopName', 'address', 'city', 'state', 'subCity'],
    3: ['shopRegNumber'], 5: ['holderName', 'bankName'],
  }
  for (const field of fieldsByStep[step] || []) if (/[<>]/u.test(text(field))) errors[field] = 'Use plain text without HTML markup.'
  return errors
}
