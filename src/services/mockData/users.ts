/**
 * Mock Data - Demo Users
 * 
 * This file defines demo user accounts for the mattress ERP demo application.
 * Each user has predefined credentials, role, and permissions for demonstrating
 * role-based access control (RBAC) functionality.
 * 
 * Demo Credentials:
 * - Admin: username='admin', password='demo123'
 * - Manager: username='manager', password='demo123'
 * - Store: username='store', password='demo123'
 */

import { DemoUser, UserRole, Permission } from '@/types/mockData';

/**
 * Permission mappings for each role
 * 
 * Admin: Full access to all modules
 * Manager: Access to dashboard, inventory, production, costing, reports
 * Store: Access to inventory, GRN, and reports only
 */
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'admin',
    'dashboard',
    'inventory',
    'production',
    'costing',
    'grn',
    'reports',
    'suppliers',
    'users',
    'dispatch',
    'opening_stock',
    'closing_stock',
  ],
  manager: [
    'dashboard',
    'inventory',
    'production',
    'costing',
    'reports',
    'opening_stock',
    'closing_stock',
  ],
  store: [
    'inventory',
    'grn',
    'reports',
    'opening_stock',
    'closing_stock',
  ],
  user: [
    'dashboard',
    'reports',
  ],
};

/**
 * Demo user accounts
 * 
 * These accounts are used for frontend-only authentication in demo mode.
 * Passwords are stored in plain text since this is a demo application with
 * no real security requirements.
 */
export const DEMO_USERS: DemoUser[] = [
  {
    id: 'user_admin_001',
    username: 'admin',
    password: 'demo123',
    role: 'admin',
    permissions: ROLE_PERMISSIONS.admin,
    fullName: 'Admin User',
    email: 'admin@demo.mattresserp.com',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user_manager_001',
    username: 'manager',
    password: 'demo123',
    role: 'manager',
    permissions: ROLE_PERMISSIONS.manager,
    fullName: 'Manager User',
    email: 'manager@demo.mattresserp.com',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user_store_001',
    username: 'store',
    password: 'demo123',
    role: 'store',
    permissions: ROLE_PERMISSIONS.store,
    fullName: 'Store User',
    email: 'store@demo.mattresserp.com',
    createdAt: '2024-01-01T00:00:00Z',
  },
];

/**
 * Find a demo user by username
 * @param username - Username to search for
 * @returns Demo user if found, undefined otherwise
 */
export const findUserByUsername = (username: string): DemoUser | undefined => {
  const cleanUsername = username.trim().toLowerCase();
  return DEMO_USERS.find(user => user.username.toLowerCase() === cleanUsername);
};

/**
 * Validate user credentials
 * @param username - Username
 * @param password - Password
 * @returns Demo user if credentials are valid, undefined otherwise
 */
export const validateCredentials = (username: string, password: string): DemoUser | undefined => {
  const user = findUserByUsername(username);
  if (user && user.password === password.trim()) {
    return user;
  }
  return undefined;
};

/**
 * Get permissions for a role
 * @param role - User role
 * @returns Array of permissions for the role
 */
export const getPermissionsForRole = (role: UserRole): Permission[] => {
  return ROLE_PERMISSIONS[role] || [];
};

/**
 * Check if a user has a specific permission
 * @param user - Demo user
 * @param permission - Permission to check
 * @returns True if user has the permission, false otherwise
 */
export const userHasPermission = (user: DemoUser, permission: Permission): boolean => {
  return user.permissions.includes(permission) || user.permissions.includes('admin');
};
