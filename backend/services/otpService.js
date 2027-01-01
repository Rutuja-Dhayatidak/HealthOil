const crypto = require('crypto');
const Otp = require('../models/Otp');
const { sendEmail } = require('../utils/email');
const { getSigningSecret, positiveInteger } = require('../config/security');
const error = (message, status) => Object.assign(new Error(message), { status });
const keyFor = ({ email, platform, purpose, accountId }) => JSON.stringify([platform, purpose, email, String(accountId || '')]);
const digestFor = (key, nonce, code) => crypto.createHmac('sha256', getSigningSecret()).update(JSON.stringify(['healthoil-otp-v1', key, nonce, String(code)])).digest('hex');
async function issueChallenge(identity) {
  const now = new Date(), key = keyFor(identity), nonce = crypto.randomUUID();
  const code = String(crypto.randomInt(100000, 1000000)), digest = digestFor(key, nonce, code);
  let challenge;
  try {
    challenge = await Otp.findOneAndUpdate({ key, $or: [{ resendAfter: { $lte: now } }, { resendAfter: { $exists: false } }] }, {
      $set: { ...identity, key, nonce, digest, createdAt: now,
        expiresAt: new Date(now.getTime() + positiveInteger('OTP_TTL_SECONDS', 300, 900) * 1000),
        resendAfter: new Date(now.getTime() + positiveInteger('OTP_RESEND_SECONDS', 60, 3600) * 1000),
        attemptsRemaining: positiveInteger('OTP_MAX_ATTEMPTS', 5, 10), consumedAt: null, deliveryState: 'PENDING' },
      $unset: { otp: '' }
    }, { upsert: true, returnDocument: 'after' });
  } catch (e) { if (e.code === 11000) throw error('Please wait before requesting another code', 429); throw e; }
  try {
    await sendEmail(identity.email, 'HealthOil verification code', `Your verification code is ${code}. It expires in ${positiveInteger('OTP_TTL_SECONDS', 300, 900)} seconds.`, { requireDelivery: true });
    await Otp.updateOne({ _id: challenge._id, nonce }, { $set: { deliveryState: 'SENT' } });
  } catch {
    await Otp.updateOne({ _id: challenge._id, nonce }, { $set: { deliveryState: 'FAILED', consumedAt: new Date() }, $unset: { digest: '' } });
    throw error('Verification code could not be delivered. Please try again later.', 502);
  }
}
async function consumeChallenge(identity, code) {
  const key = keyFor(identity), now = new Date();
  const eligible = { key, deliveryState: 'SENT', consumedAt: null, expiresAt: { $gt: now }, attemptsRemaining: { $gt: 0 } };
  const current = await Otp.findOne(eligible).select('+digest');
  if (!current) throw error('Invalid or expired verification code', 400);
  const candidate = /^\d{6}$/.test(String(code)) ? digestFor(key, current.nonce, code) : 'invalid-format';
  const used = await Otp.findOneAndUpdate({ ...eligible, nonce: current.nonce, digest: candidate }, { $set: { consumedAt: now }, $unset: { digest: '' } }, { returnDocument: 'after' });
  if (!used) {
    await Otp.updateOne({ ...eligible, nonce: current.nonce, digest: { $ne: candidate } }, { $inc: { attemptsRemaining: -1 } });
    throw error('Invalid or expired verification code', 400);
  }
  return used;
}
module.exports = { issueChallenge, consumeChallenge };
