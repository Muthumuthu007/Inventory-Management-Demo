/**
 * AuthContext Integration Tests
 * 
 * Tests for AuthContext using modified authService
 * Validates Requirements 3.1, 3.5, 3.6:
 * - Frontend-only authentication (3.1)
 * - Session persistence in localStorage (3.5)
 * - Session restoration across browser refreshes (3.6)
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';
import { storageService } from '../../services/storageService';
import React from 'react';

// Mock window.location
const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

describe('AuthContext Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockClear();
    // Prevent actual navigation during logout
    delete (window as any).location;
    (window as any).location = { href: '' };
  });

  describe('Requirement 3.1: Frontend-only authentication', () => {
    it('should authenticate admin user without API calls', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('admin', 'demo123');
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user.username).toBe('admin');
      expect(result.current.isAdmin).toBe(true);
      expect(result.current.permissions).toContain('admin');
    });

    it('should authenticate manager user with correct permissions', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('manager', 'demo123');
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user.username).toBe('manager');
      expect(result.current.isAdmin).toBe(false);
      expect(result.current.permissions).toContain('dashboard');
      expect(result.current.permissions).toContain('production');
      expect(result.current.permissions).not.toContain('admin');
    });

    it('should authenticate store user with limited permissions', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('store', 'demo123');
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user.username).toBe('store');
      expect(result.current.isAdmin).toBe(false);
      expect(result.current.permissions).toContain('inventory');
      expect(result.current.permissions).toContain('grn');
      expect(result.current.permissions).not.toContain('production');
      expect(result.current.permissions).not.toContain('admin');
    });

    it('should reject invalid credentials', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await expect(
        act(async () => {
          await result.current.login('admin', 'wrongpassword');
        })
      ).rejects.toThrow('Invalid credentials');

      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should reject non-existent user', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await expect(
        act(async () => {
          await result.current.login('nonexistent', 'demo123');
        })
      ).rejects.toThrow('Invalid credentials');

      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('Requirement 3.5: Session persistence in localStorage', () => {
    it('should store authentication token in localStorage on login', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('admin', 'demo123');
      });

      // Verify data is stored in localStorage
      const token = storageService.getAuthToken();
      const username = storageService.getAuthUsername();
      const permissions = storageService.getAuthPermissions();

      expect(token).not.toBeNull();
      expect(username).toBe('admin');
      expect(permissions).toContain('admin');
    });

    it('should store different user sessions correctly', async () => {
      // Login as manager
      const wrapper1 = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result: result1 } = renderHook(() => useAuth(), { wrapper: wrapper1 });

      await act(async () => {
        await result1.current.login('manager', 'demo123');
      });

      expect(storageService.getAuthUsername()).toBe('manager');
      const managerPermissions = storageService.getAuthPermissions();
      expect(managerPermissions).toContain('dashboard');
      expect(managerPermissions).not.toContain('admin');

      // Clear and login as store
      localStorage.clear();

      const wrapper2 = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result: result2 } = renderHook(() => useAuth(), { wrapper: wrapper2 });

      await act(async () => {
        await result2.current.login('store', 'demo123');
      });

      expect(storageService.getAuthUsername()).toBe('store');
      const storePermissions = storageService.getAuthPermissions();
      expect(storePermissions).toContain('inventory');
      expect(storePermissions).not.toContain('dashboard');
    });

    it('should clear localStorage on logout', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('admin', 'demo123');
      });

      expect(storageService.getAuthToken()).not.toBeNull();

      await act(async () => {
        await result.current.logout();
      });

      // Wait for logout to complete
      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(false);
      });

      expect(storageService.getAuthToken()).toBeNull();
      expect(storageService.getAuthUsername()).toBeNull();
    });
  });

  describe('Requirement 3.6: Session restoration across browser refreshes', () => {
    it('should restore valid session on mount', async () => {
      // First, login and store session
      const wrapper1 = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result: result1 } = renderHook(() => useAuth(), { wrapper: wrapper1 });

      await act(async () => {
        await result1.current.login('admin', 'demo123');
      });

      expect(result1.current.isAuthenticated).toBe(true);

      // Simulate page refresh by creating new AuthProvider instance
      // (localStorage persists)
      const wrapper2 = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result: result2 } = renderHook(() => useAuth(), { wrapper: wrapper2 });

      // Session should be automatically restored
      await waitFor(() => {
        expect(result2.current.isAuthenticated).toBe(true);
        expect(result2.current.user.username).toBe('admin');
        expect(result2.current.isAdmin).toBe(true);
      });
    });

    it('should restore manager session with correct permissions', async () => {
      // First, login as manager
      const wrapper1 = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result: result1 } = renderHook(() => useAuth(), { wrapper: wrapper1 });

      await act(async () => {
        await result1.current.login('manager', 'demo123');
      });

      // Simulate page refresh
      const wrapper2 = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result: result2 } = renderHook(() => useAuth(), { wrapper: wrapper2 });

      // Session should be restored with manager permissions
      await waitFor(() => {
        expect(result2.current.isAuthenticated).toBe(true);
        expect(result2.current.user.username).toBe('manager');
        expect(result2.current.isAdmin).toBe(false);
        expect(result2.current.permissions).toContain('production');
      });
    });

    it('should not restore session when localStorage is empty', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      // No session should be restored
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user.username).toBe('');
      expect(result.current.permissions).toEqual([]);
    });

    it('should not restore invalid session', async () => {
      // Set invalid token directly in localStorage
      storageService.setAuthToken('invalid.token.format');
      storageService.setAuthUsername('admin');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      // Session should not be restored due to invalid token
      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(false);
      });
    });
  });

  describe('Permission checking', () => {
    it('should correctly check permissions for admin user', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('admin', 'demo123');
      });

      // Admin should have access to all permissions
      expect(result.current.hasPermission('admin')).toBe(true);
      expect(result.current.hasPermission('dashboard')).toBe(true);
      expect(result.current.hasPermission('production')).toBe(true);
      expect(result.current.hasPermission('inventory')).toBe(true);
      expect(result.current.hasPermission('grn')).toBe(true);
    });

    it('should correctly check permissions for manager user', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('manager', 'demo123');
      });

      // Manager should have limited permissions
      expect(result.current.hasPermission('dashboard')).toBe(true);
      expect(result.current.hasPermission('production')).toBe(true);
      expect(result.current.hasPermission('admin')).toBe(false);
      expect(result.current.hasPermission('users')).toBe(false);
    });

    it('should correctly check permissions for store user', async () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('store', 'demo123');
      });

      // Store should have very limited permissions
      expect(result.current.hasPermission('inventory')).toBe(true);
      expect(result.current.hasPermission('grn')).toBe(true);
      expect(result.current.hasPermission('production')).toBe(false);
      expect(result.current.hasPermission('dashboard')).toBe(false);
      expect(result.current.hasPermission('admin')).toBe(false);
    });
  });
});
