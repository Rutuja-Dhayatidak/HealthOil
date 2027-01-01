const Order = require('../models/Order');
const { escapeRegex } = require('../utils/sanitize');

exports.getVendorOrders = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { page, limit = 15, status, search } = req.query;

    const WebsiteUser = require('../models/WebsiteUser');
    const MobileUser = require('../models/MobileUser');

    const query = { vendor: vendorId };

    if (status && status !== 'All') {
      query.status = status;
    }

    if (typeof search === 'string' && search.trim()) {
      const searchRegex = { $regex: escapeRegex(search.trim()), $options: 'i' };
      
      const [webUsers, mobUsers] = await Promise.all([
        WebsiteUser.find({
          $or: [
            { name: searchRegex },
            { phone: searchRegex },
            { email: searchRegex }
          ]
        }).select('_id'),
        MobileUser.find({
          $or: [
            { name: searchRegex },
            { phone: searchRegex },
            { email: searchRegex }
          ]
        }).select('_id')
      ]);

      const userIds = [...webUsers.map(u => u._id), ...mobUsers.map(u => u._id)];

      query.$or = [
        { orderId: searchRegex },
        { 'deliveryAddress.addressText': searchRegex },
        { 'deliveryAddress.name': searchRegex },
        { 'deliveryAddress.phone': searchRegex },
        { 'items.productName': searchRegex },
        { user: { $in: userIds } }
      ];
    }

    if (page !== undefined && page !== null && page !== '') {
      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.max(1, parseInt(limit) || 15);
      const skip = (pageNum - 1) * limitNum;

      const [ordersRaw, totalCount] = await Promise.all([
        Order.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .lean(),
        Order.countDocuments(query)
      ]);

      for (let order of ordersRaw) {
        if (order.user) {
          let userDoc = await WebsiteUser.findById(order.user).select('name phone email').lean();
          if (!userDoc) {
            userDoc = await MobileUser.findById(order.user).select('name phone email').lean();
          }
          order.user = userDoc || null;
        }
      }

      const totalPages = Math.ceil(totalCount / limitNum) || 1;

      return res.status(200).json({
        success: true,
        orders: ordersRaw,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalOrders: totalCount,
          limit: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      });
    }

    const ordersRaw = await Order.find(query)
      .sort({ createdAt: -1 })
      .lean();
      
    for (let order of ordersRaw) {
      if (order.user) {
        let userDoc = await WebsiteUser.findById(order.user).select('name phone email').lean();
        if (!userDoc) {
          userDoc = await MobileUser.findById(order.user).select('name phone email').lean();
        }
        order.user = userDoc || null;
      }
    }
    
    const orders = ordersRaw;
    res.status(200).json({
      success: true,
      orders,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalOrders: orders.length,
        limit: orders.length,
        hasNextPage: false,
        hasPrevPage: false
      }
    });
  } catch (error) {
    console.error('Get Vendor Orders Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    
    // Vendors may only accept or reject ('Cancelled') incoming orders.
    const vendorAllowedStatuses = ['Accepted', 'Cancelled'];
    if (!vendorAllowedStatuses.includes(status)) {
      return res.status(403).json({
        success: false,
        message: 'Vendors can only accept or reject new orders. Further status updates are managed by Admin.'
      });
    }

    const existing = await Order.findOne({ orderId: orderId, vendor: req.user.id });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Order not found or unauthorized' });
    }

    if (!['New', 'Pending'].includes(existing.status)) {
      return res.status(400).json({
        success: false,
        message: `Order is already "${existing.status}". Only Admin can update status after vendor decision.`
      });
    }

    existing.status = status;
    const order = await existing.save();

    try {
      const Notification = require('../models/Notification');
      await Notification.create({
        type: 'orders',
        title: status === 'Accepted' ? `Order ${order.orderId} Accepted by Vendor` : `Order ${order.orderId} Rejected by Vendor`,
        message: status === 'Accepted'
          ? `Vendor accepted order ${order.orderId}. Ready for Admin fulfillment status updates.`
          : `Vendor declined order ${order.orderId}.`,
        link: '/admin/orders',
        unread: true
      });
    } catch (notifErr) {
      console.error('Admin notification error on vendor order decision:', notifErr.message);
    }

    res.status(200).json({ success: true, message: `Order ${status.toLowerCase()}`, order });
  } catch (error) {
    console.error('Update Order Status Error:', error);
    res.status(500).json({ success: false, message: 'Server error updating status' });
  }
};
const Product = require('../models/VendorProduct');

