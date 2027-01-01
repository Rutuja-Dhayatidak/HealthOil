const mongoose = require('mongoose');

const paymentReconciliationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'WebsiteUser', required: true },
  razorpayOrderId: { type: String, required: true, index: true },
  razorpayPaymentId: { type: String, required: true, unique: true },
  amountPaise: { type: Number, required: true },
  status: {
    type: String,
    enum: ['PENDING_RECONCILIATION', 'REFUNDED', 'REFUND_FAILED', 'RESOLVED'],
    default: 'PENDING_RECONCILIATION'
  },
  refundId: { type: String },
  reason: { type: String, required: true },
  cartSnapshot: { type: Array, default: [] }
}, { timestamps: true });

module.exports = mongoose.model('PaymentReconciliation', paymentReconciliationSchema);
