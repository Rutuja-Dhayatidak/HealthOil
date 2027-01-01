import api from './axiosConfig';

export const getAdminStats = async (range = 'this_week') => {
  try {
    const response = await api.get(`/admin/stats?range=${range}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getAllUsers = async () => {
  try {
    const response = await api.get('/admin/users');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const loginAdmin = async (email, password) => {
  try {
    const response = await api.post('/admin/login', { email, password });
    if (response.data.success) {
      localStorage.setItem('adminToken', response.data.token);
      localStorage.setItem('adminData', JSON.stringify(response.data.admin));
    }
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteUserApi = async (id, type) => {
  try {
    const response = await api.delete(`/admin/users/${id}?type=${type}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const toggleUserStatusApi = async (id, type) => {
  try {
    const response = await api.put(`/admin/users/${id}/suspend?type=${type}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getPendingVendors = async () => {
  try {
    const response = await api.get('/admin/vendors/pending');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getApprovedVendors = async () => {
  try {
    const response = await api.get('/admin/vendors/approved');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const approveVendor = async (id) => {
  try {
    const response = await api.patch(`/admin/vendors/${id}/approve`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const rejectVendor = async (id, reason) => {
  try {
    const response = await api.patch(`/admin/vendors/${id}/reject`, { reason });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getAllProducts = async (params = {}) => {
  try {
    const query = new URLSearchParams()
    if (params.page) query.append('page', params.page)
    if (params.limit) query.append('limit', params.limit)
    if (params.search) query.append('search', params.search)
    if (params.status) query.append('status', params.status)
    const queryString = query.toString() ? `?${query.toString()}` : ''
    const response = await api.get(`/admin/products${queryString}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const approveProduct = async (id) => {
  try {
    const response = await api.patch(`/admin/products/${id}/approve`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const rejectProduct = async (id, reason) => {
  try {
    const response = await api.patch(`/admin/products/${id}/reject`, { reason });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateProductAdmin = async (id, data) => {
  try {
    const response = await api.put(`/admin/products/${id}`, data);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteProductAdmin = async (id) => {
  try {
    const response = await api.delete(`/admin/products/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateVendorAdmin = async (id, data) => {
  try {
    const response = await api.put(`/admin/vendors/${id}`, data);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getAdminPayments = async () => {
  try {
    const response = await api.get('/admin/payments');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getVendorsAdminApi = async (params = {}) => {
  try {
    const query = new URLSearchParams();
    if (typeof params === 'string') {
      query.append('status', params);
    } else {
      if (params.status && params.status !== 'ALL') query.append('status', params.status);
      if (params.city && params.city !== 'ALL') query.append('city', params.city);
      if (params.page) query.append('page', params.page);
      if (params.limit) query.append('limit', params.limit);
      if (params.search) query.append('search', params.search);
    }

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const response = await api.get(`/admin/vendors${queryString}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const exportVendorsExcelApi = async (params = {}) => {
  try {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    if (params.city && params.city !== 'ALL') query.append('city', params.city);
    if (params.search) query.append('search', params.search);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const response = await api.get(`/admin/vendors/export-excel${queryString}`, {
      responseType: 'blob'
    });
    return response;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};


export const toggleVendorSuspendApi = async (id) => {
  try {
    const response = await api.put(`/admin/vendors/${id}/suspend`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const sendVendorCommunicationApi = async (vendorId, payload) => {
  try {
    const response = await api.post(`/admin/vendors/${vendorId}/communication`, payload);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getAllOrders = async () => {
  try {
    const response = await api.get('/admin/orders');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateOrderStatusAdminApi = async (orderId, status) => {
  try {
    const response = await api.put(`/admin/orders/${encodeURIComponent(orderId)}/status`, { status });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const processOrderReturnAdminApi = async (orderId, { action, adminNote }) => {
  try {
    const response = await api.put(`/admin/orders/${encodeURIComponent(orderId)}/return`, { action, adminNote });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getNotificationsApi = async () => {
  try {
    const response = await api.get('/admin/notifications');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const markNotificationReadApi = async (id) => {
  try {
    const response = await api.patch(`/admin/notifications/${id}/read`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const markAllNotificationsReadApi = async () => {
  try {
    const response = await api.patch('/admin/notifications/mark-all-read');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteNotificationApi = async (id) => {
  try {
    const response = await api.delete(`/admin/notifications/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const clearAllNotificationsApi = async () => {
  try {
    const response = await api.delete('/admin/notifications');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const getContactMessagesApi = async () => {
  try {
    const response = await api.get('/admin/contacts');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateContactStatusApi = async (id, status) => {
  try {
    const response = await api.patch(`/admin/contacts/${id}`, { status });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteContactMessageApi = async (id) => {
  try {
    const response = await api.delete(`/admin/contacts/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const createUserAdminApi = async (data) => {
  try {
    const response = await api.post('/admin/users', data);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const updateUserAdminApi = async (id, data, type = 'website') => {
  try {
    const response = await api.put(`/admin/users/${id}?type=${type}`, data);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteVendorApi = async (id) => {
  try {
    const response = await api.delete(`/admin/vendors/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteOrderAdminApi = async (id) => {
  try {
    const response = await api.delete(`/admin/orders/${encodeURIComponent(id)}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};




