const VendorProduct = require('../models/VendorProduct');
const { createNotificationHelper } = require('./notificationController');

// Predefined configuration for the frontend Add Product wizard
const getOilConfig = (req, res) => {
  res.json({
    success: true,
    data: {
      oilTypes: ['Mustard', 'Groundnut', 'Coconut', 'Sesame', 'Olive', 'Flaxseed', 'Sunflower', 'Safflower'],
      refiningTypes: ['Unrefined / Cold Pressed', 'Refined', 'Filtered', 'Extra Virgin'],
      extractionMethods: ['Wood Pressed (Kachi Ghani)', 'Cold Pressed', 'Expeller Pressed', 'Solvent Extracted'],
      packagingTypes: ['PET Bottle', 'Glass Bottle', 'Tin Can', 'Pouch', 'Jerry Can']
    }
  });
};

const createProduct = async (req, res) => {
  try {
    const { 
      name, 
      brandName = '', 
      description = '', 
      highlights = [], 
      oilType = '', 
      refiningType = '', 
      extractionMethod = '', 
      packagingType = '', 
      hexCode = '',
      isOrganic = false, 
      fssaiLicenseNo = '', 
      hsnCode = '', 
      shelfLifeDays = 180, 
      nutrition = {}, 
      variants = [], 
      mainImage = null, 
      gallery = [],
      status = 'PENDING_APPROVAL'
    } = req.body || {};

    const vendorId = req.user.id;
    const isDraft = status === 'DRAFT';

    const rawName = typeof name === 'string' ? name.trim() : '';
    const cleanName = isDraft && !rawName ? 'Untitled Draft' : rawName;
    const cleanBrandName = typeof brandName === 'string' ? brandName.trim() : '';
    const cleanDescription = typeof description === 'string' ? description.trim() : '';
    const cleanHexCode = typeof hexCode === 'string' ? hexCode.trim() : '';
    const cleanFssai = typeof fssaiLicenseNo === 'string' ? fssaiLicenseNo.trim() : '';
    const cleanHsn = typeof hsnCode === 'string' ? hsnCode.trim() : '';

    if (!isDraft && (!cleanName || cleanName.length < 2)) {
      return res.status(400).json({ success: false, message: 'Product name must be at least 2 characters' });
    }

    // Validate HEX code if provided
    if (cleanHexCode && !/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(cleanHexCode)) {
      return res.status(400).json({ success: false, message: 'Enter a valid HEX color code.' });
    }

    if (cleanFssai && !/^\d{14}$/.test(cleanFssai)) {
      return res.status(400).json({ success: false, message: 'FSSAI License No must be 14 digits.' });
    }

    // Validate variants low stock alert threshold and prices (strict on publish)
    if (Array.isArray(variants) && !isDraft) {
      for (const v of variants) {
        const price = Number(v.price);
        const mrp = Number(v.mrp);
        if (Number.isNaN(price) || price < 1 || Number.isNaN(mrp) || mrp < 1) {
          return res.status(400).json({ success: false, message: 'Variant price and MRP must be at least 1.' });
        }
        const initial = Number(v.initialStock) || 0;
        const threshold = Number(v.lowStockThreshold) || 0;
        if (initial < 0 || threshold < 0) {
          return res.status(400).json({ success: false, message: 'Stock and Low Stock Alert cannot be negative.' });
        }
        if (threshold > initial) {
          return res.status(400).json({ success: false, message: 'Low Stock Alert cannot exceed Initial Stock.' });
        }
      }
    }

    // Sanitize highlights
    const sanitizedHighlights = Array.isArray(highlights) 
      ? highlights
          .map(h => typeof h === 'string' ? { text: h.trim() } : { text: String(h?.text || '').trim() })
          .filter(h => h.text.length > 0)
      : [];

    // Sanitize variants
    const sanitizedVariants = Array.isArray(variants) && variants.length > 0
      ? variants.map((v, i) => ({
          size: String(v.size || '1').trim(),
          unit: String(v.unit || 'Litre').trim(),
          sku: String(v.sku || `SKU-${Date.now()}-${i + 1}`).trim(),
          price: Number(v.price) || 0,
          mrp: Number(v.mrp) || 0,
          initialStock: Number(v.initialStock) || 0,
          currentStock: Number(v.initialStock) || 0,
          lowStockThreshold: Number(v.lowStockThreshold) || 0
        }))
      : [{
          size: '1',
          unit: 'Litre',
          sku: `SKU-${Date.now()}-1`,
          price: 0,
          mrp: 0,
          initialStock: 0,
          currentStock: 0,
          lowStockThreshold: 0
        }];

    // Build product document
    const newProduct = new VendorProduct({
      vendor: vendorId,
      basicDetails: {
        name: cleanName,
        brandName: cleanBrandName,
        description: cleanDescription,
        highlights: sanitizedHighlights
      },
      compliance: {
        oilType: typeof oilType === 'string' ? oilType.trim() : '',
        refiningType: typeof refiningType === 'string' ? refiningType.trim() : '',
        extractionMethod: typeof extractionMethod === 'string' ? extractionMethod.trim() : '',
        packagingType: typeof packagingType === 'string' ? packagingType.trim() : '',
        hexCode: cleanHexCode,
        isOrganic: Boolean(isOrganic),
        fssaiLicenseNo: cleanFssai,
        hsnCode: cleanHsn,
        shelfLifeDays: Number(shelfLifeDays) || 180
      },
      nutrition: {
        energy: Number(nutrition?.energy) || 0,
        totalFat: Number(nutrition?.totalFat) || 0,
        saturatedFat: Number(nutrition?.saturatedFat) || 0,
        transFat: Number(nutrition?.transFat) || 0,
        mufa: Number(nutrition?.mufa) || 0,
        pufa: Number(nutrition?.pufa) || 0,
        cholesterol: Number(nutrition?.cholesterol) || 0
      },
      variants: sanitizedVariants,
      images: {
        mainImage,
        gallery
      },
      status: isDraft ? 'DRAFT' : 'PENDING_APPROVAL'
    });

    await newProduct.save();

    // Trigger Admin Notification for Product Approval only when published
    if (!isDraft) {
      createNotificationHelper({
        recipient: 'admin',
        type: 'approval',
        title: 'Product Approval Required',
        message: `Product "${newProduct.basicDetails?.name || 'New Product'}" submitted for catalog verification.`,
        link: '/admin/approval',
        data: { productId: newProduct._id }
      });
    }

    res.status(201).json({
      success: true,
      message: isDraft ? 'Draft saved to database' : 'Product created and pending approval',
      data: newProduct
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const getProducts = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { q, status, page, limit = 15 } = req.query;

    const { validateSearchQuery } = require('../utils/validators');
    const query = { vendor: vendorId };
    const { escaped } = validateSearchQuery(q);
    if (escaped) {
      query.$or = [
        { 'basicDetails.name': { $regex: escaped, $options: 'i' } },
        { 'basicDetails.brandName': { $regex: escaped, $options: 'i' } },
        { 'compliance.oilType': { $regex: escaped, $options: 'i' } }
      ];
    }
    if (typeof status === 'string' && status && status !== 'ALL') {
      query.status = status;
    }

    if (page !== undefined && page !== null && page !== '') {
      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.max(1, parseInt(limit) || 15);
      const skip = (pageNum - 1) * limitNum;

      const [products, totalCount] = await Promise.all([
        VendorProduct.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum),
        VendorProduct.countDocuments(query)
      ]);

      const totalPages = Math.ceil(totalCount / limitNum) || 1;

      return res.json({
        success: true,
        data: products,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalProducts: totalCount,
          limit: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      });
    }

    const products = await VendorProduct.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: products,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalProducts: products.length,
        limit: products.length,
        hasNextPage: false,
        hasPrevPage: false
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;
    const product = await VendorProduct.findOne({ _id: id, vendor: vendorId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;
    const { 
      name, brandName, description, highlights, 
      oilType, refiningType, extractionMethod, packagingType, hexCode, isOrganic, fssaiLicenseNo, hsnCode, shelfLifeDays, 
      nutrition, variants, status 
    } = req.body;

    const product = await VendorProduct.findOne({ _id: id, vendor: vendorId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const wasDraft = product.status === 'DRAFT';
    const nextIsDraft = status === 'DRAFT';
    const publishingDraft = wasDraft && status === 'PENDING_APPROVAL';

    const cleanHexCode = hexCode !== undefined ? String(hexCode).trim() : undefined;
    const cleanFssai = fssaiLicenseNo !== undefined ? String(fssaiLicenseNo).trim() : undefined;

    // Validate HEX code if provided
    if (cleanHexCode !== undefined && cleanHexCode !== '' && !/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(cleanHexCode)) {
      return res.status(400).json({ success: false, message: 'Enter a valid HEX color code.' });
    }

    if (cleanFssai !== undefined && cleanFssai !== '' && !/^\d{14}$/.test(cleanFssai)) {
      return res.status(400).json({ success: false, message: 'FSSAI License No must be 14 digits.' });
    }

    // Validate variants low stock alert threshold
    if (variants && Array.isArray(variants)) {
      for (const v of variants) {
        const initial = Number(v.initialStock) || 0;
        const threshold = Number(v.lowStockThreshold) || 0;
        if (threshold > initial) {
          return res.status(400).json({ success: false, message: 'Low Stock Alert cannot exceed Initial Stock.' });
        }
      }
    }

    // Update Basic Details
    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (!nextIsDraft && cleanName.length < 2) {
        return res.status(400).json({ success: false, message: 'Product name must be at least 2 characters.' });
      }
      product.set('basicDetails.name', cleanName || 'Untitled Draft');
    }
    if (brandName !== undefined) product.set('basicDetails.brandName', String(brandName).trim());
    if (description !== undefined) product.set('basicDetails.description', String(description).trim());
    if (highlights) {
      const sanitizedHighlights = Array.isArray(highlights) 
        ? highlights.map(h => typeof h === 'string' ? { text: h.trim() } : { text: String(h?.text || '').trim() }).filter(h => h.text.length > 0)
        : [];
      product.set('basicDetails.highlights', sanitizedHighlights);
    }

    // Update Compliance
    if (oilType !== undefined) product.set('compliance.oilType', String(oilType).trim());
    if (refiningType !== undefined) product.set('compliance.refiningType', String(refiningType).trim());
    if (extractionMethod !== undefined) product.set('compliance.extractionMethod', String(extractionMethod).trim());
    if (packagingType !== undefined) product.set('compliance.packagingType', String(packagingType).trim());
    if (cleanHexCode !== undefined) product.set('compliance.hexCode', cleanHexCode);
    if (isOrganic !== undefined) product.set('compliance.isOrganic', Boolean(isOrganic));
    if (cleanFssai !== undefined) product.set('compliance.fssaiLicenseNo', cleanFssai);
    if (hsnCode !== undefined) product.set('compliance.hsnCode', hsnCode);
    if (shelfLifeDays !== undefined) product.set('compliance.shelfLifeDays', Number(shelfLifeDays));

    // Update Nutrition
    if (nutrition) {
      if (nutrition.energy !== undefined) product.set('nutrition.energy', Number(nutrition.energy));
      if (nutrition.totalFat !== undefined) product.set('nutrition.totalFat', Number(nutrition.totalFat));
      if (nutrition.saturatedFat !== undefined) product.set('nutrition.saturatedFat', Number(nutrition.saturatedFat));
      if (nutrition.transFat !== undefined) product.set('nutrition.transFat', Number(nutrition.transFat));
      if (nutrition.mufa !== undefined) product.set('nutrition.mufa', Number(nutrition.mufa));
      if (nutrition.pufa !== undefined) product.set('nutrition.pufa', Number(nutrition.pufa));
      if (nutrition.cholesterol !== undefined) product.set('nutrition.cholesterol', Number(nutrition.cholesterol));
    }

    // Update Variants
    if (variants && Array.isArray(variants)) {
      const sanitizedVariants = variants.map((v, i) => ({
        size: String(v.size || '1'),
        unit: String(v.unit || 'Litre'),
        sku: String(v.sku || `SKU-${Date.now()}-${i + 1}`),
        price: Number(v.price) || 0,
        mrp: Number(v.mrp) || 0,
        initialStock: Number(v.initialStock) || 0,
        currentStock: Number(v.currentStock ?? v.initialStock ?? 0),
        lowStockThreshold: Number(v.lowStockThreshold) || 0
      }));
      product.set('variants', sanitizedVariants);
    }

    if (nextIsDraft) {
      product.status = 'DRAFT';
    } else if (publishingDraft) {
      product.status = 'PENDING_APPROVAL';
    }

    await product.save();

    if (publishingDraft) {
      createNotificationHelper({
        recipient: 'admin',
        type: 'approval',
        title: 'Product Approval Required',
        message: `Product "${product.basicDetails?.name || 'New Product'}" submitted for catalog verification.`,
        link: '/admin/approval',
        data: { productId: product._id }
      });
    }

    res.json({ success: true, message: nextIsDraft ? 'Draft updated' : 'Product updated successfully', data: product });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const getInventory = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { q, status, page = 1, limit = 15 } = req.query;

    const { validateSearchQuery } = require('../utils/validators');
    const query = { vendor: vendorId };
    const { escaped } = validateSearchQuery(q);
    if (escaped) {
      query.$or = [
        { 'basicDetails.name': { $regex: escaped, $options: 'i' } },
        { 'variants.sku': { $regex: escaped, $options: 'i' } }
      ];
    }

    const products = await VendorProduct.find(query).sort({ createdAt: -1 });

    let allRows = [];
    let summary = {
      all: 0,
      inStock: 0,
      lowStock: 0,
      outOfStock: 0
    };

    products.forEach(p => {
      p.variants.forEach(v => {
        const physical = Number(v.currentStock) || 0;
        const threshold = Number(v.lowStockThreshold) || 10;
        let stockStatus = 'IN_STOCK';
        if (physical === 0) {
          stockStatus = 'OUT_OF_STOCK';
          summary.outOfStock++;
        } else if (physical <= threshold) {
          stockStatus = 'LOW_STOCK';
          summary.lowStock++;
        } else {
          summary.inStock++;
        }
        summary.all++;

        const prodImg = p.images?.mainImage || 
                        (p.images?.gallery && p.images?.gallery[0]) || 
                        p.bannerImage || 
                        p.image || null;

        allRows.push({
          variantId: v._id,
          productId: p._id,
          productName: p.basicDetails?.name || 'Untitled Product',
          productImage: prodImg,
          brandName: p.basicDetails?.brandName || '',
          oilType: p.compliance?.oilType || '',
          skuCode: v.sku || 'N/A',
          variantLabel: `${v.size || ''} ${v.unit || ''}`.trim() || 'Standard',
          physicalStock: physical,
          reserved: 0,
          available: physical,
          stockStatus: stockStatus,
          lowStockThreshold: threshold
        });
      });
    });

    // Apply status filter if present
    if (status && status !== 'ALL') {
      allRows = allRows.filter(r => r.stockStatus === status);
    }

    const total = allRows.length;
    const limitNum = Number(limit) || 15;
    const pageNum = Number(page) || 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedRows = allRows.slice(startIndex, startIndex + limitNum);

    res.json({
      success: true,
      data: {
        rows: paginatedRows,
        summary
      },
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
        totalSkus: summary.all,
        inStock: summary.inStock,
        lowStock: summary.lowStock,
        outOfStock: summary.outOfStock
      }
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const InventoryLedger = require('../models/InventoryLedger');

const adjustVariantStock = async (req, res) => {
  try {
    const { variantId } = req.params;
    const { mode, quantity, reason } = req.body;
    const vendorId = req.user.id;

    if (mode !== 'ADD' && mode !== 'SUBTRACT') {
      return res.status(400).json({ success: false, message: 'Invalid adjustment mode. Must be ADD or SUBTRACT.' });
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number.' });
    }

    const cleanReason = typeof reason === 'string' ? reason.trim() : '';
    if (cleanReason.length < 3) {
      return res.status(400).json({ success: false, message: 'Reason must be at least 3 characters.' });
    }

    const product = await VendorProduct.findOne({ 
      vendor: vendorId, 
      'variants._id': variantId 
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    const variant = product.variants.id(variantId);
    const beforeStock = variant.currentStock;

    if (mode === 'ADD') {
      variant.currentStock += qty;
    } else if (mode === 'SUBTRACT') {
      variant.currentStock = Math.max(0, variant.currentStock - qty);
    }

    await product.save();

    // Write to ledger
    await InventoryLedger.create({
      vendorId,
      productId: product._id,
      variantId,
      type: mode === 'ADD' ? 'RESTOCK' : 'MANUAL_ADJUSTMENT',
      delta: mode === 'ADD' ? qty : -Math.min(qty, beforeStock),
      before: beforeStock,
      after: variant.currentStock,
      reason: cleanReason,
      actor: 'Vendor'
    });

    const threshold = Number(variant.lowStockThreshold) || 10;
    let stockStatus = 'IN_STOCK';
    if (variant.currentStock === 0) stockStatus = 'OUT_OF_STOCK';
    else if (variant.currentStock <= threshold) stockStatus = 'LOW_STOCK';

    res.json({
      success: true,
      data: {
        variantId: variant._id,
        physicalStock: variant.currentStock,
        available: variant.currentStock,
        stockStatus
      }
    });
  } catch (error) {
    console.error('Adjust stock error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const updateThreshold = async (req, res) => {
  try {
    const { variantId } = req.params;
    const { lowStockThreshold } = req.body;
    const vendorId = req.user.id;

    const product = await VendorProduct.findOne({ 
      vendor: vendorId, 
      'variants._id': variantId 
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    const variant = product.variants.id(variantId);
    variant.lowStockThreshold = Number(lowStockThreshold) || 10;
    await product.save();

    res.json({
      success: true,
      data: {
        variantId: variant._id,
        lowStockThreshold: variant.lowStockThreshold
      }
    });
  } catch (error) {
    console.error('Update threshold error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const getLedger = async (req, res) => {
  try {
    const { variantId, page = 1, limit = 10, type = 'ALL' } = req.query;
    const vendorId = req.user.id;

    const query = {};
    if (variantId && variantId !== 'ALL') {
      query.variantId = variantId;
    }

    if (type && type !== 'ALL') {
      query.type = type;
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const ledgers = await InventoryLedger.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await InventoryLedger.countDocuments(query);

    const rows = ledgers.map(l => {
      // Basic relative time formatter
      const diffMs = Date.now() - new Date(l.createdAt).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);
      
      let relativeTime = 'Just now';
      if (diffDays > 0) relativeTime = `${diffDays}d ago`;
      else if (diffHours > 0) relativeTime = `${diffHours}h ago`;
      else if (diffMins > 0) relativeTime = `${diffMins}m ago`;

      const createdAtDate = new Date(l.createdAt);

      return {
        id: l._id,
        exactTime: createdAtDate.toLocaleString(),
        date: createdAtDate.toLocaleDateString(),
        time: createdAtDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        relativeTime,
        type: l.type,
        delta: l.delta,
        before: l.before,
        after: l.after,
        reason: l.reason,
        actor: l.actor
      };
    });

    res.json({
      success: true,
      data: {
        rows,
        meta: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get ledger error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const exportInventory = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const products = await VendorProduct.find({ vendor: vendorId });
    
    let csv = 'Product Name,Category,SKU,Size/Variant,Physical Stock,Reserved,Available,Status\n';
    
    products.forEach(p => {
      p.variants.forEach(v => {
        const physical = v.currentStock || 0;
        const reserved = v.reservedStock || 0;
        const available = physical - reserved;
        const threshold = v.lowStockThreshold || 10;
        
        let status = 'IN_STOCK';
        if (available <= 0) status = 'OUT_OF_STOCK';
        else if (available <= threshold) status = 'LOW_STOCK';
        
        const { escapeCsvCell } = require('../utils/validators');
        csv += [
          p.basicDetails?.name || p.name || '',
          p.basicDetails?.category || p.category || '',
          v.sku || v.skuCode || '',
          v.size || '',
          physical,
          reserved,
          available,
          status
        ]
          .map(escapeCsvCell)
          .join(',') + '\n';
      });
    });

    res.header('Content-Type', 'text/csv');
    res.attachment('inventory.csv');
    return res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Export failed' });
  }
};

const uploadProductImages = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;
    const { validateObjectId } = require('../utils/validators');
    if (!validateObjectId(id, 'Product ID').ok) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }

    const product = await VendorProduct.findOne({ _id: id, vendor: vendorId });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updates = {};
    if (req.files && req.files.mainImage && req.files.mainImage[0]) {
      updates['images.mainImage'] = {
        url: req.files.mainImage[0].path,
        publicId: req.files.mainImage[0].filename
      };
    }

    if (req.files && req.files.gallery) {
      const galleryImages = req.files.gallery.map(file => ({
        url: file.path,
        publicId: file.filename
      }));
      if (product.images && product.images.gallery) {
        updates['images.gallery'] = [...product.images.gallery, ...galleryImages];
      } else {
        updates['images.gallery'] = galleryImages;
      }
    }

    if (Object.keys(updates).length > 0) {
      Object.keys(updates).forEach(key => {
        product.set(key, updates[key]);
      });
      await product.save();
    }

    res.json({ success: true, message: 'Images uploaded successfully', data: product });
  } catch (error) {
    console.error('Upload product images error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const publishProduct = async (req, res) => {
  try {
    const product = await VendorProduct.findOne({ _id: req.params.id, vendor: req.user.id });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    product.status = 'PENDING_APPROVAL';
    await product.save();
    res.json({ success: true, message: 'Product submitted for approval', data: product });
  } catch (error) {
    console.error('Publish product error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const checkSku = async (req, res) => {
  try {
    const skuCode = (req.query.skuCode || '').trim();
    if (!skuCode) {
      return res.status(400).json({ success: false, message: 'skuCode query parameter is required' });
    }
    const existing = await VendorProduct.findOne({
      vendor: req.user.id,
      'variants.sku': skuCode
    }).select('_id');
    res.json({ success: true, available: !existing, exists: !!existing });
  } catch (error) {
    console.error('Check SKU error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const csvImportJobs = new Map();

const importInventory = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'CSV file is required' });
    }
    const jobId = `job-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const content = req.file.buffer.toString('utf8');
    const lines = content.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

    let updatedCount = 0;
    const errors = [];

    for (let i = 1; i < lines.length; i++) {
      const [sku, stockStr] = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const newStock = Number(stockStr);
      if (!sku || Number.isNaN(newStock) || newStock < 0) {
        errors.push({ row: i + 1, message: 'Invalid SKU or stock quantity' });
        continue;
      }
      const product = await VendorProduct.findOne({ vendor: req.user.id, 'variants.sku': sku });
      if (!product) {
        errors.push({ row: i + 1, message: `SKU not found: ${sku}` });
        continue;
      }
      const variant = product.variants.find((v) => v.sku === sku);
      if (variant) {
        variant.currentStock = newStock;
        await product.save();
        updatedCount++;
      }
    }

    const jobResult = {
      jobId,
      vendorId: req.user.id,
      status: 'COMPLETED',
      updatedCount,
      errors
    };
    csvImportJobs.set(jobId, jobResult);
    res.json({ success: true, data: jobResult });
  } catch (error) {
    console.error('Import inventory error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const getImportStatus = async (req, res) => {
  const job = csvImportJobs.get(req.params.jobId);
  if (!job || String(job.vendorId) !== String(req.user.id)) {
    return res.status(404).json({ success: false, message: 'Import job not found' });
  }
  res.json({ success: true, data: job });
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;
    const { validateObjectId } = require('../utils/validators');
    if (!validateObjectId(id, 'Product ID').ok) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }
    const deleted = await VendorProduct.findOneAndDelete({ _id: id, vendor: vendorId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

module.exports = {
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
};
