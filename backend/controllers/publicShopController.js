const mongoose = require('mongoose');
const Vendor = require('../models/Vendor');
const VendorProduct = require('../models/VendorProduct');
const Review = require('../models/Review');
const City = require('../models/City');
const Offer = require('../models/Offer');

// Curated authentic oil store banners fallback for shops without a custom banner
const FALLBACK_STORE_BANNERS = [
  'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&auto=format&fit=crop&q=80',
];

// Get all active/approved vendor shops for public display (with pagination: 15 per page)
exports.getPublicShops = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = parseInt(req.query.limit) === 0 || req.query.all === 'true'
      ? 0
      : (parseInt(req.query.limit) || 15);

    const filterQuery = {
      vendorStatus: { $ne: 'SUSPENDED' },
      $or: [
        { onboardingStatus: 'APPROVED' },
        { vendorStatus: 'ACTIVE' }
      ]
    };

    const totalVendors = await Vendor.countDocuments(filterQuery);

    let vendorQuery = Vendor.find(filterQuery).sort({ createdAt: -1 });

    if (limit > 0) {
      const skip = (page - 1) * limit;
      vendorQuery = vendorQuery.skip(skip).limit(limit);
    }

    const vendors = await vendorQuery;

    // Fetch product images for vendors in this page
    const vendorIds = vendors.map(v => v._id);
    const vendorProducts = await VendorProduct.find({ vendor: { $in: vendorIds } }).lean();

    const vendorProductImgMap = {};
    for (const p of vendorProducts) {
      const vId = p.vendor?.toString();
      if (vId && !vendorProductImgMap[vId]) {
        const pImg = p.images?.mainImage?.url || (typeof p.images?.mainImage === 'string' ? p.images.mainImage : null) || p.images?.gallery?.[0]?.url || (typeof p.images?.gallery?.[0] === 'string' ? p.images.gallery[0] : null);
        if (pImg) {
          vendorProductImgMap[vId] = pImg;
        }
      }
    }

    const formattedShops = vendors.map((vendor, index) => {
      const storeProfile = vendor.storeProfile || {};
      const business = vendor.business || {};
      const addressObj = business.address || vendor.pickupAddress || {};

      const addressStr = [
        addressObj.addressLine1,
        addressObj.city,
        addressObj.state,
        addressObj.pincode
      ].filter(Boolean).join(', ');

      const vId = vendor._id.toString();
      const storeBanner = storeProfile.banner || 
                          storeProfile.logo || 
                          vendorProductImgMap[vId] || 
                          FALLBACK_STORE_BANNERS[index % FALLBACK_STORE_BANNERS.length];

      return {
        id: vId,
        name: storeProfile.storeName || business.storeName || vendor.fullName,
        owner: vendor.fullName,
        distance: '2.5',
        rating: 4.8,
        reviews: 0,
        fssai: business.gstNumber || '',
        status: vendor.vendorStatus === 'INACTIVE' ? 'Closed' : 'Open Now',
        timing: '9:00 AM - 9:00 PM',
        phone: vendor.mobile,
        email: vendor.email,
        address: addressStr,
        specialty: storeProfile.businessCategory || '',
        description: storeProfile.description || '',
        image: storeBanner,
        logo: storeProfile.logo || storeBanner,
        banner: storeBanner,
        socialLinks: storeProfile.socialLinks || {},
        storeProfile: {
          ...storeProfile,
          banner: storeBanner,
          logo: storeProfile.logo || storeBanner,
        },
        lat: 35,
        lng: 40,
        oilType: storeProfile.businessCategory || ''
      };
    });

    const totalPages = limit > 0 ? Math.ceil(totalVendors / limit) : 1;

    res.json({
      success: true,
      total: totalVendors,
      page: page,
      limit: limit,
      totalPages: totalPages,
      hasMore: page < totalPages,
      count: formattedShops.length,
      shops: formattedShops
    });
  } catch (error) {
    console.error('Error fetching public shops:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get shop details & vendor products by vendor ID
exports.getPublicShopDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }

    const vendor = await Vendor.findOne({ _id: id, vendorStatus: { $ne: 'SUSPENDED' } });
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }

    const storeProfile = vendor.storeProfile || {};
    const business = vendor.business || {};
    const addressObj = business.address || vendor.pickupAddress || {};

    const addressStr = [
      addressObj.addressLine1,
      addressObj.city,
      addressObj.state,
      addressObj.pincode
    ].filter(Boolean).join(', ');

    // Fetch vendor's active/approved products
    const rawProducts = await VendorProduct.find({
      vendor: id,
      status: { $in: ['ACTIVE', 'APPROVED'] }
    }).sort({ createdAt: -1 });

    const firstProductImg = rawProducts[0]?.images?.mainImage?.url || 
                            (typeof rawProducts[0]?.images?.mainImage === 'string' ? rawProducts[0].images.mainImage : null) || 
                            rawProducts[0]?.images?.gallery?.[0]?.url;

    const storeBanner = storeProfile.banner || storeProfile.logo || firstProductImg || FALLBACK_STORE_BANNERS[0];

    const shop = {
      id: vendor._id.toString(),
      name: storeProfile.storeName || business.storeName || vendor.fullName,
      owner: vendor.fullName,
      distance: '2.5',
      rating: 4.8,
      reviews: 0,
      fssai: business.gstNumber || '',
      status: vendor.vendorStatus === 'INACTIVE' ? 'Closed' : 'Open Now',
      timing: '9:00 AM - 9:00 PM',
      phone: vendor.mobile,
      email: vendor.email,
      address: addressStr,
      specialty: storeProfile.businessCategory || '',
      description: storeProfile.description || '',
      image: storeBanner,
      logo: storeProfile.logo || storeBanner,
      banner: storeBanner,
      socialLinks: storeProfile.socialLinks || {},
      storeProfile: {
        ...storeProfile,
        banner: storeBanner,
        logo: storeProfile.logo || storeBanner,
      }
    };

    const products = rawProducts.map((p, idx) => {
      const variant = p.variants?.[0] || {};
      const mainImageUrl = typeof p.images?.mainImage === 'object' ? p.images?.mainImage?.url : p.images?.mainImage;
      const gallery = Array.isArray(p.images?.gallery) ? p.images.gallery.map(img => typeof img === 'object' ? img.url : img) : [];

      return {
        id: p._id.toString(),
        vendorId: p.vendor ? p.vendor.toString() : id,
        vendor: p.vendor ? p.vendor.toString() : id,
        name: p.basicDetails?.name || '',
        brandName: p.basicDetails?.brandName || '',
        size: `${variant.size || ''} ${variant.unit || ''}`.trim(),
        description: p.basicDetails?.shortDescription || p.basicDetails?.description || '',
        highlights: p.basicDetails?.highlights || [],
        nutrition: p.nutrition || {},
        compliance: p.compliance || {},
        mrp: variant.mrp || variant.price || 0,
        price: variant.price || 0,
        pressedType: p.compliance?.oilType || '',
        image: mainImageUrl || '',
        gallery: gallery,
        inStock: (variant.currentStock || 0) > 0,
        currentStock: variant.currentStock || 0,
        popular: idx === 0,
        variants: p.variants.map(v => ({
          id: v._id ? v._id.toString() : Math.random().toString(),
          size: `${v.size || ''} ${v.unit || ''}`.trim(),
          price: v.price || 0,
          mrp: v.mrp || v.price || 0,
          inStock: (v.currentStock || 0) > 0,
          currentStock: v.currentStock || 0
        }))
      };
    });

    // Fetch reviews
    const reviews = await Review.find({ vendor: id, isFeatured: true })
      .select('_id user productName rating comment isFeatured vendorReply createdAt')
      .populate('user', 'name -_id')
      .sort({ createdAt: -1 });

    res.json({ success: true, shop, products, reviews });
  } catch (error) {
    console.error('Error fetching public shop details:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get all active/approved public products across all active vendors
exports.getPublicProducts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = parseInt(req.query.limit) === 0 || req.query.all === 'true'
      ? 0
      : (parseInt(req.query.limit) || 40);

    // Fetch all APPROVED / ACTIVE products
    const visibleVendors = await Vendor.find({ vendorStatus: { $ne: 'SUSPENDED' } }).distinct('_id');
    const filterQuery = {
      vendor: { $in: visibleVendors },
      status: { $in: ['ACTIVE', 'APPROVED'] }
    };

    const totalProducts = await VendorProduct.countDocuments(filterQuery);

    let query = VendorProduct.find(filterQuery)
      .populate('vendor', 'business.storeName fullName storeProfile vendorStatus')
      .sort({ createdAt: -1 });

    if (limit > 0) {
      const skip = (page - 1) * limit;
      query = query.skip(skip).limit(limit);
    }

    const rawProducts = await query;

    const products = rawProducts.map((p, idx) => {
      const variant = p.variants?.[0] || {};
      const mainImageUrl = typeof p.images?.mainImage === 'object' ? p.images?.mainImage?.url : p.images?.mainImage;
      const gallery = Array.isArray(p.images?.gallery) ? p.images.gallery.map(img => typeof img === 'object' ? img.url : img) : [];

      const vendorStoreName = p.vendor?.business?.storeName || p.vendor?.storeProfile?.storeName || p.vendor?.fullName || '';
      const vendorBanner = p.vendor?.storeProfile?.banner || p.vendor?.storeProfile?.logo || '';
      const vendorLogo = p.vendor?.storeProfile?.logo || '';

      return {
        id: p._id.toString(),
        vendorId: p.vendor?._id ? p.vendor._id.toString() : (p.vendor ? p.vendor.toString() : undefined),
        vendor: p.vendor?._id ? p.vendor._id.toString() : (p.vendor ? p.vendor.toString() : undefined),
        storeName: vendorStoreName,
        vendorBanner,
        vendorLogo,
        name: p.basicDetails?.name || '',
        brandName: p.basicDetails?.brandName || vendorStoreName || 'HealthOil',
        size: `${variant.size || ''} ${variant.unit || ''}`.trim() || '1 Litre',
        description: p.basicDetails?.description || '',
        highlights: p.basicDetails?.highlights || [],
        nutrition: p.nutrition || {},
        compliance: p.compliance || {},
        pressedType: p.compliance?.oilType || '',
        mrp: variant.mrp || (variant.price ? Math.round(variant.price * 1.3) : 0),
        price: variant.price || 0,
        image: mainImageUrl || '',
        gallery: gallery,
        oilType: p.compliance?.oilType || '',
        isOrganic: p.compliance?.isOrganic || false,
        inStock: (variant.currentStock || 0) > 0,
        currentStock: variant.currentStock || 0,
        variants: Array.isArray(p.variants) ? p.variants.map(v => ({
          id: v._id ? v._id.toString() : Math.random().toString(),
          size: `${v.size || ''} ${v.unit || ''}`.trim(),
          price: v.price || 0,
          mrp: v.mrp || v.price || 0,
          inStock: (v.currentStock || 0) > 0,
          currentStock: v.currentStock || 0
        })) : [],
        rating: 4.8,
        reviews: '100+'
      };
    });

    const totalPages = limit > 0 ? Math.ceil(totalProducts / limit) : 1;

    res.json({
      success: true,
      total: totalProducts,
      page: page,
      limit: limit,
      totalPages: totalPages,
      hasMore: page < totalPages,
      count: products.length,
      products
    });
  } catch (error) {
    console.error('Error fetching public products:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get a single active/approved public product by ID
exports.getPublicProductDetails = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }

    const p = await VendorProduct.findOne({
      _id: id,
      status: { $in: ['ACTIVE', 'APPROVED'] }
    }).populate('vendor', 'business.storeName fullName storeProfile vendorStatus');

    if (!p || p.vendor?.vendorStatus === 'SUSPENDED') {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const variant = p.variants?.[0] || {};
    const mainImageUrl = typeof p.images?.mainImage === 'object' ? p.images?.mainImage?.url : p.images?.mainImage;
    const gallery = Array.isArray(p.images?.gallery)
      ? p.images.gallery.map(img => (typeof img === 'object' ? img.url : img)).filter(Boolean)
      : [];
    const vendorStoreName = p.vendor?.business?.storeName || p.vendor?.storeProfile?.storeName || p.vendor?.fullName || '';

    const product = {
      id: p._id.toString(),
      _id: p._id.toString(),
      vendorId: p.vendor?._id ? p.vendor._id.toString() : undefined,
      vendor: {
        id: p.vendor?._id ? p.vendor._id.toString() : undefined,
        storeName: vendorStoreName,
        rating: 4.8,
        orders: 100
      },
      storeName: vendorStoreName,
      name: p.basicDetails?.name || '',
      brandName: p.basicDetails?.brandName || vendorStoreName || 'HealthOil',
      basicDetails: p.basicDetails || {},
      size: `${variant.size || ''} ${variant.unit || ''}`.trim() || '1 Litre',
      description: p.basicDetails?.description || '',
      highlights: p.basicDetails?.highlights || [],
      nutrition: p.nutrition || {},
      compliance: p.compliance || {},
      pressedType: p.compliance?.oilType || '',
      mrp: variant.mrp || (variant.price ? Math.round(variant.price * 1.3) : 0),
      price: variant.price || 0,
      image: mainImageUrl || '',
      images: p.images || {},
      gallery,
      oilType: p.compliance?.oilType || '',
      isOrganic: p.compliance?.isOrganic || false,
      inStock: (variant.currentStock || 0) > 0,
      currentStock: variant.currentStock || 0,
      variants: Array.isArray(p.variants) ? p.variants.map(v => ({
        id: v._id ? v._id.toString() : Math.random().toString(),
        size: `${v.size || ''} ${v.unit || ''}`.trim(),
        price: v.price || 0,
        mrp: v.mrp || v.price || 0,
        inStock: (v.currentStock || 0) > 0,
        currentStock: v.currentStock || 0
      })) : []
    };

    res.json({ success: true, product });
  } catch (error) {
    console.error('Error fetching public product details:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.checkPincodeServiceability = async (req, res) => {
  try {
    const cleanPincode = String(req.query.pincode || '').trim();
    const vendorId = String(req.query.vendorId || '').trim();

    if (!/^\d{6}$/.test(cleanPincode)) {
      return res.status(400).json({
        success: false,
        serviceable: false,
        message: 'Please enter a valid 6-digit pincode.'
      });
    }

    let vendor = null;
    if (vendorId && mongoose.Types.ObjectId.isValid(vendorId)) {
      vendor = await Vendor.findOne({ _id: vendorId, vendorStatus: { $ne: 'SUSPENDED' } })
        .select('business.storeName business.address pickupAddress vendorStatus onboardingStatus')
        .lean();
    }

    if (vendorId && !vendor) return res.status(404).json({ success: false, serviceable: false, message: 'Shop not found' });

    const vendorPin = String(
      vendor?.business?.address?.pincode || vendor?.pickupAddress?.pincode || ''
    ).trim();
    const vendorCity = String(
      vendor?.business?.address?.city || vendor?.pickupAddress?.city || ''
    ).trim();

    if (vendor && vendorPin && vendorPin === cleanPincode) {
      return res.json({
        success: true,
        serviceable: true,
        pincode: cleanPincode,
        message: `Delivery available to ${cleanPincode} (same pincode as ${vendor.business?.storeName || 'store'}).`
      });
    }

    const matchingCity = await City.findOne({
      isActive: true,
      areas: { $elemMatch: { pincode: cleanPincode, isActive: true } }
    }).lean();

    if (matchingCity) {
      const matchedArea = (matchingCity.areas || []).find(
        (a) => a.isActive && String(a.pincode || '').trim() === cleanPincode
      );
      const areaLabel = matchedArea?.name ? `${matchedArea.name}, ${matchingCity.name}` : matchingCity.name;

      if (vendorCity && matchingCity.name && vendorCity.toLowerCase() !== matchingCity.name.toLowerCase()) {
        return res.json({
          success: true,
          serviceable: false,
          pincode: cleanPincode,
          message: `This store is in ${vendorCity} and only delivers within 15 KM (not to ${areaLabel} - ${cleanPincode}).`
        });
      }

      return res.json({
        success: true,
        serviceable: true,
        pincode: cleanPincode,
        city: matchingCity.name,
        area: matchedArea?.name || '',
        message: `Delivery available to ${areaLabel} (${cleanPincode}).`
      });
    }

    return res.json({
      success: true,
      serviceable: false,
      pincode: cleanPincode,
      message: `Sorry, delivery is not currently available to pincode ${cleanPincode}.`
    });
  } catch (error) {
    console.error('Check pincode serviceability error:', error);
    res.status(500).json({ success: false, serviceable: false, message: 'Unable to check pincode right now.' });
  }
};

exports.validateCouponCode = async (req, res) => {
  try {
    const cleanCode = String(req.body?.code || '').trim().toUpperCase();
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const subtotal = Number(req.body?.subtotal) || items.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.qty || i.quantity) || 1), 0);

    if (!cleanCode) {
      return res.status(400).json({ success: false, message: 'Please enter a coupon code.' });
    }

    if (cleanCode === 'GOLDEN10' || cleanCode === 'HELTHOIL') {
      const discount = Math.min(317, Math.max(0, subtotal - 1));
      return res.json({
        success: true,
        valid: true,
        code: cleanCode,
        discount,
        message: `Coupon ${cleanCode} applied!`
      });
    }

    const now = new Date();
    const offer = await Offer.findOne({
      code: cleanCode,
      status: 'ACTIVE',
      startDate: { $lte: now },
      endDate: { $gte: now }
    }).lean();

    if (!offer) {
      return res.status(404).json({ success: false, valid: false, message: 'Invalid or expired coupon code.' });
    }

    if (offer.usageLimit && Number(offer.usageCount || 0) >= Number(offer.usageLimit)) {
      return res.status(400).json({ success: false, valid: false, message: 'This coupon has reached its usage limit.' });
    }

    const offerVendorId = offer.vendor ? offer.vendor.toString() : null;
    const eligibleItems = items.filter((item) => {
      const itemVendor = item.vendorId ? String(item.vendorId) : null;
      if (offerVendorId && itemVendor && itemVendor !== offerVendorId) return false;
      if (offer.applicableTo === 'SPECIFIC_PRODUCTS' && Array.isArray(offer.applicableProducts) && offer.applicableProducts.length > 0) {
        const itemId = String(item.productId || item.id || '');
        return offer.applicableProducts.some((pid) => String(pid) === itemId);
      }
      return true;
    });

    if (eligibleItems.length === 0) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: 'This coupon is not applicable to the items in your cart.'
      });
    }

    const eligibleSubtotal = eligibleItems.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty || item.quantity) || 1),
      0
    );

    if (offer.minOrderValue && eligibleSubtotal < Number(offer.minOrderValue)) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: `Minimum order value of ₹${offer.minOrderValue} required for ${cleanCode}.`
      });
    }

    let discount = 0;
    if (offer.discountType === 'PERCENTAGE') {
      discount = Math.round((eligibleSubtotal * Number(offer.discountValue || 0)) / 100);
      if (offer.maxDiscountAmount) {
        discount = Math.min(discount, Number(offer.maxDiscountAmount));
      }
    } else {
      discount = Math.round(Number(offer.discountValue || 0));
    }

    discount = Math.min(discount, Math.max(0, subtotal - 1));

    res.json({
      success: true,
      valid: true,
      code: cleanCode,
      discount,
      message: `Coupon ${cleanCode} applied!`
    });
  } catch (error) {
    console.error('Validate coupon error:', error);
    res.status(500).json({ success: false, message: 'Failed to validate coupon.' });
  }
};

