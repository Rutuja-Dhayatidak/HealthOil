const crypto = require('crypto');
const net = require('net');
const AuthRateLimit = require('../models/AuthRateLimit');
const { getSigningSecret, positiveInteger } = require('../config/security');
function networkKey(ip) { return net.isIP(ip) === 6 ? ip.split(':').slice(0, 4).join(':') : ip || 'unknown'; }
function limitAuth(action) {
  return async (req, res, next) => {
    const seconds = positiveInteger('AUTH_RATE_WINDOW_SECONDS', 900, 86400);
    const limit = positiveInteger(action === 'login' ? 'AUTH_LOGIN_LIMIT' : action === 'send' ? 'AUTH_SEND_LIMIT' : 'AUTH_VERIFY_LIMIT', action === 'login' ? 20 : action === 'send' ? 5 : 20, 1000);
    const bucket = Math.floor(Date.now() / (seconds * 1000)), scope = `${req.baseUrl}${req.path}:${action}`;
    const identity = String(req.body?.email || req.body?.vendorId || req.body?.token || '').normalize('NFC').trim().toLowerCase().slice(0, 512);
    // Bound each network and network/account pair without a global account lockout.
    const keys = [[networkKey(req.ip), limit * 5], [networkKey(req.ip) + ':' + identity, limit]];
    try {
      for (const [key, maximum] of keys) {
        const hash = crypto.createHmac('sha256', getSigningSecret()).update(scope + ':' + key + ':' + bucket).digest('hex');
        let counter;
        try {
          counter = await AuthRateLimit.findOneAndUpdate({ _id: hash }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 1) * seconds * 1000) } }, { upsert: true, returnDocument: 'after' });
        } catch(error) {
          if(error.code!==11000)throw error;
          counter = await AuthRateLimit.findOneAndUpdate({ _id: hash }, { $inc: { count: 1 } }, { returnDocument: 'after' });
          if(!counter)throw new Error('Rate limit persistence unavailable');
        }
        if (counter.count > maximum) {
          res.set('Retry-After', String(Math.max(1, Math.ceil(((bucket + 1) * seconds * 1000 - Date.now()) / 1000))));
          return res.status(429).json({ success: false, message: 'Too many authentication attempts. Please try again later.' });
        }
      }
      next();
    } catch { res.status(503).json({ success: false, message: 'Authentication temporarily unavailable' }); }
  };
}
module.exports = { limitAuth };
