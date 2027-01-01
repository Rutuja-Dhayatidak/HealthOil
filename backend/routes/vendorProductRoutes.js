const express = require('express');
const router = express.Router();
const { protectVendor } = require('../middleware/vendorAuth');

const {
  getOilConfig,
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  publishProduct,
  checkSku,
  getInventory,
  adjustVariantStock,
  updateThreshold,
  getLedger,
  exportInventory,
  importInventory,
  getImportStatus,
  uploadProductImages
} = require('../controllers/vendorProductController');

const multer = require('multer');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const { secureUpload, ownProductUpload } = require('../middleware/secureUpload');
const memoryUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Configuration Routes
router.get('/config/oil-options', getOilConfig);

// Product Routes (Protected)
router.post('/products', protectVendor, createProduct);
router.get('/products', protectVendor, getProducts);
router.get('/products/:id', protectVendor, getProductById);
router.patch('/products/:id', protectVendor, updateProduct);
router.delete('/products/:id', protectVendor, deleteProduct);
router.post('/products/:id/publish', protectVendor, publishProduct);
router.post('/products/:id/images', protectVendor, ownProductUpload, secureUpload('product'), uploadProductImages);
router.get('/variants/check-sku', protectVendor, checkSku);

// Inventory Routes (Protected)
router.get('/inventory', protectVendor, getInventory);
router.patch('/inventory/:variantId/adjust', protectVendor, adjustVariantStock);
router.patch('/inventory/:variantId/threshold', protectVendor, updateThreshold);
router.get('/inventory/ledger', protectVendor, getLedger);
router.get('/inventory/export', protectVendor, exportInventory);
router.post('/inventory/import', protectVendor, memoryUpload.single('file'), importInventory);
router.get('/inventory/import/:jobId', protectVendor, getImportStatus);

module.exports = router;
