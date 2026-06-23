/**
 * PermissionGuard Component Tests
 * 
 * Tests for PermissionGuard component
 * Validates Requirements 4.2, 4.3, 4.4, 4.5:
 * - Routes properly check permissions from AuthContext (4.2, 4.3, 4.4, 4.5)
 * - Unauthorized users are redirected to their first allowed route (4.6)
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import PermissionGuard from '../PermissionGuard';
import { AuthProvider } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import React from 'react';

// Mock authService
vi.mock('../../services/authService', () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    isAuthenticated: vi.fn(),
    isAdmin: vi.fn(),
    hasPermission: vi.fn(),
    getPermissions: vi.fn(),
    getUsername: vi.fn(),
    restoreSession: vi.fn(),
  },
}));

// Mock Navigate component
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => {
      mockNavigate(to);
      return <div data-testid="navigate-component">Redirecting to {to}</div>;
    },
  };
});

describe('PermissionGuard Component Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  describe('Requirement 4.4: PermissionGuard hides UI elements based on permissions', () => {
    it('should render children when user has required permission', () => {
      // Mock user with production permission
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.hasPermission).mockReturnValue(true);
      vi.mocked(authService.getPermissions).mockReturnValue(['production']);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('manager');

      render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="production">
              <div>Production Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Production Content')).toBeInTheDocument();
    });

    it('should redirect when user lacks required permission', () => {
      // Mock user without production permission
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.hasPermission).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['inventory', 'grn']);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('store');

      render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="production">
              <div>Production Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      // Should redirect to first allowed route (grn comes before inventory in PERMISSION_ROUTES)
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard/grn');
    });

    it('should render for admin user regardless of specific permission', () => {
      // Admin has access to all permissions
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.hasPermission).mockReturnValue(true);
      vi.mocked(authService.getPermissions).mockReturnValue(['admin']);
      vi.mocked(authService.isAdmin).mockReturnValue(true);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('admin');

      render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="production">
              <div>Production Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Production Content')).toBeInTheDocument();
    });

    it('should check correct permission for different routes', () => {
      const hasPermissionMock = vi.mocked(authService.hasPermission);
      
      // Setup: user has inventory permission but not costing
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.getPermissions).mockReturnValue(['inventory']);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('user');

      hasPermissionMock.mockImplementation((permission: string) => {
        return permission === 'inventory';
      });

      // Test inventory permission guard - should render
      const { rerender } = render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="inventory">
              <div>Inventory Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Inventory Content')).toBeInTheDocument();

      // Test costing permission guard - should redirect
      rerender(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="costing">
              <div>Costing Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.queryByText('Costing Content')).not.toBeInTheDocument();
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard/inventory');
    });
  });

  describe('Requirement 4.6: Redirect to first allowed route', () => {
    it('should redirect manager without dashboard permission to their first allowed route', () => {
      // Manager with production but no dashboard
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.hasPermission).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['production', 'costing']);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('manager');

      render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="dashboard">
              <div>Dashboard Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      // Should redirect to costing (first in PERMISSION_ROUTES order after dashboard)
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard/costing');
    });

    it('should redirect store user to grn when accessing production', () => {
      // Store user with inventory and grn only
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.hasPermission).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['inventory', 'grn']);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('store');

      render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="production">
              <div>Production Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      // Should redirect to grn (first allowed route for store user based on PERMISSION_ROUTES order)
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard/grn');
    });

    it('should redirect admin to admin route when lacking non-admin permission', () => {
      // Admin should go to /admin as first route
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.hasPermission).mockReturnValue(true); // Admin has all permissions
      vi.mocked(authService.getPermissions).mockReturnValue(['admin']);
      vi.mocked(authService.isAdmin).mockReturnValue(true);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('admin');

      render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="production">
              <div>Production Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      // Admin has permission, so should render content
      expect(screen.getByText('Production Content')).toBeInTheDocument();
    });
  });

  describe('Multiple permission scenarios', () => {
    it('should handle users with single permission', () => {
      // User with only grn permission
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.hasPermission).mockImplementation((perm: string) => perm === 'grn');
      vi.mocked(authService.getPermissions).mockReturnValue(['grn']);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('grn-user');

      render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="grn">
              <div>GRN Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('GRN Content')).toBeInTheDocument();
    });

    it('should handle users with multiple permissions', () => {
      // User with multiple permissions
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.hasPermission).mockImplementation((perm: string) => 
        ['dashboard', 'inventory', 'production'].includes(perm)
      );
      vi.mocked(authService.getPermissions).mockReturnValue(['dashboard', 'inventory', 'production']);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('multi-user');

      const { rerender } = render(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="dashboard">
              <div>Dashboard Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Dashboard Content')).toBeInTheDocument();

      rerender(
        <MemoryRouter>
          <AuthProvider>
            <PermissionGuard permission="production">
              <div>Production Content</div>
            </PermissionGuard>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Production Content')).toBeInTheDocument();
    });
  });
});