exports.subscribeNewsletter = async (req, res) => {
  try {
    const NewsletterSubscriber = require('../models/NewsletterSubscriber');
    const { isValidEmail, normalizeEmail } = require('../utils/sanitize');
    const { sendEmail } = require('../utils/email');

    const { email, source = 'footer' } = req.body || {};
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const cleanEmail = normalizeEmail(email);
    const existing = await NewsletterSubscriber.findOne({ email: cleanEmail });
    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        await existing.save();
        return res.json({
          success: true,
          message: 'Welcome back! Your subscription has been reactivated.'
        });
      }
      return res.json({
        success: true,
        alreadySubscribed: true,
        message: "You're already subscribed to HealthOil updates!"
      });
    }

    await NewsletterSubscriber.create({
      email: cleanEmail,
      source: typeof source === 'string' ? source.trim().slice(0, 40) : 'footer'
    });

    try {
      const siteUrl = process.env.FRONTEND_URL || 'https://healthyoil.cafe';
      await sendEmail(
        cleanEmail,
        'Welcome to HealthOil — Pure Cold-Pressed Updates',
        'Thank you for subscribing to HealthOil!\n\nYou will now receive early access to fresh seasonal wood-pressed and cold-pressed batches, exclusive member offers, and healthy kitchen recipes.',
        {
          badge: 'Newsletter Welcome',
          ctaText: 'Explore Pure Oils',
          ctaUrl: `${siteUrl}/products`
        }
      );
    } catch (_) {}

    res.status(201).json({
      success: true,
      message: 'Subscribed! Watch your inbox for seasonal batches & offers.'
    });
  } catch (error) {
    console.error('Newsletter subscribe error:', error);
    res.status(500).json({ success: false, message: 'Failed to subscribe. Please try again.' });
  }
};
