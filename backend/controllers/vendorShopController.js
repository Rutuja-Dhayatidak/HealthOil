const Vendor = require('../models/Vendor');

exports.getStoreProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const logo = vendor.storeProfile?.logo || vendor.business?.logo || '';
    const banner = vendor.storeProfile?.banner || '';

    res.json({
      success: true,
      data: {
        fullName: vendor.fullName,
        mobile: vendor.mobile,
        vendorStatus: vendor.vendorStatus,
        business: vendor.business,
        pickupAddress: vendor.pickupAddress,
        storeProfile: {
          ...(vendor.storeProfile ? (vendor.storeProfile.toObject ? vendor.storeProfile.toObject() : vendor.storeProfile) : {}),
          logo,
          banner
        },
        openTime: vendor.storeProfile?.openTime || '',
        closeTime: vendor.storeProfile?.closeTime || '',
        operatingDays: vendor.storeProfile?.operatingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      }
    });
  } catch (error) {
    console.error('Error fetching store profile:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.updateStoreProfile = async (req, res) => {
  try {
    const { 
      storeName, 
      description, 
      businessCategory, 
      address, 
      pickupAddress, 
      socialLinks, 
      vendorStatus, 
      openTime, 
      closeTime, 
      operatingDays,
      logo,
      banner
    } = req.body;
    
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const trimStringsInObj = (obj) => {
      if (!obj || typeof obj !== 'object') return {};
      const out = {};
      for (const [k, v] of Object.entries(obj)) {
        out[k] = typeof v === 'string' ? v.trim() : v;
      }
      return out;
    };

    // Update specific fields with validation & sanitization
    if (storeName !== undefined) {
      const cleanStoreName = String(storeName).trim();
      if (cleanStoreName.length < 2) {
        return res.status(400).json({ success: false, message: 'Store name must be at least 2 characters.' });
      }
      vendor.set('business.storeName', cleanStoreName);
    }

    if (address && typeof address === 'object') {
      const cleanAddress = trimStringsInObj(address);
      if (cleanAddress.pincode && !/^\d{6}$/.test(cleanAddress.pincode)) {
        return res.status(400).json({ success: false, message: 'Business address pincode must be 6 digits.' });
      }
      const currentAddress = vendor.business?.address?.toObject?.() || vendor.business?.address || {};
      vendor.set('business.address', { ...currentAddress, ...cleanAddress });
    }

    if (pickupAddress && typeof pickupAddress === 'object') {
      const cleanPickup = trimStringsInObj(pickupAddress);
      if (cleanPickup.pincode && !/^\d{6}$/.test(cleanPickup.pincode)) {
        return res.status(400).json({ success: false, message: 'Pickup address pincode must be 6 digits.' });
      }
      if (cleanPickup.mobile && !/^\d{10}$/.test(cleanPickup.mobile)) {
        return res.status(400).json({ success: false, message: 'Pickup mobile number must be 10 digits.' });
      }
      const currentPickup = vendor.pickupAddress?.toObject?.() || vendor.pickupAddress || {};
      vendor.set('pickupAddress', { ...currentPickup, ...cleanPickup });
    }

    if (description !== undefined) {
      const cleanDesc = String(description).trim();
      if (cleanDesc.length > 2000) {
        return res.status(400).json({ success: false, message: 'Store description cannot exceed 2000 characters.' });
      }
      vendor.set('storeProfile.description', cleanDesc);
    }
    if (businessCategory !== undefined) vendor.set('storeProfile.businessCategory', String(businessCategory).trim());
    if (socialLinks !== undefined && typeof socialLinks === 'object') {
      const cleanSocial = trimStringsInObj(socialLinks);
      for (const [platform, url] of Object.entries(cleanSocial)) {
        if (url && !/^https?:\/\/.+/i.test(url)) {
          return res.status(400).json({ success: false, message: `Invalid URL for ${platform}. Must start with http:// or https://.` });
        }
      }
      vendor.set('storeProfile.socialLinks', cleanSocial);
    }
    if (openTime !== undefined) vendor.set('storeProfile.openTime', String(openTime).trim());
    if (closeTime !== undefined) vendor.set('storeProfile.closeTime', String(closeTime).trim());
    if (operatingDays !== undefined && Array.isArray(operatingDays)) vendor.set('storeProfile.operatingDays', operatingDays);
    if (logo !== undefined && logo !== null) {
      const cleanLogo = String(logo).trim();
      vendor.set('storeProfile.logo', cleanLogo);
      vendor.set('business.logo', cleanLogo);
    }
    if (banner !== undefined && banner !== null) {
      vendor.set('storeProfile.banner', String(banner).trim());
    }

    await vendor.save();

    res.json({ 
      success: true, 
      message: 'Store profile updated successfully',
      data: {
        storeProfile: vendor.storeProfile,
        business: vendor.business,
        pickupAddress: vendor.pickupAddress
      }
    });
  } catch (error) {
    console.error('Error updating store profile:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.uploadStoreImages = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.user.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const updates = {};
    if (Array.isArray(req.files)) {
      req.files.forEach(file => {
        const fileUrl = file.path || file.secure_url || file.url || file.filename;
        if (file.fieldname === 'logo' || file.fieldname === 'image') {
          updates.logo = fileUrl;
        } else if (file.fieldname === 'banner' || file.fieldname === 'cover') {
          updates.banner = fileUrl;
        }
      });
    } else if (req.files) {
      if (req.files.logo && req.files.logo[0]) {
        updates.logo = req.files.logo[0].path || req.files.logo[0].secure_url || req.files.logo[0].url || req.files.logo[0].filename;
      }
      if (req.files.banner && req.files.banner[0]) {
        updates.banner = req.files.banner[0].path || req.files.banner[0].secure_url || req.files.banner[0].url || req.files.banner[0].filename;
      }
    }

    if (req.file) {
      const fileUrl = req.file.path || req.file.secure_url || req.file.url || req.file.filename;
      if (req.body.type === 'logo' || req.file.fieldname === 'logo') {
        updates.logo = fileUrl;
      } else {
        updates.banner = fileUrl;
      }
    }

    if (Object.keys(updates).length > 0) {
      if (updates.logo) {
        vendor.set('storeProfile.logo', updates.logo);
        vendor.set('business.logo', updates.logo);
      }
      if (updates.banner) {
        vendor.set('storeProfile.banner', updates.banner);
      }

      await vendor.save();
    }

    res.json({ 
      success: true, 
      message: 'Store images uploaded and saved successfully', 
      data: updates 
    });
  } catch (error) {
    console.error('Error uploading store images:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error', stack: error.stack });
  }
};
