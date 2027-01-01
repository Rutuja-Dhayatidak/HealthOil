const { limitAuth } = require('../middleware/authRateLimit');
const { sanitizeFor } = require('../middleware/registrationSanitization');
const express = require('express');
const router = express.Router();
const { 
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
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/send-otp', limitAuth('send'), sanitizeFor('otp'), sendOtp);
router.post('/register', limitAuth('verify'), sanitizeFor('customer'), registerUser);
router.post('/login', limitAuth('login'), loginUser);
router.post('/google-login', limitAuth('login'), googleLogin);
router.post('/forgot-password-otp', limitAuth('send'), sendForgotPasswordOtp);
router.post('/reset-password', limitAuth('verify'), resetPassword);
router.get('/me', protect, getUserProfile);
router.put('/me', protect, updateUserProfile);
router.post('/addresses', protect, saveUserAddress);
router.delete('/addresses/:id', protect, deleteUserAddress);
router.delete('/delete-account', protect, deleteAccount);
router.delete('/me', protect, deleteAccount);


module.exports = router;
