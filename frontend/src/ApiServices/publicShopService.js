import api from './axiosConfig';

export const fetchPublicShops = async () => {
  try {
    const response = await api.get('/public/shops');
    return response;
  } catch (error) {
    console.error('Failed to fetch public shops:', error);
    return { success: false, shops: [] };
  }
};

export const fetchPublicShopDetails = async (id) => {
  try {
    const response = await api.get(`/public/shops/${id}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch shop details:', error);
    return { success: false, shop: null, products: [] };
  }
};

export const fetchPublicProducts = async (params = { all: true }) => {
  try {
    const query = params?.all ? '?all=true' : '';
    const response = await api.get(`/public/products${query}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch public products:', error);
    return { success: false, products: [] };
  }
};

export const checkPincodeApi = async (pincode, vendorId) => {
  try {
    const params = new URLSearchParams({ pincode });
    if (vendorId) params.append('vendorId', vendorId);
    return await api.get(`/public/check-pincode?${params.toString()}`);
  } catch (error) {
    return {
      success: false,
      serviceable: false,
      message: error?.message || 'Unable to verify pincode right now.'
    };
  }
};

export const validateCouponApi = async (code, items, subtotal) => {
  try {
    return await api.post('/public/validate-coupon', { code, items, subtotal });
  } catch (error) {
    return {
      success: false,
      valid: false,
      message: error?.message || 'Invalid coupon code.'
    };
  }
};
