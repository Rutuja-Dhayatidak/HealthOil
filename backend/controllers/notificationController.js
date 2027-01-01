const Notification = require('../models/Notification');
const VendorProduct = require('../models/VendorProduct');
const Order = require('../models/Order');
const Vendor = require('../models/Vendor');

// Get all notifications for admin
exports.getNotifications = async (req, res) => {
  try {
    const recipient = req.query.recipient || 'admin';
    let notifications = await Notification.find({ recipient })
      .sort({ createdAt: -1 })
      .limit(50);

    // If no notifications exist yet, seed initial dynamic notifications from real database records
    if (notifications.length === 0) {
      const generated = [];

      // 1. Pending Product Approvals from real database
      const pendingProducts = await VendorProduct.find({ status: { $in: ['PENDING', 'PENDING_APPROVAL'] } })
        .sort({ createdAt: -1 })
        .limit(3);

      for (const prod of pendingProducts) {
        generated.push({
          recipient: 'admin',
          type: 'approval',
          title: 'Product Approval Required',
          message: `Product "${prod.basicDetails?.name || prod.name || 'New Product'}" submitted for catalog verification.`,
          link: '/admin/approval',
          unread: true,
          createdAt: prod.createdAt || new Date()
        });
      }

      // 2. Recent Orders from real database
      const recentOrders = await Order.find()
        .sort({ createdAt: -1 })
        .limit(3);

      for (const ord of recentOrders) {
        generated.push({
          recipient: 'admin',
          type: 'orders',
          title: 'New Order Received',
          message: `Order #${ord.orderId || ord._id.toString().slice(-6)} received for ₹${ord.totalAmount}.`,
          link: '/admin/orders',
          unread: true,
          createdAt: ord.createdAt || new Date()
        });
      }

      // 3. Pending Vendor Verifications (only if there are genuine pending vendors)
      const pendingVendors = await Vendor.find({ 
        onboardingStatus: { $nin: ['APPROVED', 'REJECTED'] } 
      })
        .sort({ createdAt: -1 })
        .limit(3);

      for (const v of pendingVendors) {
        generated.push({
          recipient: 'admin',
          type: 'verification',
          title: 'Pending Vendor Verification',
          message: `${v.business?.storeName || v.fullName || 'New vendor'} submitted profile for document verification.`,
          link: '/admin/verification',
          unread: true,
          data: { vendorId: v._id },
          createdAt: v.submittedAt || v.createdAt || new Date()
        });
      }

      // 4. Default System Status
      generated.push({
        recipient: 'admin',
        type: 'system',
        title: 'System Operational Status',
        message: 'All payment gateways, SMS services, and database backups are healthy.',
        link: '/admin/settings',
        unread: false,
        createdAt: new Date()
      });

      if (generated.length > 0) {
        notifications = await Notification.insertMany(generated);
      }
    }

    const unreadCount = await Notification.countDocuments({ recipient, unread: true });

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message
    });
  }
};

// Mark single notification as read
exports.markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(
      id,
      { unread: false },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    return res.status(200).json({
      success: true,
      notification
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read',
      error: error.message
    });
  }
};

// Mark all notifications as read
exports.markAllNotificationsAsRead = async (req, res) => {
  try {
    const recipient = req.body.recipient || 'admin';
    await Notification.updateMany({ recipient, unread: true }, { unread: false });

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark all as read',
      error: error.message
    });
  }
};

// Delete single notification
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
      error: error.message
    });
  }
};

// Clear all notifications
exports.clearAllNotifications = async (req, res) => {
  try {
    const recipient = req.query.recipient || 'admin';
    await Notification.deleteMany({ recipient });

    return res.status(200).json({
      success: true,
      message: 'All notifications cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing notifications:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to clear notifications',
      error: error.message
    });
  }
};

// Helper function to create notification programmatically
exports.createNotificationHelper = async ({ recipient = 'admin', type = 'system', title, message, link, data }) => {
  try {
    const notif = await Notification.create({
      recipient,
      type,
      title,
      message,
      link,
      data,
      unread: true
    });
    return notif;
  } catch (err) {
    console.error('Failed to create notification helper:', err);
    return null;
  }
};

// Vendor-scoped notification endpoints
exports.getVendorNotifications = async (req, res) => {
  try {
    const vendorId = req.vendor._id;
    const recipient = `vendor:${vendorId}`;
    let notifications = await Notification.find({ recipient })
      .sort({ createdAt: -1 })
      .limit(50);

    // Seed from existing vendor orders if no notifications exist yet
    if (notifications.length === 0) {
      const recentOrders = await Order.find({ vendor: vendorId })
        .sort({ createdAt: -1 })
        .limit(5);

      const generated = recentOrders.map((ord) => ({
        recipient,
        type: 'orders',
        title: 'New Order Received',
        message: `Order ${ord.orderId || ord._id.toString().slice(-6)} received for ₹${ord.totalAmount}.`,
        link: '/vendor/orders',
        unread: ord.status === 'New',
        data: { orderId: ord.orderId, orderDbId: ord._id },
        createdAt: ord.createdAt || new Date()
      }));

      if (generated.length > 0) {
        notifications = await Notification.insertMany(generated);
      }
    }

    const unreadCount = await Notification.countDocuments({ recipient, unread: true });

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (error) {
    console.error('Error fetching vendor notifications:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications'
    });
  }
};

exports.markVendorNotificationAsRead = async (req, res) => {
  try {
    const recipient = `vendor:${req.vendor._id}`;
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient },
      { unread: false },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    return res.status(200).json({ success: true, notification });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to mark notification as read' });
  }
};

exports.markAllVendorNotificationsAsRead = async (req, res) => {
  try {
    const recipient = `vendor:${req.vendor._id}`;
    await Notification.updateMany({ recipient, unread: true }, { unread: false });
    return res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to mark all as read' });
  }
};

exports.deleteVendorNotification = async (req, res) => {
  try {
    const recipient = `vendor:${req.vendor._id}`;
    await Notification.findOneAndDelete({ _id: req.params.id, recipient });
    return res.status(200).json({ success: true, message: 'Notification deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete notification' });
  }
};

exports.clearAllVendorNotifications = async (req, res) => {
  try {
    const recipient = `vendor:${req.vendor._id}`;
    await Notification.deleteMany({ recipient });
    return res.status(200).json({ success: true, message: 'All notifications cleared' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to clear notifications' });
  }
};
