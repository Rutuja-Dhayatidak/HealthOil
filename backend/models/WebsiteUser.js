const mongoose = require('mongoose');

const savedAddressSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: { type: String, default: 'Home' },
  name: { type: String, default: '' },
  phone: { type: String, default: '' },
  alternatePhone: { type: String, default: '' },
  houseNo: { type: String, default: '' },
  roadArea: { type: String, default: '' },
  landmark: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  pincode: { type: String, default: '' },
  addressText: { type: String, required: true },
  line1: { type: String, default: '' },
  line2: { type: String, default: '' },
  lat: { type: Number },
  lng: { type: Number },
  isPrimary: { type: Boolean, default: false }
}, { _id: false });

const walletTransactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['CREDIT', 'DEBIT'], required: true },
  amount: { type: Number, default: 0 },
  coinsDelta: { type: Number, default: 0 },
  description: { type: String, default: '' },
  orderId: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const websiteUserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  password: { type: String },
  googleId: { type: String },
  avatar: { type: String },
  walletBalance: { type: Number, default: 0, min: 0 },
  coins: { type: Number, default: 0, min: 0 },
  walletTransactions: { type: [walletTransactionSchema], default: [] },
  savedAddresses: { type: [savedAddressSchema], default: [] },
  status: { type: String, default: 'active', enum: ['active', 'suspended'] }
}, { timestamps: true });

module.exports = mongoose.model('WebsiteUser', websiteUserSchema, 'websiteUser');

