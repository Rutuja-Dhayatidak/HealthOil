const { getSigningSecret } = require('../config/security');
const WebsiteUser = require('../models/WebsiteUser');
const MobileUser = require('../models/MobileUser');
const { OAuth2Client } = require('google-auth-library');

const getModel = (platform) => platform === 'mobile' ? MobileUser : WebsiteUser;
const { issueChallenge, consumeChallenge } = require('../services/otpService');
const { sendEmail } = require('../utils/email');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  isValidEmail,
  normalizeEmail,
  isValidPhone
} = require('../utils/sanitize');


const sendOtp = async (req, res) => {
  try {
    const { email, platform = 'website' } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    if (!['website', 'mobile'].includes(platform)) return res.status(400).json({ success: false, message: 'Invalid platform' });
    const cleanEmail = normalizeEmail(email);
    const Model = getModel(platform);

    // Check if user already exists
    const existingUser = await Model.findOne({ email: cleanEmail });
    if (existingUser) return res.status(400).json({ success: false, message: 'User already exists' });

    await issueChallenge({ email: cleanEmail, platform, purpose: 'REGISTER' });
    res.json({ success: true, message: 'Verification code sent to email' });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Server error' });
  }
};

const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, otp, platform = 'website' } = req.body;

    if (typeof name !== 'string' || !isValidEmail(email) || typeof password !== 'string' || !otp) {
      return res.status(400).json({ success: false, message: 'Please provide valid name, email, phone, password, and OTP' });
    }

    const cleanName = name
      .normalize('NFC')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff<>]/gu, '')
      .replace(/\s+/gu, ' ')
      .trim();

    if (cleanName.length < 2 || cleanName.length > 100 || !/\p{L}/u.test(cleanName)) {
      return res.status(400).json({ success: false, message: 'Full name must be 2 to 100 characters and include letters' });
    }

    const cleanPhone = String(phone || '').normalize('NFC').replace(/[\s()-]/g, '').trim();
    if (!/^\+?\d{10,15}$/.test(cleanPhone) || !isValidPhone(cleanPhone)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10 to 15 digit phone number' });
    }

    if (!password.trim() || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters and cannot be only spaces' });
    }

    if (!['website', 'mobile'].includes(platform)) return res.status(400).json({ success: false, message: 'Invalid platform' });
    const cleanEmail = normalizeEmail(email);
    const cleanOtp = String(otp).trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({ success: false, message: 'OTP must be 6 digits' });
    }

    const Model = getModel(platform);

    await consumeChallenge({ email: cleanEmail, platform, purpose: 'REGISTER' }, cleanOtp);

    // Check again if user exists
    const existingUser = await Model.findOne({ email: cleanEmail });
    if (existingUser) return res.status(400).json({ success: false, message: 'User already exists' });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = new Model({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password: hashedPassword
    });

    await newUser.save();

    // Challenge was atomically consumed before account creation.

    // Generate JWT
    const token = jwt.sign(
      { id: newUser._id, platform }, 
      getSigningSecret(), 
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone
      }
    });

  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Server error' });
  }
};

const sendForgotPasswordOtp = async (req, res) => {
  try {
    const { email, platform = 'website' } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    if (!['website', 'mobile'].includes(platform)) return res.status(400).json({ success: false, message: 'Invalid platform' });
    const cleanEmail = normalizeEmail(email);
    const Model = getModel(platform);

    // Check if user exists
    const existingUser = await Model.findOne({ email: cleanEmail });
    if (!existingUser) return res.status(404).json({ success: false, message: 'User not found' });

    if (existingUser.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact the administrator.'
      });
    }

    await issueChallenge({ email: cleanEmail, platform, purpose: 'PASSWORD_RESET', accountId: existingUser._id });
    res.json({ success: true, message: 'Password reset code sent to email' });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Server error' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, platform = 'website' } = req.body;

    if (!isValidEmail(email) || !otp || typeof newPassword !== 'string') {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
    }

    if (!['website', 'mobile'].includes(platform)) return res.status(400).json({ success: false, message: 'Invalid platform' });
    const cleanEmail = normalizeEmail(email);
    const cleanOtp = String(otp).trim();
    const Model = getModel(platform);

    const account = await Model.findOne({ email: cleanEmail });
    if (!account || account.status === 'suspended') return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
    await consumeChallenge({ email: cleanEmail, platform, purpose: 'PASSWORD_RESET', accountId: account._id }, cleanOtp);

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await Model.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword });

    // Challenge was atomically consumed before account creation.

    res.json({ success: true, message: 'Password reset successfully' });

  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Server error' });
  }
};


