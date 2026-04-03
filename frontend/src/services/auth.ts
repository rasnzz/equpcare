import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

// Create a separate axios instance for auth requests to avoid baseURL conflicts
const authAPI = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000'
});

// Request interceptor to add token to requests
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token'); // Same key as used elsewhere
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token likely expired, log user out
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export const login = async (username: string, password: string): Promise<void> => {
  try {
    // Try JSON login first
    const response = await authAPI.post('/api/auth/token/json', {
      username,
      password,
    });
    
    const { access_token } = response.data;

    // Store token in localStorage (same key as expected by authStore)
    localStorage.setItem('access_token', access_token);
    
    // Update the auth store with the real user info
    // Get user info from the token or fetch from API
    try {
      const userResponse = await authAPI.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${access_token}` }
      });
      useAuthStore.getState().login(access_token, userResponse.data);
    } catch (userError) {
      // Fallback to basic user info if the API fails
      useAuthStore.getState().login(access_token, { id: 1, username, role: 'client' });
    }
    
    // Set the token in the axios defaults for future requests
    axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
  } catch (error) {
    // If JSON login fails, try form login
    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('password', password);
      const response = await authAPI.post('/api/auth/token', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      
      const { access_token } = response.data;

      // Store token in localStorage (same key as expected by authStore)
      localStorage.setItem('access_token', access_token);
      
      // Update the auth store
      try {
        const userResponse = await authAPI.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${access_token}` }
        });
        useAuthStore.getState().login(access_token, userResponse.data);
      } catch (userError) {
        useAuthStore.getState().login(access_token, { id: 1, username, role: 'client' });
      }
      
      // Set the token in axios defaults
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
    } catch (secondError) {
      throw new Error('Login failed');
    }
  }
};

export const register = async (
  username: string, 
  email: string, 
  password: string, 
  fullName?: string,
  promoCode?: string
): Promise<any> => {
  try {
    const response = await authAPI.post('/api/auth/register', {
      username,
      email,
      password,
      full_name: fullName,
      promo_code: promoCode
    });
    
    return response.data;
  } catch (error) {
    throw new Error('Registration failed');
  }
};

export const logout = (): void => {
  // Remove token from localStorage
  localStorage.removeItem('access_token');
  
  // Update the auth store
  useAuthStore.getState().logout();
  
  // Remove token from axios defaults
  delete axios.defaults.headers.common['Authorization'];
};

export const getCurrentUser = async (): Promise<any> => {
  try {
    const response = await authAPI.get('/api/auth/me');
    return response.data;
  } catch (error) {
    throw new Error('Failed to get current user');
  }
};