const crypto = require('crypto');
const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Vendor = require('../models/Vendor');
const VendorProduct = require('../models/VendorProduct');
const WebsiteUser = require('../models/WebsiteUser');
const InventoryLedger = require('../models/InventoryLedger');
const PaymentReconciliation = require('../models/PaymentReconciliation');
const { createNotificationHelper } = require('./notificationController');
const logger = require('../utils/logger');

const DELIVERY_CHARGE = 40;
const PLATFORM_FEE = 19;
const COUPON_DISCOUNTS = {
  GOLDEN10: 317,
  HELTHOIL: 317
};

const ACTIVE_PRODUCT_STATUSES = ['ACTIVE', 'APPROVED'];

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

function generateOrderId() {
  return `#HO-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

function isTransactionUnsupportedError(err) {
  const msg = (err?.message || '').toLowerCase();
  return (
    err?.code === 20 ||
    msg.includes('replica set') ||
    msg.includes('transaction numbers are only allowed') ||
    msg.includes('transactions are not supported')
  );
}

function resolveDeliveryAddress(req) {
  const incomingAddress =
    req.body.deliveryAddress ||
    req.body.shippingAddress ||
    req.body.selectedAddress ||
    req.body.address ||
    req.body.addressInfo ||
    req.body.userAddress ||
    req.body.delivery_address ||
    req.body.shipping_address ||
    req.body.location ||
    req.body.delivery;

  const user = req.user;
  const savedAddresses = Array.isArray(user?.savedAddresses) ? user.savedAddresses : [];

  // If an addressId is provided, verify it belongs to the authenticated user
  const requestedAddressId =
    req.body.addressId ||
    (incomingAddress && typeof incomingAddress === 'object' ? incomingAddress.id || incomingAddress.addressId : null);

  if (requestedAddressId && savedAddresses.length > 0) {
    const owned = savedAddresses.find((a) => a.id === requestedAddressId);
    if (owned) {
      return {
        name: (owned.name || user?.name || '').trim() || 'Customer',
        phone: (owned.phone || user?.phone || '').trim(),
        addressText: owned.addressText || [owned.line1, owned.line2].filter(Boolean).join(', '),
        lat: typeof owned.lat === 'number' && Number.isFinite(owned.lat) ? owned.lat : undefined,
        lng: typeof owned.lng === 'number' && Number.isFinite(owned.lng) ? owned.lng : undefined
      };
    }
  }

  let customerName = (user?.name || '').trim() || 'Customer';
  let customerPhone = (user?.phone || '').trim();
  let addressText = '';
  let lat = req.body.lat ?? req.body.latitude;
  let lng = req.body.lng ?? req.body.longitude;

  if (typeof incomingAddress === 'string' && incomingAddress.trim()) {
    addressText = incomingAddress.trim();
    const latMatch = addressText.match(/Lat:\s*([0-9.-]+)/i);
    const lngMatch = addressText.match(/Lng:\s*([0-9.-]+)/i);
    if (latMatch) lat = parseFloat(latMatch[1]);
    if (lngMatch) lng = parseFloat(lngMatch[1]);
  } else if (incomingAddress && typeof incomingAddress === 'object') {
    customerName = (incomingAddress.name || incomingAddress.fullName || customerName).trim();
    customerPhone = (incomingAddress.phone || incomingAddress.mobile || incomingAddress.contact || customerPhone).trim();
    lat = incomingAddress.lat ?? incomingAddress.latitude ?? lat;
    lng = incomingAddress.lng ?? incomingAddress.longitude ?? lng;

    addressText =
      incomingAddress.addressText ||
      incomingAddress.address ||
      incomingAddress.formattedAddress ||
      incomingAddress.fullAddress ||
      [
        incomingAddress.line1,
        incomingAddress.line2,
        incomingAddress.street,
        incomingAddress.landmark,
        incomingAddress.area,
        incomingAddress.city,
        incomingAddress.state,
        incomingAddress.pincode || incomingAddress.postalCode
      ]
        .filter(Boolean)
        .join(', ');
  }

  const parsedLat = lat !== undefined && lat !== null && lat !== '' ? Number(lat) : undefined;
  const parsedLng = lng !== undefined && lng !== null && lng !== '' ? Number(lng) : undefined;

  if (!addressText && Number.isFinite(parsedLat) && Number.isFinite(parsedLng)) {
    addressText = `GPS: ${parsedLat}, ${parsedLng}`;
  }

  return {
    name: customerName,
    phone: customerPhone || 'N/A',
    addressText: (addressText || '').trim(),
    lat: Number.isFinite(parsedLat) ? parsedLat : undefined,
    lng: Number.isFinite(parsedLng) ? parsedLng : undefined
  };
}

async function resolveServerPricing(rawItems = [], couponCode = '', options = {}) {
  const { user = null, useCoins = false, useWallet = false } = options;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw Object.assign(new Error('Cart items are required'), { statusCode: 400, code: 'EMPTY_CART' });
  }

  const verifiedItems = [];

  for (const item of rawItems) {
    const prodId = item.productId || item.id || item._id;
    if (!prodId || !mongoose.Types.ObjectId.isValid(String(prodId))) {
      throw Object.assign(new Error(`Invalid product ID: ${prodId}`), { statusCode: 400, code: 'INVALID_PRODUCT_ID' });
    }

    const productDoc = await VendorProduct.findById(prodId).lean();
    if (!productDoc) {
      throw Object.assign(new Error(`Product not found: ${item.name || prodId}`), { statusCode: 404, code: 'PRODUCT_NOT_FOUND' });
    }

    if (!ACTIVE_PRODUCT_STATUSES.includes(productDoc.status)) {
      throw Object.assign(
        new Error(`Product "${productDoc.basicDetails?.name || prodId}" is currently unavailable`),
        { statusCode: 400, code: 'PRODUCT_INACTIVE' }
      );
    }

    if (!productDoc.vendor || !mongoose.Types.ObjectId.isValid(String(productDoc.vendor))) {
      throw Object.assign(
        new Error(`Product "${productDoc.basicDetails?.name || prodId}" has no valid vendor`),
        { statusCode: 400, code: 'INVALID_VENDOR' }
      );
    }

    const variants = Array.isArray(productDoc.variants) ? productDoc.variants : [];
    const reqVariant = (item.variant || '').trim().toLowerCase();
    const matchedVariant =
      variants.find((v) => `${v.size || ''} ${v.unit || ''}`.trim().toLowerCase() === reqVariant) ||
      variants[0];

    if (!matchedVariant || !matchedVariant._id) {
      throw Object.assign(
        new Error(`Selected variant is unavailable for "${productDoc.basicDetails?.name || prodId}"`),
        { statusCode: 400, code: 'VARIANT_NOT_FOUND' }
      );
    }

    if (typeof matchedVariant.price !== 'number' || matchedVariant.price <= 0) {
      throw Object.assign(
        new Error(`Invalid pricing for "${productDoc.basicDetails?.name || prodId}"`),
        { statusCode: 400, code: 'INVALID_PRICE' }
      );
    }

    const qty = parseInt(item.qty, 10);
    if (!Number.isInteger(qty) || qty < 1) {
      throw Object.assign(new Error('Quantity must be at least 1'), { statusCode: 400, code: 'INVALID_QUANTITY' });
    }

    const availableStock = Number(matchedVariant.currentStock || 0);
    if (availableStock < qty) {
      throw Object.assign(
        new Error(
          availableStock === 0
            ? `"${productDoc.basicDetails?.name}" is out of stock`
            : `Only ${availableStock} unit(s) available for "${productDoc.basicDetails?.name}"`
        ),
        { statusCode: 409, code: 'INSUFFICIENT_STOCK' }
      );
    }

    const mainImg =
      typeof productDoc.images?.mainImage === 'object'
        ? productDoc.images?.mainImage?.url
        : productDoc.images?.mainImage;

    verifiedItems.push({
      productId: productDoc._id.toString(),
      productName: productDoc.basicDetails?.name || item.name || item.productName,
      vendorId: productDoc.vendor.toString(),
      variantId: matchedVariant._id.toString(),
      price: matchedVariant.price,
      qty,
      variant: `${matchedVariant.size || ''} ${matchedVariant.unit || ''}`.trim() || item.variant,
      image: mainImg || item.image || ''
    });
  }

  const subtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const normalizedCode = (couponCode || '').trim().toUpperCase();
  const rawCouponDiscount = COUPON_DISCOUNTS[normalizedCode] || 0;
  const couponDiscount = Math.min(rawCouponDiscount, Math.max(0, subtotal - 1));
  const payableAfterCoupon = subtotal - couponDiscount + DELIVERY_CHARGE + PLATFORM_FEE;

  const availableCoins = Math.max(0, Math.floor(Number(user?.coins || 0)));
  const availableWallet = Math.max(0, Number(user?.walletBalance || 0));

  const coinsUsed = useCoins ? Math.min(availableCoins, Math.max(0, payableAfterCoupon - 1)) : 0;
  const walletUsed = useWallet ? Math.min(availableWallet, Math.max(0, payableAfterCoupon - coinsUsed - 1)) : 0;
  const totalPayable = payableAfterCoupon - coinsUsed - walletUsed;
  const coinsEarned = Math.floor(subtotal * 0.05);

  return {
    verifiedItems,
    subtotal,
    couponCode: rawCouponDiscount > 0 ? normalizedCode : '',
    couponDiscount,
    walletUsed,
    coinsUsed,
    coinsEarned,
    deliveryCharge: DELIVERY_CHARGE,
    platformFee: PLATFORM_FEE,
    totalPayable
  };
}

async function persistOrdersAndDeductStock({
  userId,
  pricing,
  finalDeliveryAddress,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  checkoutMode,
  session = null
}) {
  const deductedOps = [];
  const createdOrders = [];
  let walletCoinsAdjusted = false;

  try {
    // Group verified items by vendorId (from DB)
    const vendorGroups = {};
    for (const item of pricing.verifiedItems) {
      if (!vendorGroups[item.vendorId]) vendorGroups[item.vendorId] = [];
      vendorGroups[item.vendorId].push(item);
    }

    const vendorIds = Object.keys(vendorGroups);

    // Atomically deduct stock for every item first
    for (const vId of vendorIds) {
      const items = vendorGroups[vId];
      for (const item of items) {
        const updatedProduct = await VendorProduct.findOneAndUpdate(
          {
            _id: item.productId,
            status: { $in: ACTIVE_PRODUCT_STATUSES },
            variants: {
              $elemMatch: {
                _id: item.variantId,
                currentStock: { $gte: item.qty }
              }
            }
          },
          {
            $inc: { 'variants.$.currentStock': -item.qty }
          },
          {
            new: true,
            ...(session ? { session } : {})
          }
        );

        if (!updatedProduct) {
          throw Object.assign(
            new Error(`Insufficient stock for "${item.productName}" during checkout`),
            { statusCode: 409, code: 'INSUFFICIENT_STOCK' }
          );
        }

        const updatedVariant = updatedProduct.variants.find(
          (v) => v._id.toString() === item.variantId
        );
        const afterStock = Number(updatedVariant?.currentStock ?? 0);
        const beforeStock = afterStock + item.qty;

        deductedOps.push({
          productId: item.productId,
          variantId: item.variantId,
          vendorId: item.vendorId,
          qty: item.qty,
          beforeStock,
          afterStock
        });
      }
    }

    // Create one Order per vendor with retry on rare orderId collision
    for (let idx = 0; idx < vendorIds.length; idx++) {
      const vId = vendorIds[idx];
      const items = vendorGroups[vId];
      const itemsSubtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

      // Allocate shipping/platform/discount/wallet/coins on the primary vendor order
      const isPrimary = idx === 0;
      const orderDiscount = isPrimary ? pricing.couponDiscount : 0;
      const orderWalletUsed = isPrimary ? (pricing.walletUsed || 0) : 0;
      const orderCoinsUsed = isPrimary ? (pricing.coinsUsed || 0) : 0;
      const orderCoinsEarned = isPrimary ? (pricing.coinsEarned || 0) : 0;
      const orderDelivery = isPrimary ? pricing.deliveryCharge : 0;
      const orderPlatformFee = isPrimary ? pricing.platformFee : 0;
      const orderTotal = Math.max(
        1,
        itemsSubtotal - orderDiscount - orderWalletUsed - orderCoinsUsed + orderDelivery + orderPlatformFee
      );

      let savedOrder = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        const orderId = generateOrderId();
        try {
          const newOrder = new Order({
            orderId,
            user: userId,
            vendor: vId,
            items: items.map((i) => ({
              productName: i.productName,
              productId: i.productId,
              vendorId: vId,
              price: i.price,
              qty: i.qty,
              variant: i.variant,
              image: i.image
            })),
            totalAmount: orderTotal,
            couponCode: isPrimary ? pricing.couponCode : '',
            discountAmount: orderDiscount,
            walletUsed: orderWalletUsed,
            coinsUsed: orderCoinsUsed,
            coinsEarned: orderCoinsEarned,
            deliveryCharge: orderDelivery,
            platformFee: orderPlatformFee,
            deliveryAddress: finalDeliveryAddress,
            paymentMethod: 'Online',
            paymentStatus: 'Success',
            status: 'New',
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature
          });

          savedOrder = await newOrder.save(session ? { session } : {});
          break;
        } catch (saveErr) {
          if (saveErr?.code === 11000 && attempt < 4) {
            logger.warn({ orderId, attempt }, 'Order ID collision detected, retrying');
            continue;
          }
          throw saveErr;
        }
      }

      createdOrders.push(savedOrder);

      // Record InventoryLedger entries for every item in this order
      for (const item of items) {
        const op = deductedOps.find(
          (d) => d.productId === item.productId && d.variantId === item.variantId
        );
        await InventoryLedger.create(
          [
            {
              vendorId: vId,
              productId: item.productId,
              variantId: item.variantId,
              orderId: savedOrder.orderId,
              type: 'ORDER_RESERVE',
              delta: -item.qty,
              before: op ? op.beforeStock : 0,
              after: op ? op.afterStock : 0,
              reason: `Order ${savedOrder.orderId}`,
              actor: `Customer:${userId}`
            }
          ],
          session ? { session } : {}
        );
      }
    }

    // Atomically apply Wallet & HealthCoins deduction/earning if applicable
    if (pricing.walletUsed > 0 || pricing.coinsUsed > 0 || pricing.coinsEarned > 0) {
      const txEntries = [];
      const primaryOrderId = createdOrders[0]?.orderId || '';
      if (pricing.walletUsed > 0 || pricing.coinsUsed > 0) {
        txEntries.push({
          type: 'DEBIT',
          amount: pricing.walletUsed,
          coinsDelta: -pricing.coinsUsed,
          description: `Redeemed on order ${primaryOrderId}`,
          orderId: primaryOrderId,
          createdAt: new Date()
        });
      }
      if (pricing.coinsEarned > 0) {
        txEntries.push({
          type: 'CREDIT',
          amount: 0,
          coinsDelta: pricing.coinsEarned,
          description: `5% HealthCoins earned on ${primaryOrderId}`,
          orderId: primaryOrderId,
          createdAt: new Date()
        });
      }

      const updatedUser = await WebsiteUser.findOneAndUpdate(
        {
          _id: userId,
          walletBalance: { $gte: pricing.walletUsed },
          coins: { $gte: pricing.coinsUsed }
        },
        {
          $inc: {
            walletBalance: -pricing.walletUsed,
            coins: pricing.coinsEarned - pricing.coinsUsed
          },
          $push: { walletTransactions: { $each: txEntries } }
        },
        { new: true, ...(session ? { session } : {}) }
      );

      if (!updatedUser && (pricing.walletUsed > 0 || pricing.coinsUsed > 0)) {
        throw Object.assign(
          new Error('Insufficient wallet or HealthCoins balance during checkout'),
          { statusCode: 409, code: 'INSUFFICIENT_WALLET_OR_COINS' }
        );
      }
      walletCoinsAdjusted = true;
    }

    // Clear persistent cart ONLY for normal cart checkout, never for Buy Now
    if (checkoutMode !== 'buyNow') {
      await Cart.findOneAndUpdate(
        { user: userId },
        { items: [] },
        session ? { session } : {}
      );
    }

    return createdOrders;
  } catch (err) {
    // Manual compensation rollback if not running inside a MongoDB transaction
    if (!session && walletCoinsAdjusted) {
      try {
        await WebsiteUser.findByIdAndUpdate(userId, {
          $inc: {
            walletBalance: pricing.walletUsed,
            coins: pricing.coinsUsed - pricing.coinsEarned
          }
        });
      } catch (wErr) {
        logger.error({ err: wErr.message, userId }, 'Manual wallet/coins compensation failed');
      }
    }
    if (!session && deductedOps.length > 0) {
      for (const op of deductedOps) {
        try {
          await VendorProduct.findOneAndUpdate(
            { _id: op.productId, 'variants._id': op.variantId },
            { $inc: { 'variants.$.currentStock': op.qty } }
          );
        } catch (rollbackErr) {
          logger.error(
            { err: rollbackErr.message, productId: op.productId, variantId: op.variantId },
            'Manual stock compensation failed'
          );
        }
      }
    }
    throw err;
  }
}

async function recordAndAttemptRefund({
  userId,
  razorpay_order_id,
  razorpay_payment_id,
  amountPaise,
  reason,
  cartSnapshot
}) {
  let status = 'PENDING_RECONCILIATION';
  let refundId = null;

  try {
    const refund = await razorpayInstance.payments.refund(razorpay_payment_id, {
      amount: amountPaise,
      notes: { reason: reason.slice(0, 200) }
    });
    refundId = refund?.id || null;
    status = 'REFUNDED';
    logger.info({ razorpay_payment_id, refundId }, 'Automatic Razorpay refund initiated');
  } catch (refundErr) {
    status = 'REFUND_FAILED';
    logger.error(
      { razorpay_payment_id, err: refundErr?.error?.description || refundErr?.message },
      'Automatic Razorpay refund failed'
    );
  }

  try {
    await PaymentReconciliation.findOneAndUpdate(
      { razorpayPaymentId: razorpay_payment_id },
      {
        userId,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        amountPaise,
        status,
        refundId,
        reason,
        cartSnapshot
      },
      { upsert: true, new: true }
    );
  } catch (recErr) {
    logger.error({ razorpay_payment_id, err: recErr.message }, 'Failed to save PaymentReconciliation record');
  }

  return { status, refundId };
}

exports.createRazorpayOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { items, cartItems, couponCode, deliveryAddress, useCoins, useWallet } = req.body;
    const incomingItems = Array.isArray(items) && items.length > 0 ? items : cartItems;

    // Validate delivery address if provided
    if (deliveryAddress) {
      const addr = resolveDeliveryAddress(req);
      if (!addr.addressText) {
        return res.status(400).json({ success: false, message: 'Please provide a valid delivery address' });
      }
    }

    const pricing = await resolveServerPricing(incomingItems, couponCode, {
      user: req.user,
      useCoins: Boolean(useCoins),
      useWallet: Boolean(useWallet)
    });

    const options = {
      amount: Math.round(pricing.totalPayable * 100), // Razorpay requires amount in paise
      currency: 'INR',
      receipt: `rcpt_${String(userId).slice(-8)}_${Date.now()}`,
      notes: {
        userId: String(userId),
        couponCode: pricing.couponCode || ''
      }
    };

    const order = await razorpayInstance.orders.create(options);

    res.status(200).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      keyId: process.env.RAZORPAY_KEY_ID,
      currency: order.currency,
      pricing: {
        subtotal: pricing.subtotal,
        couponDiscount: pricing.couponDiscount,
        walletUsed: pricing.walletUsed,
        coinsUsed: pricing.coinsUsed,
        coinsEarned: pricing.coinsEarned,
        deliveryCharge: pricing.deliveryCharge,
        platformFee: pricing.platformFee,
        totalPayable: pricing.totalPayable
      }
    });
  } catch (error) {
    logger.error(
      { userId: req.user?._id, code: error?.code, err: error?.error?.description || error?.message },
      'Razorpay order creation failed'
    );
    const status = error?.statusCode || 500;
    const message =
      status < 500
        ? error.message
        : 'Unable to initialize payment at the moment. Please try again.';
    res.status(status).json({ success: false, message });
  }
};

exports.verifyPaymentAndCreateOrders = async (req, res) => {
  const userId = req.user._id;
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    cartItems,
    couponCode,
    checkoutMode,
    useCoins,
    useWallet
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ success: false, message: 'Missing Razorpay payment credentials' });
  }

  try {
    // 1. Idempotency check: prevent duplicate orders for the same payment
    const existingOrders = await Order.find({
      razorpayPaymentId: razorpay_payment_id,
      user: userId
    });
    if (existingOrders.length > 0) {
      return res.status(200).json({
        success: true,
        idempotent: true,
        message: 'Order already verified and created',
        orders: existingOrders
      });
    }

    // 2. Verify HMAC-SHA256 Signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      logger.warn({ userId, razorpay_order_id, razorpay_payment_id }, 'Invalid Razorpay signature');
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    // 3. Validate delivery address
    const finalDeliveryAddress = resolveDeliveryAddress(req);
    if (!finalDeliveryAddress.addressText) {
      return res.status(400).json({ success: false, message: 'Valid delivery address is required' });
    }

    // 4. Fetch & verify order and payment directly from Razorpay (non-fatal if Razorpay fetch times out after valid HMAC)
    let rpOrder = null;
    let rpPayment = null;
    try {
      [rpOrder, rpPayment] = await Promise.all([
        razorpayInstance.orders.fetch(razorpay_order_id),
        razorpayInstance.payments.fetch(razorpay_payment_id)
      ]);
    } catch (rpFetchErr) {
      logger.warn(
        { userId, razorpay_order_id, razorpay_payment_id, err: rpFetchErr?.error?.description || rpFetchErr?.message },
        'Razorpay fetch failed after valid HMAC signature; proceeding with verified signature'
      );
    }

    if (rpOrder && rpOrder.notes?.userId && String(rpOrder.notes.userId) !== String(userId)) {
      logger.warn({ userId, orderUserId: rpOrder.notes.userId, razorpay_order_id }, 'Order ownership mismatch');
      return res.status(403).json({ success: false, message: 'Payment does not belong to authenticated user' });
    }

    if (rpPayment && rpPayment.order_id !== razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Payment does not match Razorpay order' });
    }

    if (rpPayment && !['captured', 'authorized'].includes(rpPayment.status)) {
      return res.status(400).json({ success: false, message: 'Payment has not been completed' });
    }

    // 5. Recompute authoritative prices & stock from VendorProduct
    let pricing;
    try {
      pricing = await resolveServerPricing(cartItems, couponCode, {
        user: req.user,
        useCoins: Boolean(useCoins),
        useWallet: Boolean(useWallet)
      });
    } catch (pricingErr) {
      // Payment succeeded on Razorpay, but stock/product validation failed -> reconcile & refund
      const rec = await recordAndAttemptRefund({
        userId,
        razorpay_order_id,
        razorpay_payment_id,
        amountPaise: rpPayment?.amount || 0,
        reason: pricingErr.message,
        cartSnapshot: cartItems
      });

      return res.status(pricingErr.statusCode || 409).json({
        success: false,
        reconciliationStatus: rec.status,
        message:
          rec.status === 'REFUNDED'
            ? `${pricingErr.message}. Your payment has been automatically refunded.`
            : `${pricingErr.message}. Your payment has been flagged for immediate refund.`
      });
    }

    const expectedPaise = Math.round(pricing.totalPayable * 100);
    if ((rpOrder && rpOrder.amount !== expectedPaise) || (rpPayment && rpPayment.amount !== expectedPaise)) {
      logger.warn(
        { userId, razorpay_payment_id, rpAmount: rpPayment?.amount, expectedPaise },
        'Paid amount mismatch with server calculation'
      );
      return res.status(400).json({
        success: false,
        message: 'Paid amount does not match server-calculated order total'
      });
    }

    // 6. Execute atomic stock deduction + Order + InventoryLedger persistence
    let createdOrders = [];
    const session = await mongoose.startSession();
    try {
      try {
        await session.withTransaction(async () => {
          createdOrders = await persistOrdersAndDeductStock({
            userId,
            pricing,
            finalDeliveryAddress,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            checkoutMode,
            session
          });
        });
      } catch (txErr) {
        if (isTransactionUnsupportedError(txErr)) {
          logger.info('MongoDB transactions not supported on this deployment; using atomic fallback');
          createdOrders = await persistOrdersAndDeductStock({
            userId,
            pricing,
            finalDeliveryAddress,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            checkoutMode,
            session: null
          });
        } else {
          throw txErr;
        }
      }
    } catch (persistErr) {
      // Payment succeeded, but order persistence / atomic stock deduction failed -> reconcile & refund
      logger.error(
        { userId, razorpay_payment_id, code: persistErr?.code, err: persistErr.message },
        'Order persistence failed after payment'
      );
      const rec = await recordAndAttemptRefund({
        userId,
        razorpay_order_id,
        razorpay_payment_id,
        amountPaise: rpPayment.amount,
        reason: persistErr.message,
        cartSnapshot: cartItems
      });

      return res.status(persistErr.statusCode || 500).json({
        success: false,
        reconciliationStatus: rec.status,
        message:
          rec.status === 'REFUNDED'
            ? `${persistErr.message}. Your payment has been automatically refunded.`
            : 'Order could not be completed and your payment has been queued for refund.'
      });
    } finally {
      await session.endSession();
    }

    // 7. Post-commit notifications and real-time vendor Socket.io alerts
    const io = req.app.get('io');
    for (const savedOrder of createdOrders) {
      createNotificationHelper({
        recipient: 'admin',
        type: 'orders',
        title: 'New Order Received',
        message: `Order ${savedOrder.orderId} received for ₹${savedOrder.totalAmount}.`,
        link: '/admin/orders',
        data: { orderId: savedOrder.orderId, orderDbId: savedOrder._id }
      });

      createNotificationHelper({
        recipient: `vendor:${savedOrder.vendor.toString()}`,
        type: 'orders',
        title: 'New Order Received',
        message: `Order ${savedOrder.orderId} received for ₹${savedOrder.totalAmount}.`,
        link: '/vendor/orders',
        data: { orderId: savedOrder.orderId, orderDbId: savedOrder._id }
      });

      if (io) {
        io.to(savedOrder.vendor.toString()).emit('new-order', {
          message: `New order ${savedOrder.orderId} received!`,
          order: savedOrder
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified and orders created successfully',
      orders: createdOrders
    });
  } catch (error) {
    logger.error({ userId, razorpay_payment_id, err: error.message }, 'Verify payment unexpected error');
    res.status(500).json({
      success: false,
      message: 'Unable to verify payment right now. Please contact support if amount was debited.'
    });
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
    logger.error({ userId: req.user?._id, err: error.message }, 'Get user orders error');
    res.status(500).json({ success: false, message: 'Error fetching orders' });
  }
};

exports.trackOrder = async (req, res) => {
  try {
    const { id } = req.params;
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
    logger.error({ userId: req.user?._id, orderId: req.params.id, err: error.message }, 'Track order error');
    res.status(500).json({ success: false, message: 'Error tracking order' });
  }
};

exports.requestOrderReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, details = '' } = req.body || {};

    const cleanReason = typeof reason === 'string' ? reason.replace(/[<>]/g, '').trim() : '';
    const cleanDetails = typeof details === 'string' ? details.replace(/[<>]/g, '').trim() : '';

    if (cleanReason.length < 3 || cleanReason.length > 150) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a return reason (3 to 150 characters).'
      });
    }
    if (cleanDetails.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Additional details cannot exceed 500 characters.'
      });
    }

    const query = { user: req.user._id };
    if (mongoose.Types.ObjectId.isValid(id)) {
      query.$or = [{ _id: id }, { orderId: id }];
    } else {
      query.orderId = id;
    }

    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.status !== 'Delivered') {
      return res.status(400).json({
        success: false,
        message: 'Returns can only be requested for delivered orders.'
      });
    }

    if (order.returnRequest?.status && order.returnRequest.status !== 'NONE') {
      return res.status(400).json({
        success: false,
        message: `Return is already ${order.returnRequest.status.toLowerCase()} for this order.`
      });
    }

    const deliveredTimestamp = order.deliveredAt || order.updatedAt || order.createdAt;
    const daysSinceDelivery = (Date.now() - new Date(deliveredTimestamp).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceDelivery > 7) {
      return res.status(400).json({
        success: false,
        message: 'Return window expired. Products can only be returned within 7 days of delivery.'
      });
    }

    order.status = 'Return Requested';
    order.returnRequest = {
      status: 'REQUESTED',
      reason: cleanReason,
      details: cleanDetails,
      requestedAt: new Date(),
      refundAmount: Number(order.totalAmount) || 0,
      refundMethod: 'WALLET'
    };

    await order.save();

    try {
      const { createNotificationHelper } = require('./notificationController');
      await createNotificationHelper({
        recipient: 'admin',
        type: 'order',
        title: 'New Return Request',
        message: `Return requested for Order ${order.orderId} (${cleanReason}).`,
        link: '/admin/returns',
        data: { orderId: order._id, orderCode: order.orderId }
      });
    } catch (notifErr) {
      logger.warn({ err: notifErr.message }, 'Failed to notify admin of return request');
    }

    res.json({
      success: true,
      message: 'Return request submitted! Our team will review it shortly.',
      order
    });
  } catch (error) {
    logger.error({ userId: req.user?._id, orderId: req.params.id, err: error.message }, 'Request order return error');
    res.status(500).json({ success: false, message: 'Failed to submit return request' });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason = 'Cancelled by customer' } = req.body || {};
    const cleanReason = typeof reason === 'string' && reason.trim()
      ? reason.replace(/[<>]/g, '').trim().slice(0, 200)
      : 'Cancelled by customer';

    const query = { user: req.user._id };
    if (mongoose.Types.ObjectId.isValid(id)) {
      query.$or = [{ _id: id }, { orderId: id }];
    } else {
      query.orderId = id;
    }

    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const cancellableStatuses = ['New', 'Pending', 'Accepted', 'Preparing', 'Packed'];
    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Orders cannot be cancelled once shipped or completed.'
      });
    }

    // Restore product inventory stock
    const InventoryLedger = require('../models/InventoryLedger');
    for (const item of order.items || []) {
      if (!item.productId || !mongoose.Types.ObjectId.isValid(String(item.productId))) continue;
      const product = await VendorProduct.findById(item.productId);
      if (!product || !Array.isArray(product.variants) || product.variants.length === 0) continue;

      const variant = product.variants.find(
        (v) => item.variant && `${v.size} ${v.unit}`.toLowerCase() === String(item.variant).toLowerCase()
      ) || product.variants[0];

      if (variant) {
        const beforeStock = Number(variant.currentStock) || 0;
        const qtyToRestore = Number(item.qty) || 1;
        variant.currentStock = beforeStock + qtyToRestore;
        await product.save();

        try {
          await InventoryLedger.create({
            vendorId: product.vendor,
            productId: product._id,
            variantId: variant._id,
            orderId: order.orderId,
            type: 'ORDER_CANCELLED',
            delta: qtyToRestore,
            before: beforeStock,
            after: variant.currentStock,
            reason: `Customer cancelled order ${order.orderId}: ${cleanReason}`,
            actor: 'Customer'
          });
        } catch (ledgerErr) {
          logger.warn({ err: ledgerErr.message }, 'Cancel order ledger log failed');
        }
      }
    }

    // Refund paid amount to HealthOil Wallet if already paid online or via wallet
    let refundedAmount = 0;
    if (order.paymentStatus === 'Success' && Number(order.totalAmount) > 0) {
      refundedAmount = Number(order.totalAmount);
    } else if (Number(order.walletUsed) > 0) {
      refundedAmount = Number(order.walletUsed);
    }

    if (refundedAmount > 0) {
      const userDoc = await WebsiteUser.findById(req.user._id);
      if (userDoc) {
        userDoc.walletBalance = (Number(userDoc.walletBalance) || 0) + refundedAmount;
        if (!Array.isArray(userDoc.walletTransactions)) userDoc.walletTransactions = [];
        userDoc.walletTransactions.unshift({
          type: 'CREDIT',
          amount: refundedAmount,
          coinsDelta: 0,
          description: `Refund for cancelled order ${order.orderId}`,
          orderId: order.orderId,
          createdAt: new Date()
        });
        await userDoc.save();
      }
    }

    order.status = 'Cancelled';
    await order.save();

    res.json({
      success: true,
      message: refundedAmount > 0
        ? `Order cancelled. ₹${refundedAmount} refunded to your HealthOil Wallet.`
        : 'Order cancelled successfully.',
      refundedAmount,
      order
    });
  } catch (error) {
    logger.error({ userId: req.user?._id, orderId: req.params.id, err: error.message }, 'Cancel order error');
    res.status(500).json({ success: false, message: 'Failed to cancel order' });
  }
};
