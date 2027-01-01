const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  mobile: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  
  vendorStatus: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
    default: 'INACTIVE'
  },
  
  onboardingStatus: {
    type: String,
    enum: [
      'CONTACT_VERIFICATION_PENDING',
      'OTP_VERIFIED',
      'BUSINESS_DETAILS_PENDING',
      'DOCUMENTS_PENDING',
      'PICKUP_DETAILS_PENDING',
      'BANK_DETAILS_PENDING',
      'UNDER_REVIEW',
      'APPROVED',
      'REJECTED'
    ],
    default: 'CONTACT_VERIFICATION_PENDING'
  },

  business: {
    storeName: String,
    legalBusinessName: String,
    businessType: String,
    gstNumber: String,
    panNumber: String,
    businessEmail: String,
    businessPhone: String,
    address: {
      addressLine1: String,
      addressLine2: String,
      landmark: String,
      subCity: String,
      city: String,
      state: String,
      pincode: String
    }
  },

  documents: [{
    documentType: {
      type: String,
      enum: ['PAN_CARD', 'GST_CERTIFICATE', 'BUSINESS_PROOF', 'OWNER_ID']
    },
    fileLocation: String,
    cloudinaryPublicId: String,
    cloudinaryResourceType: String,
    cloudinaryFormat: String,
    deliveryType: String,
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING'
    },
    uploadedAt: { type: Date, default: Date.now }
  }],

  pickupAddress: {
    contactName: String,
    mobile: String,
    addressLine1: String,
    addressLine2: String,
    landmark: String,
    subCity: String,
    city: String,
    state: String,
    pincode: String
  },

  bank: {
    accountHolderName: String,
    bankName: String,
    accountNumber: String,
    accountNumberLast4: String,
    ifscCode: String,
    accountType: String
  },

  storeProfile: {
    logo: String,
    banner: String,
    description: String,
    businessCategory: String,
    openTime: String,
    closeTime: String,
    operatingDays: [String],
    socialLinks: {
      facebook: String,
      instagram: String,
      website: String
    }
  },

  submittedAt: Date,
  approvedAt: Date,
  rejectionReason: String,
  suspendedAt: Date,
  lastLoginAt: Date,

  communicationHistory: [{
    type: { type: String, enum: ['EMAIL', 'WHATSAPP'] },
    subject: String,
    message: String,
    sentTo: String,
    sentAt: { type: Date, default: Date.now },
    status: { type: String, default: 'SENT' }
  }]
}, {
  timestamps: true
});



module.exports = mongoose.model('Vendor', vendorSchema);
