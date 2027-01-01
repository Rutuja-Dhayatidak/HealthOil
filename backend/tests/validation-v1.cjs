/* Phase V1 Global Validation, Sanitization & Input Security Suite
 * Uses isolated MongoMemoryReplSet + Supertest + loopback egress guard.
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const crypto = require('crypto');
const { createRequire } = require('module');

const root = path.resolve(__dirname, '../..');
const evidenceDir = path.join(root, 'docs/testing/validation-v1/evidence');
fs.mkdirSync(evidenceDir, { recursive: true });

const tools = createRequire(path.join(root, 'docs/testing/tools/package.json'));
require(path.join(root, 'docs/testing/scripts/egress-guard.cjs'));
const { MongoMemoryReplSet } = tools('mongodb-memory-server');
const supertest = tools('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

for (const name of [
  'JWT_SECRET',
  'GOOGLE_CLIENT_ID',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'SMTP_USER',
  'SMTP_PASS',
  'SMTP_FROM',
  'DEFAULT_ADMIN_EMAIL',
  'MONGODB_URI'
]) {
  delete process.env[name];
}

Object.assign(process.env, {
  NODE_ENV: 'test',
  JWT_SECRET: crypto.randomBytes(48).toString('hex'),
  CORS_ALLOWED_ORIGINS: 'http://localhost:5173,http://localhost:5174,http://localhost:5175',
  TRUST_PROXY: 'false',
  GOOGLE_CLIENT_ID: 'phase-v1-test-audience',
  RAZORPAY_KEY_ID: 'rzp_test_v1_no_egress',
  RAZORPAY_KEY_SECRET: 'v1-test-secret',
  SMTP_HOST: '127.0.0.1',
  SMTP_PORT: '2525',
  SMTP_FROM: 'audit@v1.invalid'
});

const validators = require('../utils/validators');
const { sanitizeValue } = require('../utils/sanitize');

const validationTests = [];
const sanitizationTests = [];
const databaseTests = [];

async function runCase(bucket, id, category, fn) {
  try {
    const detail = await fn();
    bucket.push({ id, category, status: 'PASS', detail: detail || {} });
  } catch (err) {
    bucket.push({ id, category, status: 'FAIL', error: err.message });
  }
}

async function main() {
  // 1. Unit tests for central validators & sanitization
  await runCase(validationTests, 'VAL-NAME-UNICODE', 'person-name', () => {
    const en = validators.validatePersonName("O'Connor-Smith", 'Full name');
    const hi = validators.validatePersonName('चेतन सोनवणे', 'Full name');
    const mr = validators.validatePersonName('मराठी ग्राहक', 'Full name');
    const numOnly = validators.validatePersonName('123456', 'Full name');
    const empty = validators.validatePersonName('   ', 'Full name');
    assert.equal(en.ok, true);
    assert.equal(hi.ok, true);
    assert.equal(mr.ok, true);
    assert.equal(numOnly.ok, false);
    assert.equal(empty.ok, false);
    return { en: en.value, hi: hi.value, mr: mr.value };
  });

  await runCase(validationTests, 'VAL-EMAIL-RULES', 'email', () => {
    const ok = validators.validateEmail('  User.Name+Tag@Example.COM ');
    const bad = validators.validateEmail('not-an-email');
    const longEmail = validators.validateEmail('a'.repeat(250) + '@b.com');
    const xss = validators.validateEmail('a<script>@b.com');
    assert.equal(ok.ok, true);
    assert.equal(ok.value, 'user.name+tag@example.com');
    assert.equal(bad.ok, false);
    assert.equal(longEmail.ok, false);
    assert.equal(xss.ok, false);
  });

  await runCase(validationTests, 'VAL-PHONE-INDIA', 'phone', () => {
    const p10 = validators.validatePhone('9876543210', 'Mobile', { indian10Only: true });
    const p91 = validators.validatePhone('+91 98765 43210', 'Mobile', { indian10Only: true });
    const bad = validators.validatePhone('12345', 'Mobile', { indian10Only: true });
    assert.equal(p10.ok, true);
    assert.equal(p10.value, '9876543210');
    assert.equal(p91.ok, true);
    assert.equal(p91.value, '9876543210');
    assert.equal(bad.ok, false);
  });

  await runCase(validationTests, 'VAL-PASSWORD-UNMUTATED', 'password', () => {
    const raw = '  My Passphrase! 123  ';
    const ok = validators.validatePassword(raw);
    const spacesOnly = validators.validatePassword('      ');
    const tooLong = validators.validatePassword('a'.repeat(73));
    assert.equal(ok.ok, true);
    assert.equal(ok.value, raw); // Never trimmed or altered
    assert.equal(spacesOnly.ok, false);
    assert.equal(tooLong.ok, false);
  });

  await runCase(validationTests, 'VAL-NUMBERS-AND-COORDS', 'numeric', () => {
    assert.equal(validators.validateNumber(NaN, 'Price').ok, false);
    assert.equal(validators.validateNumber(Infinity, 'Price').ok, false);
    assert.equal(validators.validateNumber(true, 'Price').ok, false);
    assert.equal(validators.validateNumber({}, 'Price').ok, false);
    assert.equal(validators.validateNumber(3.5, 'Qty', { integer: true }).ok, false);
    assert.equal(validators.validateNumber(5, 'Qty', { integer: true, min: 1 }).ok, true);
    assert.equal(validators.validateCoordinates(18.5204, 73.8567).ok, true);
    assert.equal(validators.validateCoordinates(95, 73.8567).ok, false);
  });

  await runCase(sanitizationTests, 'SAN-URL-PROTOCOLS', 'url-xss', () => {
    assert.equal(validators.validateUrl('https://healthyoil.cafe/products').ok, true);
    assert.equal(validators.validateUrl('/products').ok, true);
    assert.equal(validators.validateUrl('javascript:alert(1)').ok, false);
    assert.equal(validators.validateUrl('data:text/html,<script>alert(1)</script>').ok, false);
    assert.equal(validators.validateUrl('//evil.com').ok, false);
  });

  await runCase(sanitizationTests, 'SAN-CSV-FORMULA', 'csv-injection', () => {
    assert.equal(validators.escapeCsvCell('=cmd|"/C calc"!A0'), `"'=cmd|""/C calc""!A0"`);
    assert.equal(validators.escapeCsvCell('+1+1'), `'+1+1`);
    assert.equal(validators.escapeCsvCell('-2+3'), `'-2+3`);
    assert.equal(validators.escapeCsvCell('@SUM(A1:A2)'), `'@SUM(A1:A2)`);
    assert.equal(validators.escapeCsvCell('Ground Nut Oil'), 'Ground Nut Oil');
  });

  await runCase(sanitizationTests, 'SAN-NOSQL-PROTO', 'nosql-proto', () => {
    const dirty = JSON.parse('{"email":{"$ne":""},"__proto__":{"admin":true},"a.b":"x","ok":"yes"}');
    const clean = sanitizeValue(dirty);
    assert.deepEqual(clean, { email: {}, ok: 'yes' });
  });

  // 2. Integration tests against isolated MongoMemoryReplSet + Express app
  const repl = await MongoMemoryReplSet.create({
    binary: { version: '7.0.14' },
    replSet: { count: 1 },
    instanceOpts: [{ ip: '127.0.0.1' }]
  });

  try {
    await mongoose.connect(repl.getUri('healthoil_v1_' + Date.now()));
    const WebsiteUser = require('../models/WebsiteUser');
    const Vendor = require('../models/Vendor');
    const VendorProduct = require('../models/VendorProduct');
    const Review = require('../models/Review');
    const app = require('../app');
    const request = supertest(app);

    const hash = await bcrypt.hash('ValidPass!2026', 10);
    const customer = await WebsiteUser.create({
      name: 'Test Customer',
      email: 'v1customer@test.invalid',
      phone: '9876543210',
      password: hash
    });
    const vendor = await Vendor.create({
      fullName: 'Test Vendor',
      email: 'v1vendor@test.invalid',
      mobile: '9876543211',
      password: hash,
      vendorStatus: 'ACTIVE',
      onboardingStatus: 'APPROVED',
      business: { storeName: 'V1 Pure Oils', address: { pincode: '411001' } }
    });
    const product = await VendorProduct.create({
      vendor: vendor._id,
      status: 'ACTIVE',
      basicDetails: { name: '=1+1 Evil Oil', brandName: 'V1Brand', category: 'Groundnut Oil' },
      variants: [{ size: '1', unit: 'Litre', price: 350, mrp: 400, currentStock: 10, sku: '+SKU1' }]
    });

    const customerToken = jwt.sign(
      { id: customer._id, platform: 'website' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const vendorToken = jwt.sign(
      { id: vendor._id, role: 'VENDOR' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    await runCase(validationTests, 'API-CONTACT-BYPASS', 'contact-api', async () => {
      const badName = await request.post('/api/public/contact').send({
        name: '123456',
        email: 'a@b.com',
        message: 'Valid length inquiry message.'
      });
      assert.equal(badName.status, 400);

      const xssMsg = await request.post('/api/public/contact').send({
        name: 'Chetan',
        email: 'a@b.com',
        message: '<script>alert(1)</script> hello world'
      });
      assert.equal(xssMsg.status, 400);

      const okUni = await request.post('/api/public/contact').send({
        name: 'चेतन सोनवणे',
        email: 'chetan@example.com',
        subject: 'Product Inquiry',
        message: 'तुमचे तेल खूप शुद्ध आहे, धन्यवाद!'
      });
      assert.equal(okUni.status, 201);
      return { badNameStatus: badName.status, xssStatus: xssMsg.status, unicodeStatus: okUni.status };
    });

    await runCase(validationTests, 'API-NEWSLETTER-NOSQL', 'newsletter-api', async () => {
      const objEmail = await request.post('/api/public/newsletter/subscribe').send({
        email: { $ne: '' }
      });
      assert.equal(objEmail.status, 400);
      const ok = await request.post('/api/public/newsletter/subscribe').send({
        email: '  Newsletter.User@Example.COM  '
      });
      assert.equal(ok.status, 201);
    });

    await runCase(validationTests, 'API-REVIEWS-PARAM-AND-TYPE', 'reviews-api', async () => {
      const badVendorParam = await request.get('/api/reviews/shop/not-an-objectid');
      assert.equal(badVendorParam.status, 400);

      const badFeatureParam = await request
        .put('/api/reviews/not-an-objectid/feature')
        .set('Authorization', `Bearer ${vendorToken}`)
        .send({ isFeatured: true });
      assert.equal(badFeatureParam.status, 400);

      const badReplyXss = await request
        .put(`/api/reviews/${new mongoose.Types.ObjectId()}/reply`)
        .set('Authorization', `Bearer ${vendorToken}`)
        .send({ message: '<img src=x onerror=alert(1)>' });
      assert.equal(badReplyXss.status, 400);
    });

    await runCase(validationTests, 'API-CART-NUMERIC-GUARDS', 'cart-api', async () => {
      const floatQty = await request
        .post('/api/cart/add')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ id: product._id.toString(), name: 'Oil', variant: '1 Litre', price: 350, qty: 1.5 });
      assert.equal(floatQty.status, 400);

      const badUpdate = await request
        .put('/api/cart/update')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ id: product._id.toString(), variant: '1 Litre', amount: 'NaN' });
      assert.equal(badUpdate.status, 400);

      const okAdd = await request
        .post('/api/cart/add')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ id: product._id.toString(), name: 'Oil', variant: '1 Litre', price: 350, qty: 2 });
      assert.equal(okAdd.status, 200);
    });

    await runCase(validationTests, 'API-VENDOR-OFFERS-REGEX-AND-BOUNDS', 'offers-api', async () => {
      const regexSearch = await request
        .get('/api/vendors/offers?search=([a-z]%2B)%2B$')
        .set('Authorization', `Bearer ${vendorToken}`);
      assert.equal(regexSearch.status, 200);

      const overDiscount = await request
        .post('/api/vendors/offers')
        .set('Authorization', `Bearer ${vendorToken}`)
        .send({
          title: 'Mega Sale',
          code: 'MEGA150',
          discountType: 'PERCENTAGE',
          discountValue: 150,
          endDate: new Date(Date.now() + 86400000).toISOString()
        });
      assert.equal(overDiscount.status, 400);

      const xssTitle = await request
        .post('/api/vendors/offers')
        .set('Authorization', `Bearer ${vendorToken}`)
        .send({
          title: '<script>alert(1)</script>',
          code: 'XSS10',
          discountType: 'PERCENTAGE',
          discountValue: 10,
          endDate: new Date(Date.now() + 86400000).toISOString()
        });
      assert.equal(xssTitle.status, 400);
    });

    await runCase(sanitizationTests, 'API-CSV-EXPORT-ESCAPE', 'csv-export', async () => {
      const csvRes = await request
        .get('/api/v1/vendor/inventory/export')
        .set('Authorization', `Bearer ${vendorToken}`);
      assert.equal(csvRes.status, 200);
      assert.ok(csvRes.text.includes("'=1+1 Evil Oil"));
      assert.ok(csvRes.text.includes("'+SKU1"));
    });

    await runCase(databaseTests, 'DB-SCHEMA-INDEXES', 'schema-validation', async () => {
      const modelFiles = fs.readdirSync(path.join(root, 'backend/models')).filter(f => f.endsWith('.js'));
      const loaded = [];
      for (const f of modelFiles) {
        const m = require(path.join(root, 'backend/models', f));
        loaded.push(m.modelName);
      }
      assert.ok(loaded.length >= 20);
      return { modelCount: loaded.length };
    });
  } finally {
    await mongoose.disconnect();
    await repl.stop();
  }

  fs.writeFileSync(path.join(evidenceDir, 'validation-tests.json'), JSON.stringify(validationTests, null, 2));
  fs.writeFileSync(path.join(evidenceDir, 'sanitization-tests.json'), JSON.stringify(sanitizationTests, null, 2));
  fs.writeFileSync(path.join(evidenceDir, 'database-tests.json'), JSON.stringify(databaseTests, null, 2));

  const all = [...validationTests, ...sanitizationTests, ...databaseTests];
  const passed = all.filter(t => t.status === 'PASS').length;
  const failed = all.filter(t => t.status === 'FAIL').length;
  console.log(JSON.stringify({ total: all.length, passed, failed, failures: all.filter(t => t.status === 'FAIL') }, null, 2));
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
