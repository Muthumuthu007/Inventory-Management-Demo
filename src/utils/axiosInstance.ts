/**
 * Mock Axios Instance for Demo Mode
 * 
 * This module replaces the real axios instance with a mock implementation
 * that routes all API calls through our mockApi service.
 * 
 * This enables the demo application to function fully without a backend.
 */

import { apiClient } from './api';

/**
 * Mock axios instance that mimics the real axios interface
 * All requests are routed through apiClient which uses mockApi
 */
export const axiosInstance = {
  /**
   * POST request - routes to apiClient.post
   */
  post: async <T = any>(url: string, data?: any, _config?: any): Promise<{ data: T; status: number; statusText: string }> => {
    try {
      const response = await apiClient.post<T>(url, data);
      return response;
    } catch (error) {
      // Wrap error in axios-like format
      const axiosError = {
        response: {
          data: { message: error instanceof Error ? error.message : 'Unknown error' },
          status: 500,
          statusText: 'Error'
        },
        message: error instanceof Error ? error.message : 'Unknown error'
      };
      throw axiosError;
    }
  },

  /**
   * GET request - routes to apiClient.get
   */
  get: async <T = any>(url: string, _config?: any): Promise<{ data: T; status: number; statusText: string }> => {
    try {
      const response = await apiClient.get<T>(url);
      return response;
    } catch (error) {
      const axiosError = {
        response: {
          data: { message: error instanceof Error ? error.message : 'Unknown error' },
          status: 500,
          statusText: 'Error'
        },
        message: error instanceof Error ? error.message : 'Unknown error'
      };
      throw axiosError;
    }
  },

  /**
   * PUT request - mock implementation
   */
  put: async <T = any>(url: string, data?: any, _config?: any): Promise<{ data: T; status: number; statusText: string }> => {
    // Route PUT as POST with update semantics
    return axiosInstance.post<T>(url, data);
  },

  /**
   * DELETE request - mock implementation
   */
  delete: async <T = any>(url: string, _config?: any): Promise<{ data: T; status: number; statusText: string }> => {
    // Route DELETE as POST with delete semantics
    return axiosInstance.post<T>(url, { _method: 'DELETE' });
  },

  /**
   * PATCH request - mock implementation
   */
  patch: async <T = any>(url: string, data?: any, _config?: any): Promise<{ data: T; status: number; statusText: string }> => {
    // Route PATCH as POST with update semantics
    return axiosInstance.post<T>(url, data);
  },

  // Add interceptors as no-ops for compatibility
  interceptors: {
    request: {
      use: (_onFulfilled?: any, _onRejected?: any) => 0,
      eject: (_id: number) => {}
    },
    response: {
      use: (_onFulfilled?: any, _onRejected?: any) => 0,
      eject: (_id: number) => {}
    }
  },

  // Default config for compatibility
  defaults: {
    baseURL: '',
    headers: {
      common: {},
      post: { 'Content-Type': 'application/json' },
      get: {},
      put: { 'Content-Type': 'application/json' },
      delete: {},
      patch: { 'Content-Type': 'application/json' }
    },
    timeout: 60000
  }
};

/**
 * Create instance factory for compatibility
 */
export const create = (_config?: any) => axiosInstance;

// Default export for compatibility with axios import patterns
export default axiosInstance;
