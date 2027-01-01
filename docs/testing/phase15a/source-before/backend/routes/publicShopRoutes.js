const express = require('express');
const router = express.Router();
const { getPublicShops, getPublicShopDetails, getPublicProducts, checkPincodeServiceability, validateCouponCode, subscribeNewsletter } = require('../controllers/publicShopController');
const { getPublicActiveNews } = require('../controllers/rightSidebarNewsController');
const { submitContactMessage } = require('../controllers/contactController');

router.get('/shops', getPublicShops);
router.get('/shops/:id', getPublicShopDetails);
router.get('/products', getPublicProducts);
router.get('/check-pincode', checkPincodeServiceability);
router.post('/validate-coupon', validateCouponCode);
router.post('/newsletter/subscribe', subscribeNewsletter);
router.get('/right-sidebar-news', getPublicActiveNews);
router.post('/contact', submitContactMessage);

module.exports = router;
