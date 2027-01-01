const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Review = require('../models/Review');
const Order = require('../models/Order');
const VendorProduct = require('../models/VendorProduct');
const { protect } = require('../middleware/authMiddleware');
const { protectVendor } = require('../middleware/vendorAuth');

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
    const parsedRating = Number(rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }
    const cleanComment = typeof comment === 'string' ? comment.trim() : '';
    if (!cleanComment || cleanComment.length > 1000) {
      return res.status(400).json({ success: false, message: 'Review comment must be 1 to 1000 characters' });
    }

    const newReview = new Review({
      user: req.user.id,
      vendor: vendorId,
      order: orderId,
      productName: typeof productName === 'string' ? productName.trim() : '',
      rating: parsedRating,
      comment: cleanComment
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
router.get('/vendor/:vendorId', async (req, res) => {
  try {
    const [reviews, products] = await Promise.all([
      Review.find({ vendor: req.params.vendorId })
        .populate('user', 'name email phone')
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
router.put('/:id/feature', protectVendor, async (req, res) => {
  try {
    const { isFeatured } = req.body;
    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, vendor: req.user.id },
      { isFeatured },
      { new: true }
    ).populate('user', 'name email phone');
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
router.put('/:id/reply', protectVendor, async (req, res) => {
  try {
    const cleanMessage = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!cleanMessage || cleanMessage.length > 1000) {
      return res.status(400).json({ success: false, message: 'Reply message must be 1 to 1000 characters' });
    }
    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, vendor: req.user.id },
      { 
        vendorReply: {
          message: cleanMessage,
          repliedAt: new Date()
        }
      },
      { new: true }
    ).populate('user', 'name email phone');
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
router.get('/shop/:vendorId', async (req, res) => {
  try {
    const reviews = await Review.find({ vendor: req.params.vendorId })
      .populate('user', 'name')
      .sort({ isFeatured: -1, createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    console.error('Error fetching public reviews:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
