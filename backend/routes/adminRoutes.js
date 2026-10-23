const express = require('express');
const router = express.Router();
const { 
  getAdminStats,
  getAllUsers, 
  loginAdmin, 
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
  getAllOrders,
  updateOrderStatusAdmin,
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

router.post('/login', loginAdmin);
router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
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

router.get('/products', getAllProducts);
router.patch('/products/:id/approve', approveProduct);
router.patch('/products/:id/reject', rejectProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatusAdmin);
router.get('/payments', getAdminPayments);

// Notifications routes
router.get('/notifications', getNotifications);
router.patch('/notifications/mark-all-read', markAllNotificationsAsRead);
router.patch('/notifications/:id/read', markNotificationAsRead);
router.delete('/notifications/:id', deleteNotification);
router.delete('/notifications', clearAllNotifications);

module.exports = router;



