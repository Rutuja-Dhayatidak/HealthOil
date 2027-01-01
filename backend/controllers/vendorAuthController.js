const { issueChallenge, consumeChallenge } = require('../services/otpService');
const { getSigningSecret } = require('../config/security');
const Vendor = require('../models/Vendor');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendEmail } = require('../utils/email');
const { isValidEmail, normalizeEmail } = require('../utils/sanitize');

const registerVendor = async (req, res) => {
  try {
    const { fullName, email, mobile, password } = req.body;

    if (typeof fullName !== 'string' || !fullName.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    const cleanEmail = normalizeEmail(email);

    const cleanMobile = mobile ? String(mobile).trim() : '';
    if (!cleanMobile || !/^\d{10}$/.test(cleanMobile)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    let vendor = await Vendor.findOne({ $or: [{ email: cleanEmail }, { mobile: cleanMobile }] });
    if (vendor) {
      return res.status(400).json({ success: false, message: 'Vendor with email or mobile already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    vendor = new Vendor({
      fullName: fullName.trim(),
      email: cleanEmail,
      mobile: cleanMobile,
      password: hashedPassword,
      onboardingStatus: 'CONTACT_VERIFICATION_PENDING'
    });
    
    await vendor.save();
    
    res.status(201).json({ success: true, message: 'Vendor registered successfully', vendorId: vendor._id });
  } catch (error) {
    console.error('Vendor registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const sendOtp = async (req, res) => {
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

const loginVendor = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!isValidEmail(email) || typeof password !== 'string' || !password) {
      return res.status(400).json({ success: false, message: 'Valid email and password are required' });
    }
    const vendor = await Vendor.findOne({ email: normalizeEmail(email) });
    
    if (vendor && (await bcrypt.compare(password, vendor.password))) {
      if (vendor.vendorStatus === 'SUSPENDED') return res.status(403).json({ success: false, message: 'Vendor account is suspended' });
      const token = jwt.sign(
        { id: vendor._id, role: 'VENDOR' },
        getSigningSecret(),
        { expiresIn: '30d' }
      );
      
      res.json({
        success: true,
        token,
        data: {
          id: vendor._id,
          fullName: vendor.fullName,
          email: vendor.email,
          onboardingStatus: vendor.onboardingStatus,
          vendorStatus: vendor.vendorStatus
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid vendor credentials' });
    }
  } catch (error) {
    console.error('Vendor login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }
    const cleanEmail = normalizeEmail(email);
    const vendor = await Vendor.findOne({ email: cleanEmail });
    
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'No vendor found with this email' });
    }
    
    const resetToken = jwt.sign(
      { id: vendor._id, type: 'reset' },
      getSigningSecret(),
      { expiresIn: '1h' }
    );
    
    const vendorBaseUrl = process.env.VENDOR_PORTAL_URL || req.headers.origin || 'http://localhost:5175';
    const resetLink = `${vendorBaseUrl}/vendor/reset-password?token=${resetToken}`;
    const emailText = `Hello ${vendor.fullName},\n\nYou requested a password reset for your HealthOil Vendor account.\nClick the link below to reset your password:\n\n${resetLink}\n\nIf you did not request this, please ignore this email.`;
    
    await sendEmail(cleanEmail, 'HealthOil Vendor - Password Reset', emailText, { requireDelivery: true });
    
    res.json({ success: true, message: 'Password reset link sent to your email' });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Server error' });
  }
};

const getVendorRegistrationDetails = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id).select('-password');
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    res.json({ success: true, vendor });
  } catch (error) {
    console.error('Get registration details error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateVendorRegistrationDetails = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const {
      fullName,
      email,
      mobile,
      business,
      bank,
      pickupAddress
    } = req.body;

    const trimStringsInObj = (obj) => {
      if (!obj || typeof obj !== 'object') return {};
      const out = {};
      for (const [k, v] of Object.entries(obj)) {
        out[k] = typeof v === 'string' ? v.trim() : v;
      }
      return out;
    };

    // Check unique email/mobile if changed
    if (email !== undefined) {
      if (!isValidEmail(email)) {
        return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
      }
      const cleanEmail = normalizeEmail(email);
      if (cleanEmail !== vendor.email) {
        const existingEmail = await Vendor.findOne({ email: cleanEmail, _id: { $ne: vendor._id } });
        if (existingEmail) {
          return res.status(400).json({ success: false, message: 'Email is already registered by another vendor' });
        }
        vendor.email = cleanEmail;
      }
    }

    if (mobile !== undefined) {
      const cleanMobile = String(mobile).trim();
      if (!/^\d{10}$/.test(cleanMobile)) {
        return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
      }
      if (cleanMobile !== vendor.mobile) {
        const existingMobile = await Vendor.findOne({ mobile: cleanMobile, _id: { $ne: vendor._id } });
        if (existingMobile) {
          return res.status(400).json({ success: false, message: 'Mobile is already registered by another vendor' });
        }
        vendor.mobile = cleanMobile;
      }
    }

    if (fullName !== undefined) {
      const cleanName = String(fullName).trim();
      if (cleanName.length < 2) {
        return res.status(400).json({ success: false, message: 'Owner name must be at least 2 characters.' });
      }
      vendor.fullName = cleanName;
    }

    // Update business details
    if (business && typeof business === 'object') {
      const cleanBusiness = trimStringsInObj(business);
      if (cleanBusiness.gstNumber) {
        cleanBusiness.gstNumber = cleanBusiness.gstNumber.toUpperCase();
        if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(cleanBusiness.gstNumber)) {
          return res.status(400).json({ success: false, message: 'Invalid 15-character GSTIN format.' });
        }
      }
      if (cleanBusiness.panNumber) {
        cleanBusiness.panNumber = cleanBusiness.panNumber.toUpperCase();
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanBusiness.panNumber)) {
          return res.status(400).json({ success: false, message: 'Invalid 10-character PAN format.' });
        }
      }
      const cleanBusinessAddr = business.address ? trimStringsInObj(business.address) : {};
      if (cleanBusinessAddr.pincode && !/^\d{6}$/.test(cleanBusinessAddr.pincode)) {
        return res.status(400).json({ success: false, message: 'Business pincode must be 6 digits.' });
      }
      vendor.business = {
        ...vendor.business?.toObject?.() || vendor.business || {},
        ...cleanBusiness,
        address: {
          ...vendor.business?.address?.toObject?.() || vendor.business?.address || {},
          ...cleanBusinessAddr
        }
      };
    }

    // Update bank details
    if (bank && typeof bank === 'object') {
      const cleanBank = trimStringsInObj(bank);
      const { accountNumber, confirmAccount, confirmAccountNumber } = cleanBank;
      const confirm = confirmAccount !== undefined ? confirmAccount : confirmAccountNumber;
      if (confirm !== undefined && accountNumber !== confirm) {
        return res.status(400).json({ success: false, message: 'Account Number and Confirm Account Number do not match.' });
      }
      if (accountNumber && !/^\d{9,18}$/.test(accountNumber)) {
        return res.status(400).json({ success: false, message: 'Bank account number must be 9 to 18 digits.' });
      }
      if (cleanBank.ifscCode) {
        cleanBank.ifscCode = cleanBank.ifscCode.toUpperCase();
        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanBank.ifscCode)) {
          return res.status(400).json({ success: false, message: 'Invalid IFSC code format (e.g. SBIN0001234).' });
        }
      }
      vendor.bank = {
        ...vendor.bank?.toObject?.() || vendor.bank || {},
        ...cleanBank
      };
    }

    // Update pickup address
    if (pickupAddress && typeof pickupAddress === 'object') {
      const cleanPickup = trimStringsInObj(pickupAddress);
      if (cleanPickup.mobile && !/^\d{10}$/.test(cleanPickup.mobile)) {
        return res.status(400).json({ success: false, message: 'Pickup mobile number must be 10 digits.' });
      }
      if (cleanPickup.pincode && !/^\d{6}$/.test(cleanPickup.pincode)) {
        return res.status(400).json({ success: false, message: 'Pickup pincode must be 6 digits.' });
      }
      vendor.pickupAddress = {
        ...vendor.pickupAddress?.toObject?.() || vendor.pickupAddress || {},
        ...cleanPickup
      };
    }

    await vendor.save();

    const updatedVendor = await Vendor.findById(vendor._id).select('-password');
    res.json({
      success: true,
      message: 'Vendor registration details updated successfully',
      vendor: updatedVendor
    });
  } catch (error) {
    console.error('Update registration details error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || typeof token !== 'string') {
      return res.status(400).json({ success: false, message: 'Reset token is required' });
    }
    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getSigningSecret(), { algorithms: ['HS256'] });
    } catch {
      return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired' });
    }

    if (decoded?.type !== 'reset' || !decoded?.id) {
      return res.status(400).json({ success: false, message: 'Invalid reset token' });
    }

    const vendor = await Vendor.findById(decoded.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor account not found' });
    }

    vendor.password = await bcrypt.hash(newPassword, 10);
    await vendor.save();

    res.json({ success: true, message: 'Password reset successful. Please sign in with your new password.' });
  } catch (error) {
    console.error('Vendor reset password error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { 
  registerVendor, 
  sendOtp, 
  verifyOtp, 
  loginVendor, 
  forgotPassword,
  resetPassword,
  getVendorRegistrationDetails,
  updateVendorRegistrationDetails
};
