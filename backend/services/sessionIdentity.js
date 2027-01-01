const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Vendor = require('../models/Vendor');
const Admin = require('../models/Admin');
const WebsiteUser = require('../models/WebsiteUser');
const MobileUser = require('../models/MobileUser');
const { getSigningSecret } = require('../config/security');
async function authenticateSession(token) {
  if (typeof token !== 'string' || !token) throw new Error('Authentication required');
  const claims = jwt.verify(token, getSigningSecret(), { algorithms: ['HS256'] });
  if (!mongoose.Types.ObjectId.isValid(claims.id) || claims.type) throw new Error('Invalid session');
  let account, role;
  if (claims.role === 'VENDOR') { account = await Vendor.findById(claims.id).select('_id vendorStatus'); role = 'VENDOR'; }
  else if (['website', 'mobile'].includes(claims.platform)) { account = await (claims.platform === 'mobile' ? MobileUser : WebsiteUser).findById(claims.id).select('_id status'); role = 'CUSTOMER'; }
  else if (claims.role) { account = await Admin.findById(claims.id).select('_id role'); if (account && account.role !== claims.role) throw new Error('Invalid role'); role = 'ADMIN'; }
  if (!account || account.vendorStatus === 'SUSPENDED' || account.status === 'suspended' || !Number.isFinite(claims.exp)) throw new Error('Account is unavailable');
  return { id: String(account._id), role, expiresAt: claims.exp * 1000 };
}
module.exports = { authenticateSession };
