/**
 * Mock Data - Centralized Exports
 * 
 * This file provides centralized exports for all mock data used in the demo application.
 * Import mock data from this file to ensure consistency across the application.
 * 
 * Usage:
 *   import { mockSuppliers, mockMaterials, mockProducts } from '@/services/mockData';
 */

// Export utility functions
export { generateId, formatDate, getDateRange, randomInt, randomFloat, randomChoice } from './utils';

// Export all mock data
export { mockSuppliers } from './suppliers';
export { mockMaterials } from './materials';
export { mockProducts } from './products';
export { mockGRNs } from './grns';
export { mockProduction } from './production';
export { mockDispatches } from './dispatch';
export { mockInventory } from './inventory';
export { DEMO_USERS, ROLE_PERMISSIONS, findUserByUsername, validateCredentials, getPermissionsForRole, userHasPermission } from './users';

/**
 * Placeholder exports for initial implementation
 * These will be replaced with actual data from individual files
 */

export const MOCK_DATA_VERSION = '1.0.0';

export const STORAGE_KEYS = {
  // Authentication
  AUTH_TOKEN: 'demo_auth_token',
  AUTH_USERNAME: 'demo_auth_username',
  AUTH_PERMISSIONS: 'demo_auth_permissions',
  AUTH_USER: 'demo_auth_user',
  
  // Data
  INVENTORY: 'demo_inventory',
  PRODUCTION: 'demo_production',
  GRN: 'demo_grn',
  DISPATCH: 'demo_dispatch',
  COSTING: 'demo_costing',
  SUPPLIERS: 'demo_suppliers',
  PRODUCTS: 'demo_products',
  
  // Stock tracking
  OPENING_STOCK_PREFIX: 'demo_opening_stock_',  // + date (YYYY-MM-DD)
  CLOSING_STOCK_PREFIX: 'demo_closing_stock_',  // + date (YYYY-MM-DD)
  OPENING_STOCK_SAVED_TODAY: 'demo_opening_stock_saved_today',
  CLOSING_STOCK_SAVED_TODAY: 'demo_closing_stock_saved_today',
  CURRENT_DATE: 'demo_current_date',
  
  // Metadata
  LAST_RESET: 'demo_last_reset',
  DATA_VERSION: 'demo_data_version',
  INITIALIZED: 'demo_initialized',
} as const;

/**
 * Realistic delay range for simulating API calls (in milliseconds)
 */
export const MOCK_API_DELAY = {
  MIN: 50,
  MAX: 200,
} as const;

/**
 * Helper function to simulate network delay
 */
export const simulateDelay = (min: number = MOCK_API_DELAY.MIN, max: number = MOCK_API_DELAY.MAX): Promise<void> => {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, delay));
};
