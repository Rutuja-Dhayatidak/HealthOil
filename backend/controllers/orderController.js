const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Vendor = require('../models/Vendor');
const { createNotificationHelper } = require('./notificationController');

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createRazorpayOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    // We assume the frontend passes delivery details and total amount
    const { amount } = req.body; // Amount in rupees

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const options = {
      amount: Math.round(amount * 100), // Razorpay requires amount in paise
      currency: "INR",
      receipt: `rcpt_${userId}_${Date.now()}`
    };

    const order = await razorpayInstance.orders.create(options);
    
    res.status(200).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (error) {
    console.error('Razorpay Create Error:', error);
    res.status(500).json({ success: false, message: 'Error creating Razorpay order' });
  }
};

exports.verifyPaymentAndCreateOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature, 
      cartItems, 
      deliveryAddress,
      totalAmount 
    } = req.body;

    // Verify Signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    console.log('[verifyPaymentAndCreateOrders] Incoming req.body:', JSON.stringify(req.body, null, 2));

    const incomingAddress = req.body.deliveryAddress 
      || req.body.shippingAddress 
      || req.body.selectedAddress
      || req.body.address 
      || req.body.addressInfo
      || req.body.userAddress 
      || req.body.delivery_address 
      || req.body.shipping_address
      || req.body.location
      || req.body.delivery;

    let customerName = req.user?.name || 'Customer';
    let customerPhone = req.user?.phone || 'N/A';
    let addressText = '';
    let lat = req.body.lat || req.body.latitude || undefined;
    let lng = req.body.lng || req.body.longitude || undefined;

    if (typeof incomingAddress === 'string' && incomingAddress.trim()) {
      addressText = incomingAddress.trim();
      const latMatch = addressText.match(/Lat:\s*([0-9.-]+)/i);
      const lngMatch = addressText.match(/Lng:\s*([0-9.-]+)/i);
      if (latMatch) lat = parseFloat(latMatch[1]);
      if (lngMatch) lng = parseFloat(lngMatch[1]);
    } else if (incomingAddress && typeof incomingAddress === 'object') {
      customerName = incomingAddress.name || incomingAddress.fullName || customerName;
      customerPhone = incomingAddress.phone || incomingAddress.mobile || incomingAddress.contact || customerPhone;
      lat = incomingAddress.lat || incomingAddress.latitude || lat;
      lng = incomingAddress.lng || incomingAddress.longitude || lng;

      addressText = incomingAddress.addressText 
        || incomingAddress.address 
        || incomingAddress.formattedAddress 
        || incomingAddress.fullAddress
        || [
            incomingAddress.line1, 
            incomingAddress.line2, 
            incomingAddress.street,
            incomingAddress.landmark, 
            incomingAddress.area, 
            incomingAddress.city, 
            incomingAddress.state, 
            incomingAddress.pincode || incomingAddress.postalCode
           ].filter(Boolean).join(', ');
    }

    if (!addressText && (lat || lng)) {
      addressText = `GPS: ${lat}, ${lng}`;
    }

    const finalDeliveryAddress = {
      name: customerName,
      phone: customerPhone,
      addressText: addressText || 'Address provided via App',
      lat: lat ? Number(lat) : undefined,
      lng: lng ? Number(lng) : undefined
    };

    // Fetch a default vendor ID just in case an item is missing one
    const defaultVendor = await Vendor.findOne({ onboardingStatus: 'APPROVED' }) || await Vendor.findOne();
    const fallbackVendorId = defaultVendor ? defaultVendor._id : null;

    const VendorProduct = require('../models/VendorProduct');

    // Group cart items by vendorId
    const vendorGroups = {};
    for (const item of (cartItems || [])) {
      let vId = null;
      
      // 1. Primary source of truth: Look up product in VendorProduct collection
      const prodId = item.productId || item.id || item._id;
      if (prodId) {
        try {
          const productDoc = await VendorProduct.findById(prodId);
          if (productDoc && productDoc.vendor) {
            vId = productDoc.vendor.toString();
          }
        } catch (e) {
          console.error('Error looking up product vendor:', e);
        }
      }

      // 2. Secondary fallback: vendorId from item
      if (!vId) {
        vId = item.vendorId || item.vendor;
      }

      // 3. Tertiary fallback: default approved vendor
      if (!vId && fallbackVendorId) {
        vId = fallbackVendorId.toString();
      }

      if (!vId) {
        console.warn('Skipping item with no vendor ID:', item.name || item.productName);
        continue;
      }

      if (!vendorGroups[vId]) vendorGroups[vId] = [];
      vendorGroups[vId].push({ ...item, vendorId: vId });
    }

    const createdOrders = [];

    for (const vId in vendorGroups) {
      const items = vendorGroups[vId];
      const vendorTotal = items.reduce((sum, i) => sum + (i.price * i.qty), 0);
      
      const newOrder = new Order({
        orderId: `#HO-${Math.floor(1000 + Math.random() * 9000)}`,
        user: userId,
        vendor: vId,
        items: items.map(i => ({
          productName: i.name || i.productName,
          productId: i.productId || i.id,
          vendorId: vId,
          price: i.price,
          qty: i.qty,
          image: i.image
        })),
        totalAmount: vendorTotal,
        deliveryAddress: finalDeliveryAddress,
        paymentMethod: 'Online',
        paymentStatus: 'Success',
        status: 'New',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature
      });

      await newOrder.save();
      createdOrders.push(newOrder);

      // Create Admin Notification
      createNotificationHelper({
        recipient: 'admin',
        type: 'orders',
        title: 'New Order Received',
        message: `Order #${newOrder.orderId} received for ₹${newOrder.totalAmount}.`,
        link: '/admin/orders',
        data: { orderId: newOrder.orderId, orderDbId: newOrder._id }
      });

      // Emit socket event to the specific vendor
      const io = req.app.get('io');
      if (io) {
        io.to(vId.toString()).emit('new-order', {
          message: `New order ${newOrder.orderId} received!`,
          order: newOrder
        });
      }
    }

    // Clear user's cart
    await Cart.findOneAndUpdate({ user: userId }, { items: [] });

    res.status(200).json({
      success: true,
      message: 'Payment verified and orders created successfully',
      orders: createdOrders
    });

  } catch (error) {
    console.error('Verify Payment Error:', error);
    require('fs').writeFileSync('verify-payment-error.log', error.stack || error.toString());
    res.status(500).json({ success: false, message: 'Error verifying payment', error: error.toString() });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    const orders = await Order.find({ user: userId })
      .populate('vendor', 'business.storeName')
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    console.error('Get User Orders Error:', error);
    res.status(500).json({ success: false, message: 'Error fetching orders' });
  }
};

exports.trackOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const mongoose = require('mongoose');
    
    let query = { user: req.user._id };
    if (mongoose.Types.ObjectId.isValid(id)) {
      query.$or = [{ _id: id }, { orderId: id }];
    } else {
      query.orderId = id;
    }

    const order = await Order.findOne(query).populate('vendor', 'business.storeName phone');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (error) {
    console.error('Track Order Error:', error);
    res.status(500).json({ success: false, message: 'Error tracking order' });
  }
};
