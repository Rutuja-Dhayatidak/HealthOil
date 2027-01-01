const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true },
  key: String,
  platform: { type: String, enum: ['website', 'mobile', 'vendor'] },
  purpose: { type: String, enum: ['REGISTER', 'PASSWORD_RESET', 'VENDOR_CONTACT'] },
  accountId: mongoose.Schema.Types.ObjectId,
  digest: { type: String, select: false },
  nonce: String,
  expiresAt: Date,
  resendAfter: Date,
  attemptsRemaining: { type: Number, default: 5 },
  deliveryState: { type: String, enum: ['PENDING', 'SENT', 'FAILED'] },
  consumedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

otpSchema.index({ key: 1 }, { unique: true, partialFilterExpression: { key: { $type: 'string' } } });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = mongoose.model('Otp', otpSchema);
