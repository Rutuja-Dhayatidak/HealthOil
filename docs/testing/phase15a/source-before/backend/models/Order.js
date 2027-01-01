const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  productId: { type: String, required: true },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  price: { type: Number, required: true },
  variant: String,
  qty: { type: Number, required: true },
  image: { type: String }
});

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true }, // Custom readable ID like #HO-9840
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'WebsiteUser', required: true },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true }, // Each order is specific to ONE vendor.
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  deliveryAddress: {
    name: String,
    phone: String,
    addressText: String,
    lat: Number,
    lng: Number
  },
  paymentMethod: { type: String, enum: ['Online', 'COD'], default: 'Online' },
  paymentStatus: { type: String, enum: ['Pending', 'Success', 'Failed'], default: 'Pending' },
  status: { type: String, enum: ['New', 'Pending', 'Accepted', 'Preparing', 'Packed', 'Ready for Pickup', 'Picked Up', 'Shipped', 'Out for Delivery', 'In Transit', 'Delivered', 'Cancelled', 'Return Requested', 'Returned'], default: 'New' },
  deliveredAt: { type: Date },
  returnRequest: {
    status: { type: String, enum: ['NONE', 'REQUESTED', 'APPROVED', 'REJECTED', 'COMPLETED'], default: 'NONE' },
    reason: { type: String, default: '' },
    details: { type: String, default: '' },
    requestedAt: { type: Date },
    resolvedAt: { type: Date },
    resolvedBy: { type: String, default: '' },
    adminNote: { type: String, default: '' },
    refundAmount: { type: Number, default: 0 },
    refundMethod: { type: String, default: 'WALLET' },
    refundedAt: { type: Date }
  },
  couponCode: { type: String, default: '' },
  discountAmount: { type: Number, default: 0 },
  walletUsed: { type: Number, default: 0 },
  coinsUsed: { type: Number, default: 0 },
  coinsEarned: { type: Number, default: 0 },
  deliveryCharge: { type: Number, default: 0 },
  platformFee: { type: Number, default: 0 },
  razorpayOrderId: { type: String, index: true },
  razorpayPaymentId: { type: String, index: true },
  razorpaySignature: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
