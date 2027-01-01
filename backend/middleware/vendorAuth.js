const { getSigningSecret } = require('../config/security');
const jwt = require('jsonwebtoken');
const Vendor = require('../models/Vendor');

const protectVendor = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }
    
    const decoded = jwt.verify(token, getSigningSecret(), { algorithms: ['HS256'] });
    if (decoded.role !== 'VENDOR') {
      return res.status(403).json({ success: false, message: 'Not authorized as Vendor' });
    }
    const vendor = await Vendor.findById(decoded.id).select('-password');
    if (!vendor) return res.status(401).json({ success: false, message: 'Vendor account not found' });
    if (vendor.vendorStatus === 'SUSPENDED') return res.status(403).json({ success: false, message: 'Vendor account is suspended' });
    
    req.user = decoded;
    req.vendor = vendor;
    next();
  } catch (error) {
    console.error('Vendor auth middleware error:', error);
    res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

module.exports = { protectVendor };
