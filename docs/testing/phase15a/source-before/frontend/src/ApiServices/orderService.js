import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

export const orderService = {
  createRazorpayOrder: async (amount) => {
    try {
      const res = await axios.post(`${API_URL}/orders/create-razorpay-order`, { amount }, getAuthHeaders());
      return res.data;
    } catch (err) {
      throw err.response ? err.response.data : err;
    }
  },

  verifyPaymentAndCreateOrders: async (paymentData) => {
    try {
      const res = await axios.post(`${API_URL}/orders/verify-payment`, paymentData, getAuthHeaders());
      return res.data;
    } catch (err) {
      throw err.response ? err.response.data : err;
    }
  },

  getUserOrders: async () => {
    try {
      const res = await axios.get(`${API_URL}/orders/my-orders`, getAuthHeaders());
      return res.data;
    } catch (err) {
      throw err.response ? err.response.data : err;
    }
  },

  trackOrder: async (orderId) => {
    try {
      const encodedId = encodeURIComponent(orderId);
      const res = await axios.get(`${API_URL}/orders/track/${encodedId}`, getAuthHeaders());
      return res.data;
    } catch (err) {
      throw err.response ? err.response.data : err;
    }
  },

  requestReturn: async (orderId, { reason, details }) => {
    try {
      const encodedId = encodeURIComponent(orderId);
      const res = await axios.post(`${API_URL}/orders/${encodedId}/return`, { reason, details }, getAuthHeaders());
      return res.data;
    } catch (err) {
      throw err.response ? err.response.data : err;
    }
  },

  cancelOrder: async (orderId, { reason }) => {
    try {
      const encodedId = encodeURIComponent(orderId);
      const res = await axios.post(`${API_URL}/orders/${encodedId}/cancel`, { reason }, getAuthHeaders());
      return res.data;
    } catch (err) {
      throw err.response ? err.response.data : err;
    }
  }
};
