from pathlib import Path
root=Path(__file__).resolve().parents[3]
def edit(file,fn):
 p=root/file;s=p.read_text(encoding='utf-8-sig');p.write_text(fn(s),encoding='utf-8')
def repl(s,a,b):
 assert a in s,a[:80]
 return s.replace(a,b)
# Remove signing fallbacks everywhere they occur, including optional auth parsing.
for p in (root/'backend').rglob('*.js'):
 if 'node_modules' in p.parts:continue
 s=p.read_text(encoding='utf-8-sig')
 if "process.env.JWT_SECRET || 'secret'" in s:
  s=s.replace("process.env.JWT_SECRET || 'secret'",'getSigningSecret()')
  depth='../' if p.parent.name in ['controllers','middleware'] else './'
  s="const { getSigningSecret } = require('"+depth+"config/security');\n"+s
  s=s.replace('jwt.verify(token, getSigningSecret())',"jwt.verify(token, getSigningSecret(), { algorithms: ['HS256'] })")
  p.write_text(s,encoding='utf-8')
def customer(s):
 s=repl(s,"const Otp = require('../models/Otp');","const { issueChallenge, consumeChallenge } = require('../services/otpService');")
 start=s.index('// Generate 6-digit OTP');end=s.index('const sendOtp',start);s=s[:start]+s[end:]
 start=s.index('    const otpCode = generateOtp();');end=s.index('\n  } catch (error)',start)
 s=s[:start]+"    await issueChallenge({ email: cleanEmail, platform, purpose: 'REGISTER' });\n    res.json({ success: true, message: 'Verification code sent to email' });"+s[end:]
 s=repl(s,"    // Verify OTP\n    const validOtp = await Otp.findOne({ email: cleanEmail, otp: cleanOtp });\n    if (!validOtp) {\n      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });\n    }", "    await consumeChallenge({ email: cleanEmail, platform, purpose: 'REGISTER' }, cleanOtp);")
 s=repl(s,"    // Delete used OTP\n    await Otp.deleteOne({ email: cleanEmail });",'    // Challenge was atomically consumed before account creation.')
 start=s.index('    const otpCode = generateOtp();');end=s.index('\n  } catch (error)',start)
 s=s[:start]+"    await issueChallenge({ email: cleanEmail, platform, purpose: 'PASSWORD_RESET', accountId: existingUser._id });\n    res.json({ success: true, message: 'Password reset code sent to email' });"+s[end:]
 # The registration replacement also matched the reset query. Bind that flow to its account/purpose.
 start=s.index('const resetPassword');end=s.index('const getUserProfile',start)
 part=s[start:end]
 part=repl(part,"await consumeChallenge({ email: cleanEmail, platform, purpose: 'REGISTER' }, cleanOtp);","const account = await Model.findOne({ email: cleanEmail });\n    if (!account || account.status === 'suspended') return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });\n    await consumeChallenge({ email: cleanEmail, platform, purpose: 'PASSWORD_RESET', accountId: account._id }, cleanOtp);")
 s=s[:start]+part+s[end:]
 # Preserve deliberate service validation/429/delivery failures without exposing provider details.
 for label in ['Send OTP error:','Registration error:','Forgot password OTP error:','Reset password error:']:
  s=s.replace("console.error('"+label+"', error);\n    res.status(500).json({ success: false, message: 'Server error' });", "res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Server error' });")
 start=s.index('    let payload;',s.index('const googleLogin'));end=s.index('\n    const Model = getModel(platform);',start)
 s=s[:start]+'''    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({ idToken, audience: envClientId });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({ success: false, message: 'Google identity verification failed' });
    }
    const { sub: googleId, email, name, picture } = payload || {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const audiences = Array.isArray(payload?.aud) ? payload.aud : [payload?.aud];
    if (!googleId || !isValidEmail(cleanEmail) || payload.email_verified !== true ||
        !['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss) ||
        !audiences.includes(envClientId) || !Number.isFinite(payload.exp) || payload.exp <= Date.now() / 1000 ||
        !Number.isFinite(payload.iat) || payload.iat > Date.now() / 1000 + 300) {
      return res.status(401).json({ success: false, message: 'Google identity verification failed' });
    }
'''+s[end:]
 # Existing mobile/website flow is preserved; reject unsupported platforms explicitly.
 s=s.replace("    const cleanEmail = normalizeEmail(email);", "    if (!['website', 'mobile'].includes(platform)) return res.status(400).json({ success: false, message: 'Invalid platform' });\n    const cleanEmail = normalizeEmail(email);")
 return s
