/**
 * Role-Based Access Control (RBAC) Tests
 * 
 * Tests for verifying role-based access control across all user types
 * 
 * **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.7**
 * 
 * Tests cover:
 * - Admin role: Full access to all modules (4.1)
 * - Manager role: Access to Dashboard, Inventory, Production, Costing, Reports (4.2)
 * - Manager role: Denial of Users, Suppliers, Admin modules (4.3)
 * - Store role: Access to Inventory, GRN, Reports (4.4)
 * - Store role: Denial of Dashboard, Production, Costing, Users, Suppliers, Admin, Dispatch (4.5)
 * - Permission checking logic and route protection (4.7)
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { AuthProvider, useAuth } from '../../contexts/AuthContext';
import { ROLE_PERMISSIONS, userHasPermission } from '../../services/mockData/users';
import type { DemoUser } from '../../types/mockData';

describe('Role-Based Access Control Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('Requirement 4.1: Admin role access to all modules', () => {
    it('should grant admin user access to all modules', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('admin', 'demo123');
      });

      // Verify admin has access to all modules
      expect(result.current.hasPermission('dashboard')).toBe(true);
      expect(result.current.hasPermission('inventory')).toBe(true);
      expect(result.current.hasPermission('production')).toBe(true);
      expect(result.current.hasPermission('costing')).toBe(true);
      expect(result.current.hasPermission('grn')).toBe(true);
      expect(result.current.hasPermission('reports')).toBe(true);
      expect(result.current.hasPermission('admin')).toBe(true);
      expect(result.current.hasPermission('users')).toBe(true);
      expect(result.current.hasPermission('suppliers')).toBe(true);
      expect(result.current.hasPermission('dispatch')).toBe(true);
    });

    it('should verify admin permissions array contains all modules', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('admin', 'demo123');
      });

      const adminPermissions = result.current.permissions;
      
      // Admin should have all these permissions
      const requiredPermissions = [
        'admin', 'dashboard', 'inventory', 'production', 
        'costing', 'grn', 'reports', 'suppliers', 'users', 
        'dispatch'
      ];

      requiredPermissions.forEach(permission => {
        expect(adminPermissions).toContain(permission);
      });
    });
  });

  describe('Requirement 4.2: Manager role access to allowed modules', () => {
    it('should grant manager access to Dashboard, Inventory, Production, Costing, Reports', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('manager', 'demo123');
      });

      // Manager should have access to these modules
      expect(result.current.hasPermission('dashboard')).toBe(true);
      expect(result.current.hasPermission('inventory')).toBe(true);
      expect(result.current.hasPermission('production')).toBe(true);
      expect(result.current.hasPermission('costing')).toBe(true);
      expect(result.current.hasPermission('reports')).toBe(true);
    });

    it('should verify manager permissions array matches expected permissions', () => {
      const managerPermissions = ROLE_PERMISSIONS.manager;
      
      // Manager should have these permissions
      const expectedPermissions = [
        'dashboard', 'inventory', 'production', 
        'costing', 'reports'
      ];

      expectedPermissions.forEach(permission => {
        expect(managerPermissions).toContain(permission);
      });
    });
  });

  describe('Requirement 4.3: Manager role denial of restricted modules', () => {
    it('should deny manager access to Admin, Users, Suppliers, Dispatch, GRN modules', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('manager', 'demo123');
      });

      // Manager should NOT have access to these modules
      expect(result.current.hasPermission('admin')).toBe(false);
      expect(result.current.hasPermission('users')).toBe(false);
      expect(result.current.hasPermission('suppliers')).toBe(false);
      expect(result.current.hasPermission('dispatch')).toBe(false);
      expect(result.current.hasPermission('grn')).toBe(false);
    });

    it('should verify manager permissions array does not contain restricted permissions', () => {
      const managerPermissions = ROLE_PERMISSIONS.manager;
      
      // Manager should NOT have these permissions
      const restrictedPermissions = ['admin', 'users', 'suppliers', 'dispatch', 'grn'];

      restrictedPermissions.forEach(permission => {
        expect(managerPermissions).not.toContain(permission);
      });
    });

    it('should verify manager is not admin', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('manager', 'demo123');
      });

      expect(result.current.isAdmin).toBe(false);
    });
  });

  describe('Requirement 4.4: Store role access to allowed modules', () => {
    it('should grant store access to Inventory, GRN, Reports modules', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('store', 'demo123');
      });

      // Store should have access to these modules
      expect(result.current.hasPermission('inventory')).toBe(true);
      expect(result.current.hasPermission('grn')).toBe(true);
      expect(result.current.hasPermission('reports')).toBe(true);
    });

    it('should verify store permissions array matches expected permissions', () => {
      const storePermissions = ROLE_PERMISSIONS.store;
      
      // Store should have these permissions
      const expectedPermissions = ['inventory', 'grn', 'reports'];

      expectedPermissions.forEach(permission => {
        expect(storePermissions).toContain(permission);
      });
    });
  });

  describe('Requirement 4.5: Store role denial of restricted modules', () => {
    it('should deny store access to Dashboard, Production, Costing, Users, Suppliers, Admin, Dispatch', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('store', 'demo123');
      });

      // Store should NOT have access to these modules
      expect(result.current.hasPermission('dashboard')).toBe(false);
      expect(result.current.hasPermission('production')).toBe(false);
      expect(result.current.hasPermission('costing')).toBe(false);
      expect(result.current.hasPermission('users')).toBe(false);
      expect(result.current.hasPermission('suppliers')).toBe(false);
      expect(result.current.hasPermission('admin')).toBe(false);
      expect(result.current.hasPermission('dispatch')).toBe(false);
    });

    it('should verify store permissions array does not contain restricted permissions', () => {
      const storePermissions = ROLE_PERMISSIONS.store;
      
      // Store should NOT have these permissions
      const restrictedPermissions = [
        'dashboard', 'production', 'costing', 'users', 
        'suppliers', 'admin', 'dispatch'
      ];

      restrictedPermissions.forEach(permission => {
        expect(storePermissions).not.toContain(permission);
      });
    });

    it('should verify store is not admin', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('store', 'demo123');
      });

      expect(result.current.isAdmin).toBe(false);
    });
  });

  describe('Requirement 4.7: Permission checking logic and route protection', () => {
    it('should correctly implement userHasPermission helper for admin user', () => {
      const adminUser: DemoUser = {
        id: 'user_admin_001',
        username: 'admin',
        password: 'demo123',
        role: 'admin',
        permissions: ROLE_PERMISSIONS.admin,
        fullName: 'Admin User',
        email: 'admin@demo.mattresserp.com',
        createdAt: '2024-01-01T00:00:00Z',
      };

      // Admin should have all permissions
      expect(userHasPermission(adminUser, 'dashboard')).toBe(true);
      expect(userHasPermission(adminUser, 'production')).toBe(true);
      expect(userHasPermission(adminUser, 'admin')).toBe(true);
      expect(userHasPermission(adminUser, 'dispatch')).toBe(true);
    });

    it('should correctly implement userHasPermission helper for manager user', () => {
      const managerUser: DemoUser = {
        id: 'user_manager_001',
        username: 'manager',
        password: 'demo123',
        role: 'manager',
        permissions: ROLE_PERMISSIONS.manager,
        fullName: 'Manager User',
        email: 'manager@demo.mattresserp.com',
        createdAt: '2024-01-01T00:00:00Z',
      };

      // Manager should have limited permissions
      expect(userHasPermission(managerUser, 'dashboard')).toBe(true);
      expect(userHasPermission(managerUser, 'production')).toBe(true);
      expect(userHasPermission(managerUser, 'admin')).toBe(false);
      expect(userHasPermission(managerUser, 'dispatch')).toBe(false);
      expect(userHasPermission(managerUser, 'grn')).toBe(false);
    });

    it('should correctly implement userHasPermission helper for store user', () => {
      const storeUser: DemoUser = {
        id: 'user_store_001',
        username: 'store',
        password: 'demo123',
        role: 'store',
        permissions: ROLE_PERMISSIONS.store,
        fullName: 'Store User',
        email: 'store@demo.mattresserp.com',
        createdAt: '2024-01-01T00:00:00Z',
      };

      // Store should have very limited permissions
      expect(userHasPermission(storeUser, 'inventory')).toBe(true);
      expect(userHasPermission(storeUser, 'grn')).toBe(true);
      expect(userHasPermission(storeUser, 'reports')).toBe(true);
      expect(userHasPermission(storeUser, 'dashboard')).toBe(false);
      expect(userHasPermission(storeUser, 'production')).toBe(false);
      expect(userHasPermission(storeUser, 'admin')).toBe(false);
      expect(userHasPermission(storeUser, 'dispatch')).toBe(false);
    });

    it('should deny access when user lacks specific permission', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('store', 'demo123');
      });

      // Store trying to access unauthorized modules
      expect(result.current.hasPermission('dashboard')).toBe(false);
      expect(result.current.hasPermission('production')).toBe(false);
      expect(result.current.hasPermission('costing')).toBe(false);
    });

    it('should allow access when user has specific permission', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('manager', 'demo123');
      });

      // Manager trying to access authorized modules
      expect(result.current.hasPermission('dashboard')).toBe(true);
      expect(result.current.hasPermission('production')).toBe(true);
      expect(result.current.hasPermission('costing')).toBe(true);
    });
  });

  describe('Cross-role permission verification', () => {
    it('should verify admin has superset of manager permissions', () => {
      const adminPermissions = ROLE_PERMISSIONS.admin;
      const managerPermissions = ROLE_PERMISSIONS.manager;

      // Every manager permission should be included in admin permissions
      managerPermissions.forEach(permission => {
        expect(adminPermissions).toContain(permission);
      });
    });

    it('should verify admin has superset of store permissions', () => {
      const adminPermissions = ROLE_PERMISSIONS.admin;
      const storePermissions = ROLE_PERMISSIONS.store;

      // Every store permission should be included in admin permissions
      storePermissions.forEach(permission => {
        expect(adminPermissions).toContain(permission);
      });
    });

    it('should verify manager and store have different permission sets', () => {
      const managerPermissions = ROLE_PERMISSIONS.manager;
      const storePermissions = ROLE_PERMISSIONS.store;

      // Manager has permissions store doesn't have
      expect(managerPermissions).toContain('dashboard');
      expect(storePermissions).not.toContain('dashboard');

      expect(managerPermissions).toContain('production');
      expect(storePermissions).not.toContain('production');

      // Store has permissions manager doesn't have
      expect(storePermissions).toContain('grn');
      expect(managerPermissions).not.toContain('grn');
    });

    it('should verify role hierarchy: admin > manager > store by permission count', () => {
      const adminPermCount = ROLE_PERMISSIONS.admin.length;
      const managerPermCount = ROLE_PERMISSIONS.manager.length;
      const storePermCount = ROLE_PERMISSIONS.store.length;

      expect(adminPermCount).toBeGreaterThan(managerPermCount);
      expect(managerPermCount).toBeGreaterThan(storePermCount);
    });
  });
});
