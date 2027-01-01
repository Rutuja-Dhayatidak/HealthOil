const localOrigins = ['localhost', '127.0.0.1'].flatMap(host => [5173, 5174, 5175].map(port => `http://${host}:${port}`));
function getSigningSecret() {
  const value = process.env.JWT_SECRET;
  if (typeof value !== 'string' || Buffer.byteLength(value.trim()) < 32 || /^(secret|password|change.?me|example)/i.test(value.trim())) throw new Error('JWT_SECRET requires at least 32 bytes of non-placeholder secret material');
  return value;
}
function allowedOrigins() {
  const configured = (process.env.CORS_ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (process.env.NODE_ENV === 'production' && !configured.length) throw new Error('CORS_ALLOWED_ORIGINS is required in production');
  const origins = configured.length ? configured : localOrigins;
  for (const origin of origins) {
    let url; try { url = new URL(origin); } catch { throw new Error('Invalid CORS_ALLOWED_ORIGINS entry'); }
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin || url.username || url.password) throw new Error('CORS origins must be explicit HTTP(S) origins');
  }
  return origins;
}
function originAllowed(origin) { return !origin || allowedOrigins().includes(origin); }
function corsOptions() {
  return { credentials: true, origin(origin, callback) {
    if (originAllowed(origin)) return callback(null, true);
    callback(Object.assign(new Error('Origin is not allowed'), { status: 403 }));
  }, allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'], methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] };
}
function trustProxy() {
  const value = process.env.TRUST_PROXY;
  if (!value || value === 'false') return false;
  if (value === 'true' || /^\d+$/.test(value)) throw new Error('TRUST_PROXY must list trusted proxy IP addresses/CIDRs');
  return value.split(',').map(s => s.trim()).filter(Boolean);
}
function positiveInteger(name, fallback, maximum = 100000000) {
  const n = Number(process.env[name] || fallback);
  if (!Number.isInteger(n) || n < 1 || n > maximum) throw new Error(`${name} must be a positive integer no greater than ${maximum}`);
  return n;
}
function validateSecurityConfig() { getSigningSecret(); allowedOrigins(); trustProxy(); }
module.exports = { getSigningSecret, allowedOrigins, originAllowed, corsOptions, trustProxy, positiveInteger, validateSecurityConfig };