edit('backend/controllers/authController.js',customer)
def vendor(s):
 s="const { issueChallenge, consumeChallenge } = require('../services/otpService');\n"+s
 start=s.index('const sendOtp =');end=s.index('const loginVendor =',start)
 s=s[:start]+'''const sendOtp = async (req, res) => {
  try {
    const { vendorId, email } = req.body;
    const vendor = vendorId ? await Vendor.findById(vendorId) : await Vendor.findOne({ email: normalizeEmail(email) });
    if (!vendor || vendor.vendorStatus === 'SUSPENDED') return res.status(400).json({ success: false, message: 'Vendor is not eligible for verification' });
    await issueChallenge({ email: normalizeEmail(vendor.email), platform: 'vendor', purpose: 'VENDOR_CONTACT', accountId: vendor._id });
    res.json({ success: true, message: 'Verification code sent to the registered email' });
  } catch (error) { res.status(error.status || 400).json({ success: false, message: error.status ? error.message : 'Unable to send verification code' }); }
};
const verifyOtp = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.body.vendorId);
    if (!vendor || vendor.vendorStatus === 'SUSPENDED') return res.status(400).json({ success: false, message: 'Vendor is not eligible for verification' });
    await consumeChallenge({ email: normalizeEmail(vendor.email), platform: 'vendor', purpose: 'VENDOR_CONTACT', accountId: vendor._id }, req.body.otp);
    if (vendor.onboardingStatus === 'CONTACT_VERIFICATION_PENDING') {
      vendor.onboardingStatus = 'OTP_VERIFIED';
      await vendor.save();
    }
    const token = jwt.sign({ id: vendor._id, role: 'VENDOR' }, getSigningSecret(), { expiresIn: '30d' });
    res.json({ success: true, message: 'OTP verified', token });
  } catch (error) { res.status(error.status || 400).json({ success: false, message: error.status ? error.message : 'Unable to verify code' }); }
};

'''+s[end:]
 s=repl(s,"    if (vendor && (await bcrypt.compare(password, vendor.password))) {", "    if (vendor && (await bcrypt.compare(password, vendor.password))) {\n      if (vendor.vendorStatus === 'SUSPENDED') return res.status(403).json({ success: false, message: 'Vendor account is suspended' });")
 return s
edit('backend/controllers/vendorAuthController.js',vendor)
def email(s):
 s=repl(s,"  auth: {\n    user: process.env.SMTP_USER,\n    pass: process.env.SMTP_PASS,\n  },", "  auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,\n  connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,")
 s=repl(s,'    await transporter.sendMail(mailOptions);',"    const result = await transporter.sendMail(mailOptions);\n    if (options.requireDelivery && result.rejected?.length) throw new Error('Recipient rejected');\n    return result;")
 s=s.replace('    console.log(`Email sent to ${to}`);','')
 s=repl(s,'    console.error(`Error sending email to ${to}:`, error);',"    if (options.requireDelivery) throw Object.assign(new Error('Email delivery failed'), { status: 502 });\n    console.error('Email delivery failed');")
 return s
edit('backend/utils/email.js',email)
def public(s):
 s=repl(s,"    const filterQuery = {\n      $or:","    const filterQuery = {\n      vendorStatus: { $ne: 'SUSPENDED' },\n      $or:")
 s=repl(s,'const vendor = await Vendor.findById(id);',"const vendor = await Vendor.findOne({ _id: id, vendorStatus: { $ne: 'SUSPENDED' } });")
 s=repl(s,"    const filterQuery = {\n      status: { $in: ['ACTIVE', 'APPROVED'] }", "    const visibleVendors = await Vendor.find({ vendorStatus: { $ne: 'SUSPENDED' } }).distinct('_id');\n    const filterQuery = {\n      vendor: { $in: visibleVendors },\n      status: { $in: ['ACTIVE', 'APPROVED'] }")
 s=s.replace('await Vendor.findById(vendorId).lean()',"await Vendor.findOne({ _id: vendorId, vendorStatus: { $ne: 'SUSPENDED' } }).lean()")
 return s
edit('backend/controllers/publicShopController.js',public)
def review(s):
 s=s.replace(".populate('user', 'name email phone')",".populate('user', 'name')")
 return s
edit('backend/routes/reviewRoutes.js',review)
# Rate limiting applies only to authentication/verification routes.
for file,actions in {
 'backend/routes/authRoutes.js':{'send-otp':'send','register':'verify','login':'login','google-login':'login','forgot-password-otp':'send','reset-password':'verify'},
 'backend/routes/vendorRoutes.js':{'register':'login','otp/send':'send','otp/verify':'verify','login':'login','forgot-password':'send','reset-password':'verify'},
 'backend/routes/adminRoutes.js':{'login':'login'}
}.items():
 def limits(s):
  s="const { limitAuth } = require('../middleware/authRateLimit');\n"+s
  for route,action in actions.items():s=repl(s,"router.post('/"+route+"',", "router.post('/"+route+"', limitAuth('"+action+"'),")
  return s
 edit(file,limits)
