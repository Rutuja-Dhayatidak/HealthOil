const { limitAuth } = require('../middleware/authRateLimit');
const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/adminAuth');
const { 
  getAdminStats,
  getAllUsers, 
  loginAdmin, 
  createUserAdmin,
  updateUserAdmin,
  deleteUser, 
  toggleUserStatus, 
  getPendingVendors, 
  getApprovedVendors, 
  approveVendor, 
  rejectVendor,
  getAllProducts,
  approveProduct,
  rejectProduct,
  updateProduct,
  deleteProduct,
  updateVendor,
  deleteVendor,
  getAllOrders,
  updateOrderStatusAdmin,
  handleReturnAdmin,
  deleteOrderAdmin,
  getAdminPayments,
  getVendorsAdmin,
  exportVendorsExcel,
  toggleVendorSuspendStatus,
  sendVendorCommunication
} = require('../controllers/adminController');


const { 
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications
} = require('../controllers/notificationController');
const {
  getAllContactMessagesAdmin,
  updateContactStatusAdmin,
  deleteContactMessageAdmin
} = require('../controllers/contactController');

router.post('/login', limitAuth('login'), loginAdmin);

// All routes below require Super Admin authentication
router.use(protectAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.post('/users', createUserAdmin);
router.put('/users/:id', updateUserAdmin);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/suspend', toggleUserStatus);

router.get('/vendors', getVendorsAdmin);
router.get('/vendors/export-excel', exportVendorsExcel);
router.get('/vendors/pending', getPendingVendors);
router.get('/vendors/approved', getApprovedVendors);
router.patch('/vendors/:id/approve', approveVendor);
router.patch('/vendors/:id/reject', rejectVendor);
router.put('/vendors/:id/suspend', toggleVendorSuspendStatus);
router.post('/vendors/:id/communication', sendVendorCommunication);
router.put('/vendors/:id', updateVendor);
router.delete('/vendors/:id', deleteVendor);

router.get('/products', getAllProducts);
router.patch('/products/:id/approve', approveProduct);
router.patch('/products/:id/reject', rejectProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatusAdmin);
router.put('/orders/:id/return', handleReturnAdmin);
router.delete('/orders/:id', deleteOrderAdmin);
router.get('/payments', getAdminPayments);

// Notifications routes
router.get('/notifications', getNotifications);
router.patch('/notifications/mark-all-read', markAllNotificationsAsRead);
router.patch('/notifications/:id/read', markNotificationAsRead);
router.delete('/notifications/:id', deleteNotification);
router.delete('/notifications', clearAllNotifications);

// Contact Inquiries routes
router.get('/contacts', getAllContactMessagesAdmin);
router.patch('/contacts/:id', updateContactStatusAdmin);
router.delete('/contacts/:id', deleteContactMessageAdmin);

module.exports = router;



