/**
 * Authentication Service Tests
 * 
 * Tests for the demo mode authentication service
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { authService } from '../authService';
import { storageService } from '../storageService';

describe('AuthService', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  describe('login', () => {
    it('should successfully login with valid admin credentials', async () => {
      const response = await authService.login('admin', 'demo123');

      expect(response.success).toBe(true);
      expect(response.token).toBeDefined();
      expect(response.user.username).toBe('admin');
      expect(response.user.role).toBe('admin');
      expect(response.user.permissions).toContain('admin');
    });

    it('should successfully login with valid manager credentials', async () => {
      const response = await authService.login('manager', 'demo123');

      expect(response.success).toBe(true);
      expect(response.token).toBeDefined();
      expect(response.user.username).toBe('manager');
      expect(response.user.role).toBe('manager');
      expect(response.user.permissions).toContain('dashboard');
      expect(response.user.permissions).not.toContain('admin');
    });

    it('should successfully login with valid store credentials', async () => {
      const response = await authService.login('store', 'demo123');

      expect(response.success).toBe(true);
      expect(response.token).toBeDefined();
      expect(response.user.username).toBe('store');
      expect(response.user.role).toBe('store');
      expect(response.user.permissions).toContain('inventory');
      expect(response.user.permissions).not.toContain('production');
    });

    it('should fail with invalid credentials', async () => {
      await expect(authService.login('admin', 'wrongpassword')).rejects.toThrow('Invalid credentials');
    });

    it('should fail with non-existent user', async () => {
      await expect(authService.login('nonexistent', 'demo123')).rejects.toThrow('Invalid credentials');
    });

    it('should store authentication data in localStorage', async () => {
      await authService.login('admin', 'demo123');

      expect(storageService.getAuthToken()).not.toBeNull();
      expect(storageService.getAuthUsername()).toBe('admin');
      expect(storageService.getAuthPermissions()).toBeTruthy();
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when not logged in', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('should return true when logged in', async () => {
      await authService.login('admin', 'demo123');
      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false after logout', async () => {
      await authService.login('admin', 'demo123');
      storageService.clearAuthData(); // Simulate logout without redirect
      expect(authService.isAuthenticated()).toBe(false);
    });
  });

  describe('getPermissions', () => {
    it('should return empty array when not logged in', () => {
      expect(authService.getPermissions()).toEqual([]);
    });

    it('should return admin permissions for admin user', async () => {
      await authService.login('admin', 'demo123');
      const permissions = authService.getPermissions();

      expect(permissions).toContain('admin');
      expect(permissions).toContain('dashboard');
      expect(permissions).toContain('inventory');
    });

    it('should return manager permissions for manager user', async () => {
      await authService.login('manager', 'demo123');
      const permissions = authService.getPermissions();

      expect(permissions).toContain('dashboard');
      expect(permissions).toContain('production');
      expect(permissions).not.toContain('admin');
      expect(permissions).not.toContain('users');
    });

    it('should return store permissions for store user', async () => {
      await authService.login('store', 'demo123');
      const permissions = authService.getPermissions();

      expect(permissions).toContain('inventory');
      expect(permissions).toContain('grn');
      expect(permissions).not.toContain('production');
      expect(permissions).not.toContain('admin');
    });
  });

  describe('hasPermission', () => {
    it('should return false when not logged in', () => {
      expect(authService.hasPermission('dashboard')).toBe(false);
    });

    it('should return true for admin permissions as admin', async () => {
      await authService.login('admin', 'demo123');
      expect(authService.hasPermission('admin')).toBe(true);
      expect(authService.hasPermission('dashboard')).toBe(true);
      expect(authService.hasPermission('production')).toBe(true);
    });

    it('should return true for allowed permissions as manager', async () => {
      await authService.login('manager', 'demo123');
      expect(authService.hasPermission('dashboard')).toBe(true);
      expect(authService.hasPermission('production')).toBe(true);
    });

    it('should return false for disallowed permissions as manager', async () => {
      await authService.login('manager', 'demo123');
      expect(authService.hasPermission('admin')).toBe(false);
      expect(authService.hasPermission('users')).toBe(false);
    });

    it('should return true for allowed permissions as store', async () => {
      await authService.login('store', 'demo123');
      expect(authService.hasPermission('inventory')).toBe(true);
      expect(authService.hasPermission('grn')).toBe(true);
    });

    it('should return false for disallowed permissions as store', async () => {
      await authService.login('store', 'demo123');
      expect(authService.hasPermission('production')).toBe(false);
      expect(authService.hasPermission('admin')).toBe(false);
    });
  });

  describe('isAdmin', () => {
    it('should return false when not logged in', () => {
      expect(authService.isAdmin()).toBe(false);
    });

    it('should return true for admin user', async () => {
      await authService.login('admin', 'demo123');
      expect(authService.isAdmin()).toBe(true);
    });

    it('should return false for manager user', async () => {
      await authService.login('manager', 'demo123');
      expect(authService.isAdmin()).toBe(false);
    });

    it('should return false for store user', async () => {
      await authService.login('store', 'demo123');
      expect(authService.isAdmin()).toBe(false);
    });
  });

  describe('restoreSession', () => {
    it('should return false when no session exists', () => {
      expect(authService.restoreSession()).toBe(false);
    });

    it('should return true and restore session after login', async () => {
      await authService.login('admin', 'demo123');
      
      // Simulate page reload by creating new instance
      expect(authService.restoreSession()).toBe(true);
      expect(authService.getUsername()).toBe('admin');
      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should clear invalid session', () => {
      // Set invalid token
      storageService.setAuthToken('invalid.token.here');
      storageService.setAuthUsername('admin');

      expect(authService.restoreSession()).toBe(false);
      expect(authService.getToken()).toBeNull();
    });
  });
});