const getUserProfile = async (req, res) => {
  try {
    const Model = getModel(req.user.platform);
    const user = await Model.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact the administrator.'
      });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password, platform = 'website' } = req.body;
    if (!isValidEmail(email) || typeof password !== 'string' || !password) {
      return res.status(400).json({ success: false, message: 'Valid email and password are required' });
    }

    if (!['website', 'mobile'].includes(platform)) return res.status(400).json({ success: false, message: 'Invalid platform' });
    const cleanEmail = normalizeEmail(email);
    let effectivePlatform = platform;
    let user = await getModel(effectivePlatform).findOne({ email: cleanEmail });

    // Fall back to the other platform collection so website & mobile accounts stay synced
    if (!user) {
      const fallbackPlatform = platform === 'mobile' ? 'website' : 'mobile';
      const fallbackUser = await getModel(fallbackPlatform).findOne({ email: cleanEmail });
      if (fallbackUser) {
        user = fallbackUser;
        effectivePlatform = fallbackPlatform;
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact the administrator.'
      });
    }

    if (user.password && (await bcrypt.compare(password, user.password))) {
      res.json({
        success: true,
        token: jwt.sign(
          { id: user._id, platform: effectivePlatform }, 
          getSigningSecret(), 
          { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        ),
        user: { id: user._id, name: user.name, email: user.email, phone: user.phone, status: user.status }
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const platform = req.user.platform || 'mobile';
    const Model = getModel(platform);

    // Delete user from database
    const deletedUser = await Model.findByIdAndDelete(userId);

    // Clean up cart and wishlist if models exist
    try {
      const Cart = require('../models/Cart');
      await Cart.deleteMany({ user: userId });
    } catch (e) {
      console.log('Cart cleanup skipped:', e.message);
    }

    try {
      const Wishlist = require('../models/Wishlist');
      await Wishlist.deleteMany({ user: userId });
    } catch (e) {
      console.log('Wishlist cleanup skipped:', e.message);
    }

    res.json({
      success: true,
      message: 'Account permanently deleted from database.'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ success: false, message: 'Server error while deleting account.' });
  }
};

const googleClient = new OAuth2Client();

const googleLogin = async (req, res) => {
  try {
    const { idToken, platform = 'website' } = req.body;
    if (!['website', 'mobile'].includes(platform)) return res.status(400).json({ success: false, message: 'Invalid platform' });
    if (!idToken) {
      return res.status(400).json({ success: false, message: 'Google ID token is required' });
    }

    const envClientId = process.env.GOOGLE_CLIENT_ID ? process.env.GOOGLE_CLIENT_ID.trim() : '';
    if (!envClientId) {
      return res.status(500).json({ success: false, message: 'GOOGLE_CLIENT_ID is not configured in server .env' });
    }

    let payload;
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

    const Model = getModel(platform);
    let user = await Model.findOne({ email: cleanEmail });

    if (!user) {
      user = new Model({
        name: name || 'Google User',
        email: cleanEmail,
        googleId,
        avatar: picture,
      });
      await user.save();
    } else {
      if (!user.googleId) user.googleId = googleId;
      if (picture && !user.avatar) user.avatar = picture;
      await user.save();
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact the administrator.'
      });
    }

    const token = jwt.sign(
      { id: user._id, platform },
      getSigningSecret(),
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        avatar: user.avatar || picture || '',
        status: user.status
      }
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ success: false, message: 'Server error during Google Authentication' });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const Model = getModel(req.user.platform);
    const user = await Model.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, email, phone } = req.body;
    const cleanName = typeof name === 'string' ? name.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim() : '';
    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({ success: false, message: 'Full name must be between 2 and 100 characters' });
    }
    if (!/^[A-Za-z\s.'-]+$/.test(cleanName)) {
      return res.status(400).json({ success: false, message: 'Full name can only contain letters, spaces, dots, and hyphens' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }
    if (!['website', 'mobile'].includes(platform)) return res.status(400).json({ success: false, message: 'Invalid platform' });
    const cleanEmail = normalizeEmail(email);

    const cleanPhone = typeof phone === 'string' || typeof phone === 'number'
      ? String(phone).replace(/(?!^\+)[^\d]/g, '')
      : '';
    if (!isValidPhone(cleanPhone)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10 to 15 digit phone number' });
    }

    if (cleanEmail !== user.email) {
      const existing = await Model.findOne({ email: cleanEmail, _id: { $ne: user._id } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Email is already in use by another account' });
      }
    }

    user.name = cleanName;
    user.email = cleanEmail;
    user.phone = cleanPhone;
    await user.save();

    const safeUser = user.toObject();
    delete safeUser.password;
    res.json({ success: true, message: 'Profile updated successfully', user: safeUser });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

const saveUserAddress = async (req, res) => {
  try {
    const Model = getModel(req.user.platform);
    const user = await Model.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const {
      id,
      label,
      name,
      phone,
      alternatePhone,
      houseNo,
      roadArea,
      landmark,
      city,
      state,
      pincode,
      addressText,
      line1,
      line2,
      lat,
      lng,
      isPrimary
    } = req.body;

    const cleanStr = (v) => (typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim() : '');
    const cleanName = cleanStr(name || user.name || '');
    const cleanPhone = String(phone || user.phone || '').replace(/\D/g, '').slice(-10);
    const cleanAltPhone = alternatePhone ? String(alternatePhone).replace(/\D/g, '').slice(-10) : '';
    const cleanHouse = cleanStr(houseNo);
    const cleanRoad = cleanStr(roadArea);
    const cleanLandmark = cleanStr(landmark);
    const cleanCity = cleanStr(city);
    const cleanState = cleanStr(state);
    const cleanPincode = pincode ? String(pincode).replace(/\D/g, '').slice(0, 6) : '';

    if (cleanPincode && !/^\d{6}$/.test(cleanPincode)) {
      return res.status(400).json({ success: false, message: 'Pincode must be a valid 6-digit number' });
    }
    if (cleanPhone && !/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({ success: false, message: 'Phone number must be 10 digits' });
    }

    const structuredLine1 = [cleanHouse, cleanRoad].filter(Boolean).join(', ');
    const structuredLine2 = [
      cleanLandmark ? `Near ${cleanLandmark}` : '',
      cleanCity,
      cleanState && cleanPincode ? `${cleanState} - ${cleanPincode}` : (cleanState || cleanPincode)
    ].filter(Boolean).join(', ');

    const finalLine1 = cleanStr(line1) || structuredLine1;
    const finalLine2 = cleanStr(line2) || structuredLine2;
    const combinedText = (cleanStr(addressText) || [finalLine1, finalLine2].filter(Boolean).join(', ')).trim();

    if (!combinedText) {
      return res.status(400).json({ success: false, message: 'Delivery address is required' });
    }

    const newAddr = {
      id: id || `addr-${Date.now()}`,
      label: ['Home', 'Work', 'Other'].includes(cleanStr(label)) ? cleanStr(label) : 'Home',
      name: cleanName,
      phone: cleanPhone,
      alternatePhone: cleanAltPhone,
      houseNo: cleanHouse,
      roadArea: cleanRoad,
      landmark: cleanLandmark,
      city: cleanCity,
      state: cleanState,
      pincode: cleanPincode,
      addressText: combinedText,
      line1: finalLine1 || combinedText,
      line2: finalLine2,
      lat: typeof lat === 'number' && Number.isFinite(lat) ? lat : undefined,
      lng: typeof lng === 'number' && Number.isFinite(lng) ? lng : undefined,
      isPrimary: Boolean(isPrimary)
    };

    if (!Array.isArray(user.savedAddresses)) {
      user.savedAddresses = [];
    }

    const normalizeAddr = (str) => String(str || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const targetNorm = normalizeAddr(combinedText);
    const duplicate = user.savedAddresses.find(
      (a) => a.id !== newAddr.id && normalizeAddr(a.addressText) === targetNorm
    );
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'This delivery address is already saved.'
      });
    }

    if (newAddr.isPrimary) {
      user.savedAddresses.forEach((a) => { a.isPrimary = false; });
    }

    const existingIdx = user.savedAddresses.findIndex((a) => a.id === newAddr.id);
    if (existingIdx > -1) {
      user.savedAddresses[existingIdx] = newAddr;
    } else {
      user.savedAddresses.unshift(newAddr);
    }

    await user.save();
    res.json({ success: true, address: newAddr, savedAddresses: user.savedAddresses });
  } catch (error) {
    console.error('Save user address error:', error);
    res.status(500).json({ success: false, message: 'Failed to save address' });
  }
};

const deleteUserAddress = async (req, res) => {
  try {
    const Model = getModel(req.user.platform);
    const user = await Model.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const addrId = req.params.id;
    user.savedAddresses = (user.savedAddresses || []).filter((a) => a.id !== addrId);
    if (user.savedAddresses.length > 0 && !user.savedAddresses.some((a) => a.isPrimary)) {
      user.savedAddresses[0].isPrimary = true;
    }
    await user.save();
    res.json({ success: true, savedAddresses: user.savedAddresses });
  } catch (error) {
    console.error('Delete user address error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete address' });
  }
};

module.exports = { 
  sendOtp, 
  registerUser, 
  sendForgotPasswordOtp, 
  resetPassword, 
  getUserProfile, 
  updateUserProfile,
  saveUserAddress,
  deleteUserAddress,
  loginUser,
  googleLogin,
  deleteAccount 
};


