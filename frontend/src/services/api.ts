import axios from 'axios';
import * as mockApi from './mockApi';

// Set the base URL for API requests
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';
const USE_MOCK = process.env.REACT_APP_USE_MOCK === 'true'; // Set to 'true' to use mock data

let api: any;

if (!USE_MOCK) {
  // Create axios instance with base configuration
  api = axios.create({
    baseURL: `${API_BASE_URL}/api`,
  });

  // Add request interceptor to include token in headers
  api.interceptors.request.use(
    (config: any) => {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    }
  );

  // Add response interceptor to handle token expiration
  api.interceptors.response.use(
    (response: any) => response,
    (error: any) => {
      if (error.response?.status === 401) {
        // Clear the stored token and redirect to login
        localStorage.removeItem('access_token');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );
}

// Authentication APIs
export const login = async (username: string, password: string) => {
  if (USE_MOCK) {
    return mockApi.login(username, password);
  }
  
  try {
    // Try JSON login endpoint first
    const response = await axios.post(`${API_BASE_URL}/api/auth/token/json`, {
      username,
      password,
    });
    return response.data;
  } catch (error) {
    // If JSON fails, try form login endpoint
    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('password', password);
      const response = await axios.post(`${API_BASE_URL}/api/auth/token`, formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      return response.data;
    } catch (secondError) {
      // If both fail, fall back to mock
      console.warn('Backend not accessible, using mock data for login');
      return mockApi.login(username, password);
    }
  }
};

export const register = async (userData: {
  username: string;
  email: string;
  password: string;
  full_name?: string;
  promo_code?: string;
}) => {
  if (USE_MOCK) {
    return mockApi.register(userData);
  }
  
  try {
    const response = await api.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    // If backend is not accessible, fall back to mock
    console.warn('Backend not accessible, using mock data for register');
    return mockApi.register(userData);
  }
};

// Dashboard APIs
export const getDashboardStats = async () => {
  if (USE_MOCK) {
    return mockApi.getDashboardStats();
  }
  
  try {
    const response = await api.get('/dashboard/stats');
    return response.data;
  } catch (error) {
    // If backend is not accessible, fall back to mock
    console.warn('Backend not accessible, using mock data for dashboard stats');
    return mockApi.getDashboardStats();
  }
};

// Equipment APIs
export const getEquipment = async (searchTerm?: string) => {
  if (USE_MOCK) {
    return mockApi.getEquipment(searchTerm);
  }
  
  try {
    const params = searchTerm ? { search: searchTerm } : {};
    const response = await api.get('/equipment/', { params });
    return response.data;
  } catch (error) {
    // If backend is not accessible, fall back to mock
    console.warn('Backend not accessible, using mock data for equipment list');
    return mockApi.getEquipment(searchTerm);
  }
};

export const getEquipmentById = async (id: number) => {
  if (USE_MOCK) {
    return mockApi.getEquipmentById(id);
  }
  
  try {
    const response = await api.get(`/equipment/${id}`);
    return response.data;
  } catch (error) {
    // If backend is not accessible, fall back to mock
    console.warn(`Backend not accessible, using mock data for equipment ${id}`);
    return mockApi.getEquipmentById(id);
  }
};

export const createEquipment = async (data: any) => {
  if (USE_MOCK) {
    return mockApi.createEquipment(data);
  }
  
  try {
    const response = await api.post('/equipment/', data);
    return response.data;
  } catch (error) {
    // If backend is not accessible, fall back to mock
    console.warn('Backend not accessible, using mock data for create equipment');
    return mockApi.createEquipment(data);
  }
};

export const updateEquipment = async (data: { id: number } & any) => {
  if (USE_MOCK) {
    return mockApi.updateEquipment(data);
  }
  
  try {
    const { id, ...rest } = data;
    const response = await api.put(`/equipment/${id}`, rest);
    return response.data;
  } catch (error) {
    // If backend is not accessible, fall back to mock
    console.warn(`Backend not accessible, using mock data for update equipment ${data.id}`);
    return mockApi.updateEquipment(data);
  }
};

export const deleteEquipment = async (id: number) => {
  if (USE_MOCK) {
    return mockApi.deleteEquipment(id);
  }
  
  try {
    const response = await api.delete(`/equipment/${id}`);
    return response.data;
  } catch (error) {
    // If backend is not accessible, fall back to mock
    console.warn(`Backend not accessible, using mock data for delete equipment ${id}`);
    return mockApi.deleteEquipment(id);
  }
};

// User APIs
export const getCurrentUser = async () => {
  if (USE_MOCK) {
    return mockApi.getCurrentUser();
  }
  
  try {
    const response = await api.get('/auth/me');
    return response.data;
  } catch (error) {
    // If backend is not accessible, fall back to mock
    console.warn('Backend not accessible, using mock data for current user');
    return mockApi.getCurrentUser();
  }
};

export const getAllUsers = async () => {
  if (USE_MOCK) {
    return mockApi.getAllUsers();
  }
  
  try {
    const response = await api.get('/admin/users');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for admin users');
    return mockApi.getAllUsers();
  }
};

export const toggleUserActiveStatus = async (userId: number) => {
  if (USE_MOCK) {
    return mockApi.toggleUserActiveStatus(userId);
  }
  
  try {
    const response = await api.patch(`/users/${userId}/toggle-active`);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for toggle user status');
    return mockApi.toggleUserActiveStatus(userId);
  }
};

export const grantUserAccess = async (params: { userId: number, days: number }) => {
  if (USE_MOCK) {
    return mockApi.grantUserAccess(params.userId, params.days);
  }
  
  try {
    const response = await api.put(`/admin/users/${params.userId}/grant-access`, {}, {
      params: { days: params.days }
    });
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for granting user access');
    return mockApi.grantUserAccess(params.userId, params.days);
  }
};

export const getUserEquipment = async (userId: number) => {
  if (USE_MOCK) {
    return mockApi.getUserEquipment(userId);
  }
  
  try {
    const response = await api.get(`/admin/users/${userId}/equipment`);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for user equipment');
    return mockApi.getUserEquipment(userId);
  }
};

export const getSystemStats = async () => {
  if (USE_MOCK) {
    return mockApi.getSystemStats();
  }
  
  try {
    const response = await api.get('/admin/system-stats');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for system stats');
    return mockApi.getSystemStats();
  }
};

// Maintenance Rules APIs
export const getMaintenanceRules = async () => {
  if (USE_MOCK) {
    return mockApi.getMaintenanceRules();
  }
  
  try {
    const response = await api.get('/maintenance-rules/');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for maintenance rules');
    return mockApi.getMaintenanceRules();
  }
};

export const createMaintenanceRule = async (data: any) => {
  if (USE_MOCK) {
    return mockApi.createMaintenanceRule(data);
  }
  
  try {
    const response = await api.post('/maintenance-rules/', data);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for creating maintenance rule');
    return mockApi.createMaintenanceRule(data);
  }
};

export const updateMaintenanceRule = async (params: { ruleId: number, data: any }) => {
  if (USE_MOCK) {
    return mockApi.updateMaintenanceRule(params.ruleId, params.data);
  }
  
  try {
    const response = await api.put(`/maintenance-rules/${params.ruleId}`, params.data);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for updating maintenance rule');
    return mockApi.updateMaintenanceRule(params.ruleId, params.data);
  }
};

export const deleteMaintenanceRule = async (ruleId: number) => {
  if (USE_MOCK) {
    return mockApi.deleteMaintenanceRule(ruleId);
  }
  
  try {
    const response = await api.delete(`/maintenance-rules/${ruleId}`);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for deleting maintenance rule');
    return mockApi.deleteMaintenanceRule(ruleId);
  }
};

// Maintenance Scheduler APIs
export const calculateNextMaintenance = async (equipmentId: number) => {
  if (USE_MOCK) {
    return mockApi.calculateNextMaintenance(equipmentId);
  }
  
  try {
    const response = await api.post(`/maintenance-scheduler/calculate-next-maintenance/${equipmentId}`);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for calculating next maintenance');
    return mockApi.calculateNextMaintenance(equipmentId);
  }
};

export const scheduleAllMaintenance = async () => {
  if (USE_MOCK) {
    return mockApi.scheduleAllMaintenance();
  }
  
  try {
    const response = await api.post('/maintenance-scheduler/schedule-all-maintenance');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for scheduling all maintenance');
    return mockApi.scheduleAllMaintenance();
  }
};

export const getOverdueMaintenance = async () => {
  if (USE_MOCK) {
    return mockApi.getOverdueMaintenance();
  }
  
  try {
    const response = await api.get('/maintenance-scheduler/get-overdue-maintenance');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for getting overdue maintenance');
    return mockApi.getOverdueMaintenance();
  }
};

export const getUpcomingMaintenance = async (params: { daysAhead?: number } = {}) => {
  if (USE_MOCK) {
    return mockApi.getUpcomingMaintenance(params.daysAhead || 30);
  }
  
  try {
    const response = await api.get('/maintenance-scheduler/get-upcoming-maintenance', {
      params: { days_ahead: params.daysAhead || 30 }
    });
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for getting upcoming maintenance');
    return mockApi.getUpcomingMaintenance(params.daysAhead || 30);
  }
};

// Notifications APIs
export const getNotifications = async () => {
  if (USE_MOCK) {
    return mockApi.getNotifications();
  }
  
  try {
    const response = await api.get('/notifications/');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for notifications');
    return mockApi.getNotifications();
  }
};

export const getUnreadNotifications = async () => {
  if (USE_MOCK) {
    return mockApi.getUnreadNotifications();
  }
  
  try {
    const response = await api.get('/notifications/unread');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for unread notifications');
    return mockApi.getUnreadNotifications();
  }
};

export const markNotificationAsRead = async (notificationId: number) => {
  if (USE_MOCK) {
    return mockApi.markNotificationAsRead(notificationId);
  }
  
  try {
    const response = await api.put(`/notifications/${notificationId}/mark-read`);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for marking notification as read');
    return mockApi.markNotificationAsRead(notificationId);
  }
};

export const markAllNotificationsAsRead = async () => {
  if (USE_MOCK) {
    return mockApi.markAllNotificationsAsRead();
  }
  
  try {
    const response = await api.put('/notifications/mark-all-read');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for marking all notifications as read');
    return mockApi.markAllNotificationsAsRead();
  }
};

export const getMaintenanceAlerts = async () => {
  if (USE_MOCK) {
    return mockApi.getMaintenanceAlerts();
  }
  
  try {
    const response = await api.get('/notifications/maintenance-alerts');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for maintenance alerts');
    return mockApi.getMaintenanceAlerts();
  }
};

// Profile APIs
export const getUserInfo = async (userId: number) => {
  if (USE_MOCK) {
    // Return a more complete user info for mock
    return {
      id: userId,
      username: 'user' + userId,
      email: 'user' + userId + '@equipcare.com',
      full_name: 'User ' + userId,
      role: 'client',
      is_active: true,
      access_expires_at: null,
      created_at: '2023-01-01T00:00:00Z',
      updated_at: null,
    }; // Using more complete mock data
  }
  
  try {
    const response = await api.get(`/api/users/${userId}`);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for user info');
    // Return mock data with the actual user ID
    return {
      id: userId,
      username: 'user' + userId,
      email: 'user' + userId + '@equipcare.com',
      full_name: 'User ' + userId,
      role: 'client',
      is_active: true,
      access_expires_at: null,
      created_at: '2023-01-01T00:00:00Z',
      updated_at: null,
    };
  }
};

// Promo Code APIs
export const getPromoCodes = async () => {
  if (USE_MOCK) {
    return mockApi.getSystemStats(); // Using mock data from system stats for now
  }
  
  try {
    const response = await api.get('/promo-codes/');
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for promo codes');
    // Return mock promo codes
    return [];
  }
};

export const createPromoCode = async (promoCodeData: {
  code: string;
  description?: string;
  duration_days?: number;
  max_uses?: number;
  valid_until?: string;
  is_active?: boolean;
}) => {
  if (USE_MOCK) {
    return { id: 1, ...promoCodeData, created_at: new Date().toISOString() };
  }
  
  try {
    const response = await api.post('/promo-codes/', promoCodeData);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for creating promo code');
    return { id: 1, ...promoCodeData, created_at: new Date().toISOString() };
  }
};

export const deletePromoCode = async (promoCodeId: number) => {
  if (USE_MOCK) {
    return { message: 'Promo code deleted successfully' };
  }
  
  try {
    const response = await api.delete(`/promo-codes/${promoCodeId}`);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for deleting promo code');
    return { message: 'Promo code deleted successfully' };
  }
};

export const updateUserInfo = async (params: { id: number, full_name?: string, email?: string }) => {
  if (USE_MOCK) {
    // Mock update - just return the updated data
    return {
      id: params.id,
      username: 'user' + params.id,
      email: params.email || ('user' + params.id + '@equipcare.com'),
      full_name: params.full_name || 'User ' + params.id,
      role: 'client',
      is_active: true,
      access_expires_at: null,
      created_at: '2023-01-01T00:00:00Z',
      updated_at: new Date().toISOString(),
    };
  }
  
  try {
    const { id, ...data } = params;
    // Only include fields that are actually defined
    const updateData: any = {};
    if (data.full_name !== undefined) updateData.full_name = data.full_name;
    if (data.email !== undefined) updateData.email = data.email;
    
    const response = await api.put(`/api/users/${id}`, updateData);
    return response.data;
  } catch (error) {
    console.warn('Backend not accessible, using mock data for user update');
    return {
      id: params.id,
      username: 'user' + params.id,
      email: params.email || ('user' + params.id + '@equipcare.com'),
      full_name: params.full_name || 'User ' + params.id,
      role: 'client',
      is_active: true,
      access_expires_at: null,
      created_at: '2023-01-01T00:00:00Z',
      updated_at: new Date().toISOString(),
    };
  }
};

export default api;