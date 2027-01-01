const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Review = require('../models/Review');
const Order = require('../models/Order');
const VendorProduct = require('../models/VendorProduct');
const Vendor = require('../models/Vendor');
const { protect } = require('../middleware/authMiddleware');
const { protectVendor } = require('../middleware/vendorAuth');
const { validateObjectIdParam } = require('../middleware/validateRequest');
const { validateNumber, validatePlainText } = require('../utils/validators');

// @route   POST /api/reviews
// @desc    Submit a new review (Customer side)
router.post('/', protect, async (req, res) => {
  try {
    const { vendorId, orderId, productName, rating, comment } = req.body;

    if (!vendorId || !mongoose.Types.ObjectId.isValid(String(vendorId))) {
      return res.status(400).json({ success: false, message: 'Valid vendorId is required' });
    }
    if (!orderId || !mongoose.Types.ObjectId.isValid(String(orderId))) {
      return res.status(400).json({ success: false, message: 'A valid purchased orderId is required to submit a review' });
    }
    const order = await Order.findOne({ _id: orderId, user: req.user.id, vendor: vendorId });
    if (!order) {
      return res.status(403).json({ success: false, message: 'You can only review products from your own purchased orders' });
    }
    if (order.status !== 'Delivered') {
      return res.status(400).json({ success: false, message: 'Reviews can only be submitted after the order is delivered' });
    }
    const existingReview = await Review.findOne({ order: orderId, user: req.user.id });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this order' });
    }
    const ratingRes = validateNumber(rating, 'Rating', { required: true, integer: true, min: 1, max: 5 });
    if (!ratingRes.ok) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: ratingRes.error, errors: { rating: ratingRes.error } });
    }
    const commentRes = validatePlainText(comment, 'Review comment', { required: true, min: 1, max: 1000, allowNewlines: true });
    if (!commentRes.ok) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: commentRes.error, errors: { comment: commentRes.error } });
    }
    const prodNameRes = validatePlainText(productName, 'Product name', { required: false, max: 150 });
    if (!prodNameRes.ok) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: prodNameRes.error, errors: { productName: prodNameRes.error } });
    }

    const newReview = new Review({
      user: req.user.id,
      vendor: vendorId,
      order: orderId,
      productName: prodNameRes.value,
      rating: ratingRes.value,
      comment: commentRes.value
    });

    const savedReview = await newReview.save();
    res.json({ success: true, review: savedReview });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/reviews/vendor/:vendorId
// @desc    Get all reviews for a vendor (Vendor side)
router.get('/vendor/:vendorId', validateObjectIdParam('vendorId'), async (req, res) => {
  try {
    if (!await Vendor.exists({ _id: req.params.vendorId, vendorStatus: { $ne: 'SUSPENDED' } })) return res.status(404).json({ success: false, message: 'Shop not found' });
    const [reviews, products] = await Promise.all([
      Review.find({ vendor: req.params.vendorId })
        .select('_id user productName rating comment isFeatured vendorReply createdAt')
        .populate('user', 'name -_id')
        .sort({ createdAt: -1 }),
      VendorProduct.find({ vendor: req.params.vendorId })
    ]);

    const enrichedReviews = reviews.map(rev => {
      const revObj = rev.toObject();
      const matchedProd = products.find(p => 
        (p.basicDetails?.name && rev.productName && p.basicDetails.name.trim().toLowerCase() === rev.productName.trim().toLowerCase()) ||
        (rev.productName && p.basicDetails?.name && rev.productName.toLowerCase().includes(p.basicDetails.name.toLowerCase())) ||
        (rev.productName && p.basicDetails?.name && p.basicDetails.name.toLowerCase().includes(rev.productName.toLowerCase()))
      );

      if (matchedProd) {
        revObj.productImage = matchedProd.images?.mainImage || 
                              (matchedProd.images?.gallery && matchedProd.images?.gallery[0]) || 
                              matchedProd.bannerImage || 
                              matchedProd.image || null;
        revObj.oilType = matchedProd.compliance?.oilType;
        revObj.brandName = matchedProd.basicDetails?.brandName;
        revObj.productId = matchedProd._id;
      }
      return revObj;
    });

    res.json({ success: true, reviews: enrichedReviews });
  } catch (error) {
    console.error('Error fetching vendor reviews:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/reviews/:id/feature
// @desc    Toggle feature status of a review (Vendor side)
router.put('/:id/feature', protectVendor, validateObjectIdParam('id'), async (req, res) => {
  try {
    const { isFeatured } = req.body;
    if (typeof isFeatured !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isFeatured must be a boolean' });
    }
    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, vendor: req.user.id },
      { isFeatured },
      { new: true }
    ).populate('user', 'name');
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    res.json({ success: true, review });
  } catch (error) {
    console.error('Error toggling feature status:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/reviews/:id/reply
// @desc    Vendor replies to customer review
router.put('/:id/reply', protectVendor, validateObjectIdParam('id'), async (req, res) => {
  try {
    const replyRes = validatePlainText(req.body.message, 'Reply message', { required: true, min: 1, max: 1000, allowNewlines: true });
    if (!replyRes.ok) {
      return res.status(400).json({ success: false, message: replyRes.error });
    }
    const cleanMessage = replyRes.value;
    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, vendor: req.user.id },
      { 
        vendorReply: {
          message: cleanMessage,
          repliedAt: new Date()
        }
      },
      { new: true }
    ).populate('user', 'name');
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    res.json({ success: true, message: 'Reply sent successfully', review });
  } catch (error) {
    console.error('Error replying to review:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/reviews/shop/:vendorId
// @desc    Get reviews for shop / product details page (Public)
router.get('/shop/:vendorId', validateObjectIdParam('vendorId'), async (req, res) => {
  try {
    if (!await Vendor.exists({ _id: req.params.vendorId, vendorStatus: { $ne: 'SUSPENDED' } })) return res.status(404).json({ success: false, message: 'Shop not found' });
    const reviews = await Review.find({ vendor: req.params.vendorId })
      .select('_id user productName rating comment isFeatured vendorReply createdAt')
      .populate('user', 'name -_id')
      .sort({ isFeatured: -1, createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    console.error('Error fetching public reviews:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
