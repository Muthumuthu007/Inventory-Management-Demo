/**
 * Unit Tests - Mock API Authentication Methods
 * 
 * Tests for the login and logout methods in mockApi service
 * 
 * Test Coverage:
 * - Successful login with valid credentials
 * - Failed login with invalid credentials
 * - JWT token generation and storage
 * - User session storage
 * - Logout functionality
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockApi } from '../mockApi';
import { storageService } from '../storageService';

describe('MockApi Authentication Methods', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    storageService.clear();
  });

  describe('login', () => {
    it('should authenticate admin user with valid credentials', async () => {
      const response = await mockApi.login('admin', 'demo123');

      expect(response.success).toBe(true);
      expect(response.token).toBeTruthy();
      expect(response.token).toContain('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
      expect(response.user.username).toBe('admin');
      expect(response.user.role).toBe('admin');
      expect(response.user.permissions).toContain('admin');
      expect(response.user.permissions).toContain('dashboard');
      expect(response.user.fullName).toBe('Admin User');
      expect(response.message).toBe('Login successful');
    });

    it('should authenticate manager user with valid credentials', async () => {
      const response = await mockApi.login('manager', 'demo123');

      expect(response.success).toBe(true);
      expect(response.token).toBeTruthy();
      expect(response.user.username).toBe('manager');
      expect(response.user.role).toBe('manager');
      expect(response.user.permissions).toContain('dashboard');
      expect(response.user.permissions).toContain('production');
      expect(response.user.permissions).not.toContain('admin');
      expect(response.user.fullName).toBe('Manager User');
    });

    it('should authenticate store user with valid credentials', async () => {
      const response = await mockApi.login('store', 'demo123');

      expect(response.success).toBe(true);
      expect(response.token).toBeTruthy();
      expect(response.user.username).toBe('store');
      expect(response.user.role).toBe('store');
      expect(response.user.permissions).toContain('inventory');
      expect(response.user.permissions).toContain('grn');
      expect(response.user.permissions).not.toContain('dashboard');
      expect(response.user.fullName).toBe('Store User');
    });

    it('should fail authentication with invalid username', async () => {
      const response = await mockApi.login('invaliduser', 'demo123');

      expect(response.success).toBe(false);
      expect(response.token).toBe('');
      expect(response.user.username).toBe('');
      expect(response.message).toBe('Invalid credentials');
    });

    it('should fail authentication with invalid password', async () => {
      const response = await mockApi.login('admin', 'wrongpassword');

      expect(response.success).toBe(false);
      expect(response.token).toBe('');
      expect(response.message).toBe('Invalid credentials');
    });

    it('should store auth token in localStorage on successful login', async () => {
      await mockApi.login('admin', 'demo123');

      const storedToken = storageService.getAuthToken();
      expect(storedToken).toBeTruthy();
      expect(storedToken).toContain('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
    });

    it('should store username in localStorage on successful login', async () => {
      await mockApi.login('admin', 'demo123');

      const storedUsername = storageService.getAuthUsername();
      expect(storedUsername).toBe('admin');
    });

    it('should store permissions in localStorage on successful login', async () => {
      await mockApi.login('manager', 'demo123');

      const storedPermissions = storageService.getAuthPermissions();
      expect(storedPermissions).toBeTruthy();
      expect(storedPermissions).toContain('dashboard');
      expect(storedPermissions).toContain('production');
    });

    it('should store user object in localStorage on successful login', async () => {
      await mockApi.login('admin', 'demo123');

      const storedUser = storageService.getAuthUser();
      expect(storedUser).toBeTruthy();
      expect(storedUser?.username).toBe('admin');
      expect(storedUser?.role).toBe('admin');
      expect(storedUser?.fullName).toBe('Admin User');
    });

    it('should generate JWT token with correct payload structure', async () => {
      const response = await mockApi.login('admin', 'demo123');

      // Decode the JWT token payload (second part)
      const tokenParts = response.token.split('.');
      expect(tokenParts).toHaveLength(3);

      const payload = JSON.parse(atob(tokenParts[1]));
      expect(payload.userId).toBeTruthy();
      expect(payload.username).toBe('admin');
      expect(payload.role).toBe('admin');
      expect(payload.permissions).toContain('admin');
      expect(payload.iat).toBeTruthy();
      expect(payload.exp).toBeTruthy();
      expect(payload.exp).toBeGreaterThan(payload.iat);
    });

    it('should not store auth data on failed login', async () => {
      await mockApi.login('invalid', 'invalid');

      expect(storageService.getAuthToken()).toBeNull();
      expect(storageService.getAuthUsername()).toBeNull();
      expect(storageService.getAuthPermissions()).toBeNull();
      expect(storageService.getAuthUser()).toBeNull();
    });
  });

  describe('logout', () => {
    it('should clear auth token from localStorage', async () => {
      // First login
      await mockApi.login('admin', 'demo123');
      expect(storageService.getAuthToken()).toBeTruthy();

      // Then logout
      await mockApi.logout();
      expect(storageService.getAuthToken()).toBeNull();
    });

    it('should clear username from localStorage', async () => {
      await mockApi.login('admin', 'demo123');
      expect(storageService.getAuthUsername()).toBe('admin');

      await mockApi.logout();
      expect(storageService.getAuthUsername()).toBeNull();
    });

    it('should clear permissions from localStorage', async () => {
      await mockApi.login('manager', 'demo123');
      expect(storageService.getAuthPermissions()).toBeTruthy();

      await mockApi.logout();
      expect(storageService.getAuthPermissions()).toBeNull();
    });

    it('should clear user object from localStorage', async () => {
      await mockApi.login('store', 'demo123');
      expect(storageService.getAuthUser()).toBeTruthy();

      await mockApi.logout();
      expect(storageService.getAuthUser()).toBeNull();
    });

    it('should clear all auth data at once', async () => {
      await mockApi.login('admin', 'demo123');

      // Verify data exists
      expect(storageService.getAuthToken()).toBeTruthy();
      expect(storageService.getAuthUsername()).toBeTruthy();
      expect(storageService.getAuthPermissions()).toBeTruthy();
      expect(storageService.getAuthUser()).toBeTruthy();

      // Logout
      await mockApi.logout();

      // Verify all data cleared
      expect(storageService.getAuthToken()).toBeNull();
      expect(storageService.getAuthUsername()).toBeNull();
      expect(storageService.getAuthPermissions()).toBeNull();
      expect(storageService.getAuthUser()).toBeNull();
    });

    it('should not throw error when logging out without being logged in', async () => {
      // Should not throw error
      await expect(mockApi.logout()).resolves.toBeUndefined();
    });
  });

  describe('authentication workflow', () => {
    it('should support login-logout-login cycle', async () => {
      // First login
      const firstLogin = await mockApi.login('admin', 'demo123');
      expect(firstLogin.success).toBe(true);
      expect(storageService.getAuthToken()).toBeTruthy();

      // Logout
      await mockApi.logout();
      expect(storageService.getAuthToken()).toBeNull();

      // Second login
      const secondLogin = await mockApi.login('manager', 'demo123');
      expect(secondLogin.success).toBe(true);
      expect(storageService.getAuthUsername()).toBe('manager');
    });

    it('should overwrite previous session on new login', async () => {
      // First login as admin
      await mockApi.login('admin', 'demo123');
      expect(storageService.getAuthUsername()).toBe('admin');

      // Second login as manager (without logout)
      await mockApi.login('manager', 'demo123');
      expect(storageService.getAuthUsername()).toBe('manager');
      
      const storedUser = storageService.getAuthUser();
      expect(storedUser?.role).toBe('manager');
    });
  });

  describe('integration with requirements', () => {
    it('should satisfy requirement 3.2 - admin login', async () => {
      const response = await mockApi.login('admin', 'demo123');
      expect(response.success).toBe(true);
      expect(response.user.role).toBe('admin');
    });

    it('should satisfy requirement 3.3 - manager login', async () => {
      const response = await mockApi.login('manager', 'demo123');
      expect(response.success).toBe(true);
      expect(response.user.role).toBe('manager');
    });

    it('should satisfy requirement 3.4 - store login', async () => {
      const response = await mockApi.login('store', 'demo123');
      expect(response.success).toBe(true);
      expect(response.user.role).toBe('store');
    });

    it('should satisfy requirement 3.5 - store session in localStorage', async () => {
      await mockApi.login('admin', 'demo123');
      
      expect(storageService.getAuthToken()).toBeTruthy();
      expect(storageService.getAuthUser()).toBeTruthy();
    });

    it('should satisfy requirement 3.7 - invalid credentials error', async () => {
      const response = await mockApi.login('invalid', 'invalid');
      expect(response.success).toBe(false);
      expect(response.message).toBe('Invalid credentials');
    });

    it('should satisfy requirement 3.8 - generate mock JWT token', async () => {
      const response = await mockApi.login('admin', 'demo123');
      expect(response.token).toContain('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
      
      // Verify token structure
      const parts = response.token.split('.');
      expect(parts).toHaveLength(3);
    });
  });
});
