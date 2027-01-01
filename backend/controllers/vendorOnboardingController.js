const Vendor = require('../models/Vendor');

const saveBusinessDetails = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    
    vendor.business = req.body;
    vendor.onboardingStatus = 'BUSINESS_DETAILS_PENDING';
    await vendor.save();
    
    res.json({ success: true, message: 'Business details saved' });
  } catch (error) {
    console.error('Save business error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const uploadDocument = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const { documentType } = req.body;
    vendor.documents.push({
      documentType,
      fileLocation: '',
      cloudinaryPublicId: req.file.filename,
      cloudinaryResourceType: req.file.cloudinaryResourceType,
      cloudinaryFormat: req.file.cloudinaryFormat,
      deliveryType: req.file.deliveryType
    });
    const savedDocument = vendor.documents[vendor.documents.length - 1];
    savedDocument.fileLocation = `/api/vendors/documents/${vendor._id}/${savedDocument._id}`;
    
    vendor.onboardingStatus = 'DOCUMENTS_PENDING';
    await vendor.save();
    
    res.json({ success: true, message: `${documentType} uploaded successfully` });
  } catch (error) {
    console.error('Upload document error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const savePickupAddress = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    
    vendor.pickupAddress = req.body;
    vendor.onboardingStatus = 'PICKUP_DETAILS_PENDING';
    await vendor.save();
    
    res.json({ success: true, message: 'Pickup address saved' });
  } catch (error) {
    console.error('Save pickup error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const saveBankDetails = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    
    const { accountNumber, confirmAccount, confirmAccountNumber } = req.body;
    const confirm = confirmAccount !== undefined ? confirmAccount : confirmAccountNumber;
    
    if (confirm !== undefined && accountNumber !== confirm) {
      return res.status(400).json({ success: false, message: 'Account Number and Confirm Account Number do not match.' });
    }
    
    vendor.bank = req.body;
    vendor.onboardingStatus = 'BANK_DETAILS_PENDING';
    await vendor.save();
    
    res.json({ success: true, message: 'Bank details saved' });
  } catch (error) {
    console.error('Save bank error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const submitApplication = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    
    vendor.onboardingStatus = 'UNDER_REVIEW';
    vendor.submittedAt = new Date();
    await vendor.save();
    
    // Notify admin
    try {
      const { createNotificationHelper } = require('./notificationController');
      await createNotificationHelper({
        recipient: 'admin',
        type: 'verification',
        title: 'Pending Vendor Verification',
        message: `${vendor.business?.storeName || vendor.fullName || 'New Vendor'} submitted profile for document verification.`,
        link: '/admin/verification',
        data: { vendorId: vendor._id }
      });
    } catch (notifErr) {
      console.error('Failed to create vendor verification notification:', notifErr);
    }
    
    res.json({ success: true, message: 'Application submitted for review' });
  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { saveBusinessDetails, uploadDocument, savePickupAddress, saveBankDetails, submitApplication };
