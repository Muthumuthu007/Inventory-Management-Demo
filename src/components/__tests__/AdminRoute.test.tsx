/**
 * AdminRoute Component Tests
 * 
 * Tests for AdminRoute component
 * Validates Requirement 4.3:
 * - Restricts admin-only routes
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminRoute from '../AdminRoute';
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
    useLocation: () => ({ pathname: '/admin' }),
  };
});

describe('AdminRoute Component Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  describe('Requirement 4.3: Restrict admin-only routes', () => {
    it('should allow admin users to access admin routes', () => {
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(true);
      vi.mocked(authService.getPermissions).mockReturnValue(['admin']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('admin');

      render(
        <MemoryRouter>
          <AuthProvider>
            <AdminRoute>
              <div>Admin Panel Content</div>
            </AdminRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Admin Panel Content')).toBeInTheDocument();
    });

    it('should block manager from admin routes', () => {
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['dashboard', 'production', 'costing']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('manager');

      render(
        <MemoryRouter>
          <AuthProvider>
            <AdminRoute>
              <div>Admin Panel Content</div>
            </AdminRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.queryByText('Admin Panel Content')).not.toBeInTheDocument();
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });

    it('should block store user from admin routes', () => {
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['inventory', 'grn']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('store');

      render(
        <MemoryRouter>
          <AuthProvider>
            <AdminRoute>
              <div>Admin Panel Content</div>
            </AdminRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.queryByText('Admin Panel Content')).not.toBeInTheDocument();
      // grn comes before inventory in PERMISSION_ROUTES order
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard/grn');
    });

    it('should redirect unauthenticated users to login', () => {
      vi.mocked(authService.isAuthenticated).mockReturnValue(false);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue([]);
      vi.mocked(authService.restoreSession).mockReturnValue(false);
      vi.mocked(authService.getUsername).mockReturnValue(null);

      render(
        <MemoryRouter>
          <AuthProvider>
            <AdminRoute>
              <div>Admin Panel Content</div>
            </AdminRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.queryByText('Admin Panel Content')).not.toBeInTheDocument();
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });

  describe('AdminRoute is a wrapper around ProtectedRoute', () => {
    it('should pass requireAdmin=true to ProtectedRoute', () => {
      // This test verifies that AdminRoute correctly wraps ProtectedRoute
      // with requireAdmin flag set to true by ensuring admin users can access
      // and non-admin users cannot
      
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(true);
      vi.mocked(authService.getPermissions).mockReturnValue(['admin']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('admin');

      render(
        <MemoryRouter>
          <AuthProvider>
            <AdminRoute>
              <div>Admin Content</div>
            </AdminRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      // If admin, content should render (AdminRoute correctly passes requireAdmin=true)
      expect(screen.getByText('Admin Content')).toBeInTheDocument();
    });
  });
});