exports.getVendorDashboardStats = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { range = 'this_week' } = req.query;

    const [orders, products] = await Promise.all([
      Order.find({ vendor: vendorId }).sort({ createdAt: -1 }).lean(),
      Product.find({ vendor: vendorId }).lean()
    ]);

    const totalOrders = orders.length;

    let totalSales = 0;
    let pendingOrders = 0;
    let newOrdersCount = 0;
    let returns = 0;

    const now = new Date();
    let startDate = new Date();
    if (range === 'today') {
      startDate.setHours(0, 0, 0, 0);
    } else if (range === 'this_week' || range === 'week') {
      const dayOfWeek = now.getDay();
      const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      startDate.setDate(now.getDate() + diffToMon);
      startDate.setHours(0, 0, 0, 0);
    } else if (range === 'this_month' || range === 'month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      startDate = new Date(0);
    }

    const isPaidOrder = (o) =>
      (['Success', 'PAID'].includes(o.paymentStatus) || o.status === 'Delivered') &&
      !['Returned', 'Refunded', 'Cancelled'].includes(o.status);

    orders.forEach((order) => {
      if (isPaidOrder(order)) {
        totalSales += Number(order.totalAmount) || 0;
      }
      if (order.status === 'New' || order.status === 'Pending') {
        newOrdersCount++;
        pendingOrders++;
      } else if (['Accepted', 'Preparing', 'Packed'].includes(order.status)) {
        pendingOrders++;
      }
      if (['Returned', 'Refunded', 'Cancelled'].includes(order.status)) {
        returns++;
      }
    });

    // Low stock products using real currentStock & lowStockThreshold
    const lowStockItems = [];
    products.forEach((p) => {
      if (Array.isArray(p.variants) && p.variants.length > 0) {
        p.variants.forEach((v) => {
          const stock = Number(v.currentStock ?? 0);
          const threshold = Number(v.lowStockThreshold ?? 10);
          if (stock <= threshold) {
            lowStockItems.push({
              name: p.basicDetails?.name || 'Product',
              size: `${v.size || ''} ${v.unit || ''}`.trim(),
              stock
            });
          }
        });
      }
    });
    const lowStock = lowStockItems.length;

    // Range-based sales overview chart
    const filteredOrders = range === 'all' ? orders : orders.filter((o) => new Date(o.createdAt) >= startDate);
    const rangeSales = filteredOrders.filter(isPaidOrder).reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
    const salesOverview = [];

    if (range === 'today') {
      for (let hour = 0; hour < 24; hour += 4) {
        const hStart = new Date(startDate);
        hStart.setHours(hour, 0, 0, 0);
        const hEnd = new Date(startDate);
        hEnd.setHours(hour + 4, 0, 0, 0);
        const bucket = filteredOrders.filter((o) => {
          const d = new Date(o.createdAt);
          return d >= hStart && d < hEnd;
        });
        salesOverview.push({
          day: `${hour}:00`,
          sales: bucket.filter(isPaidOrder).reduce((s, o) => s + (Number(o.totalAmount) || 0), 0),
          orders: bucket.length
        });
      }
    } else if (range === 'this_month' || range === 'month') {
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      for (let week = 1; week <= Math.ceil(daysInMonth / 7); week++) {
        const wStart = new Date(now.getFullYear(), now.getMonth(), (week - 1) * 7 + 1);
        const wEnd = new Date(now.getFullYear(), now.getMonth(), Math.min(week * 7, daysInMonth) + 1);
        const bucket = filteredOrders.filter((o) => {
          const d = new Date(o.createdAt);
          return d >= wStart && d < wEnd;
        });
        salesOverview.push({
          day: `W${week}`,
          sales: bucket.filter(isPaidOrder).reduce((s, o) => s + (Number(o.totalAmount) || 0), 0),
          orders: bucket.length
        });
      }
    } else {
      const base = range === 'this_week' || range === 'week' ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
      for (let i = 0; i < 7; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        d.setHours(0, 0, 0, 0);
        const nextD = new Date(d);
        nextD.setDate(d.getDate() + 1);
        const bucket = filteredOrders.filter((o) => {
          const od = new Date(o.createdAt);
          return od >= d && od < nextD;
        });
        salesOverview.push({
          day: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          sales: bucket.filter(isPaidOrder).reduce((s, o) => s + (Number(o.totalAmount) || 0), 0),
          orders: bucket.length
        });
      }
    }

    // Real Top Selling Products aggregated from orders
    const salesByProduct = {};
    orders.forEach((o) => {
      if (o.status === 'Cancelled') return;
      (o.items || []).forEach((item) => {
        const key = item.productName || 'Product';
        if (!salesByProduct[key]) {
          salesByProduct[key] = {
            name: key,
            price: Number(item.price) || 0,
            sold: 0,
            image: item.image || ''
          };
        }
        salesByProduct[key].sold += Number(item.qty || 1);
      });
    });

    const productMap = {};
    products.forEach((p) => {
      const name = p.basicDetails?.name;
      if (!name) return;
      const v0 = p.variants?.[0] || {};
      const totalVarStock = (p.variants || []).reduce((sum, v) => sum + Number(v.currentStock ?? 0), 0);
      const img = typeof p.images?.mainImage === 'object' ? p.images?.mainImage?.url : p.images?.mainImage;
      productMap[name] = {
        price: Number(v0.price) || 0,
        stock: totalVarStock,
        image: img || ''
      };
    });

    let topSelling = Object.values(salesByProduct)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 4)
      .map((item) => ({
        ...item,
        stock: productMap[item.name]?.stock ?? 0,
        image: item.image || productMap[item.name]?.image || ''
      }));

    if (topSelling.length === 0) {
      topSelling = products.slice(0, 4).map((p) => {
        const v0 = p.variants?.[0] || {};
        const totalVarStock = (p.variants || []).reduce((sum, v) => sum + Number(v.currentStock ?? 0), 0);
        const img = typeof p.images?.mainImage === 'object' ? p.images?.mainImage?.url : p.images?.mainImage;
        return {
          name: p.basicDetails?.name || 'Product',
          price: Number(v0.price) || 0,
          sold: 0,
          stock: totalVarStock,
          image: img || ''
        };
      });
    }

    // Dynamic Store Alerts
    const alerts = [];
    if (newOrdersCount > 0) {
      alerts.push({ type: 'info', msg: `${newOrdersCount} new order${newOrdersCount > 1 ? 's' : ''} awaiting your Accept/Decline decision.`, time: 'Action needed' });
    }
    if (lowStock > 0) {
      alerts.push({ type: 'warning', msg: `Low stock warning: ${lowStockItems[0].name} (${lowStockItems[0].stock} left)${lowStock > 1 ? ` and ${lowStock - 1} more` : ''}.`, time: 'Inventory' });
    }
    if (returns > 0) {
      alerts.push({ type: 'error', msg: `${returns} cancelled or returned order${returns > 1 ? 's' : ''} recorded.`, time: 'Orders' });
    }
    if (alerts.length === 0) {
      alerts.push({ type: 'success', msg: 'Store is running smoothly with no pending alerts.', time: 'All clear' });
    }

    // Recent orders (last 5)
    const recentOrdersRaw = orders.slice(0, 5);
    const WebsiteUser = require('../models/WebsiteUser');
    const MobileUser = require('../models/MobileUser');
    for (let order of recentOrdersRaw) {
      if (order.user) {
        let userDoc = await WebsiteUser.findById(order.user).select('name phone email').lean();
        if (!userDoc) {
          userDoc = await MobileUser.findById(order.user).select('name phone email').lean();
        }
        order.user = userDoc || null;
      }
    }

    res.json({
      success: true,
      data: {
        totalSales,
        rangeSales,
        totalOrders,
        pendingOrders,
        lowStock,
        returns,
        salesOverview,
        topSelling,
        alerts,
        recentOrders: recentOrdersRaw
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
