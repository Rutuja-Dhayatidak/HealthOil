const { limitAuth } = require('../middleware/authRateLimit');
const { sanitizeFor } = require('../middleware/registrationSanitization');
const express = require('express');
const router = express.Router();
const cloudinary = require('cloudinary').v2;
const { protectVendor } = require('../middleware/vendorAuth');

const { 
  registerVendor, 
  sendOtp, 
  verifyOtp, 
  loginVendor, 
  forgotPassword,
  resetPassword,
  getVendorRegistrationDetails,
  updateVendorRegistrationDetails
} = require('../controllers/vendorAuthController');
const { saveBusinessDetails, uploadDocument, savePickupAddress, saveBankDetails, submitApplication } = require('../controllers/vendorOnboardingController');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const { secureUpload } = require('../middleware/secureUpload');
const { getPrivateDocument } = require('../controllers/privateDocumentController');
router.get('/documents/:vendorId/:documentId', getPrivateDocument);

// Auth Routes
router.post('/register', limitAuth('login'), sanitizeFor('vendor'), registerVendor);
router.post('/otp/send', limitAuth('send'), sendOtp);
router.post('/otp/verify', limitAuth('verify'), verifyOtp);
router.post('/login', limitAuth('login'), loginVendor);
router.post('/forgot-password', limitAuth('send'), forgotPassword);
router.post('/reset-password', limitAuth('verify'), resetPassword);

// Onboarding Routes (Protected)
router.post('/onboarding/business', protectVendor, sanitizeFor('business'), saveBusinessDetails);
router.post('/onboarding/documents', protectVendor, secureUpload('kyc'), uploadDocument);
router.post('/onboarding/pickup', protectVendor, sanitizeFor('pickup'), savePickupAddress);
router.post('/onboarding/bank', protectVendor, sanitizeFor('bank'), saveBankDetails);
router.post('/onboarding/submit', protectVendor, submitApplication);

// Vendor Registration Details Update Routes
router.get('/registration-details', protectVendor, getVendorRegistrationDetails);
router.put('/registration-details', protectVendor, updateVendorRegistrationDetails);

const { getStoreProfile, updateStoreProfile, uploadStoreImages } = require('../controllers/vendorShopController');

// Shop Profile Routes
router.get('/shop/profile', protectVendor, getStoreProfile);
router.put('/shop/profile', protectVendor, updateStoreProfile);
router.post('/shop/profile/images', protectVendor, secureUpload('profile'), uploadStoreImages);

const { getVendorOrders, updateOrderStatus, getVendorDashboardStats } = require('../controllers/vendorOrderController');
const { getVendorAnalyticsReports } = require('../controllers/vendorAnalyticsController');

// Vendor Order & Analytics Routes
router.get('/dashboard/stats', protectVendor, getVendorDashboardStats);
router.get('/orders', protectVendor, getVendorOrders);
router.put('/orders/:orderId/status', protectVendor, updateOrderStatus);
router.get('/analytics/reports', protectVendor, getVendorAnalyticsReports);

const { 
  getVendorOffers, 
  createVendorOffer, 
  updateVendorOffer, 
  toggleOfferStatus, 
  deleteVendorOffer 
} = require('../controllers/vendorOfferController');

// Vendor Offer Routes
router.get('/offers', protectVendor, getVendorOffers);
router.post('/offers', protectVendor, createVendorOffer);
router.put('/offers/:id', protectVendor, updateVendorOffer);
router.patch('/offers/:id/status', protectVendor, toggleOfferStatus);
router.delete('/offers/:id', protectVendor, deleteVendorOffer);

const {
  getVendorNotifications,
  markVendorNotificationAsRead,
  markAllVendorNotificationsAsRead,
  deleteVendorNotification,
  clearAllVendorNotifications
} = require('../controllers/notificationController');

// Vendor Notification Routes
router.get('/notifications', protectVendor, getVendorNotifications);
router.patch('/notifications/mark-all-read', protectVendor, markAllVendorNotificationsAsRead);
router.patch('/notifications/:id/read', protectVendor, markVendorNotificationAsRead);
router.delete('/notifications/clear-all', protectVendor, clearAllVendorNotifications);
router.delete('/notifications/:id', protectVendor, deleteVendorNotification);

module.exports = router;
