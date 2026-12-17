import api from './api';

export const authService = {
  // Register new account
  register: async (userData) => {
    return api.post('/auth/register', userData);
  },

  // Login with email, password, and rememberMe
  login: async (credentials) => {
    return api.post('/auth/login', credentials);
  },

  // Google OAuth verification
  googleLogin: async (credential) => {
    return api.post('/auth/google', { credential });
  },

  // Request password reset
  forgotPassword: async (email) => {
    return api.post('/auth/forgot-password', { email });
  },

  // Complete password reset
  resetPassword: async (payload) => {
    return api.post('/auth/reset-password', payload);
  },

  // Fetch current authenticated user
  getCurrentUser: async () => {
    return api.get('/auth/me');
  },

  // Logout session
  logout: async () => {
    return api.post('/auth/logout');
  },
};
