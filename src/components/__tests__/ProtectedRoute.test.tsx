/**
 * ProtectedRoute Component Tests
 * 
 * Tests for ProtectedRoute component
 * Validates Requirements 4.2, 4.3:
 * - Enforces role-based access control (4.2)
 * - Redirects unauthenticated users to login (4.2)
 * - Redirects non-admin users from admin routes (4.3)
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProtectedRoute from '../ProtectedRoute';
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
    useLocation: () => ({ pathname: '/dashboard' }),
  };
});

describe('ProtectedRoute Component Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  describe('Requirement 4.2: Enforce role-based access control', () => {
    it('should render children for authenticated users', () => {
      // Mock authenticated user
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['dashboard']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('user');

      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute>
              <div>Protected Content</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should redirect unauthenticated users to login', () => {
      // Mock unauthenticated user
      vi.mocked(authService.isAuthenticated).mockReturnValue(false);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue([]);
      vi.mocked(authService.restoreSession).mockReturnValue(false);
      vi.mocked(authService.getUsername).mockReturnValue(null);

      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute>
              <div>Protected Content</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('should allow admin users to access admin routes', () => {
      // Mock admin user
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(true);
      vi.mocked(authService.getPermissions).mockReturnValue(['admin']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('admin');

      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute requireAdmin={true}>
              <div>Admin Content</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Admin Content')).toBeInTheDocument();
    });

    it('should redirect non-admin users from admin routes to their first allowed route', () => {
      // Mock non-admin user
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['dashboard', 'production']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('manager');

      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute requireAdmin={true}>
              <div>Admin Content</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      // Should redirect to dashboard (first allowed route in PERMISSION_ROUTES order)
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  describe('Requirement 4.3: Admin route restrictions', () => {
    it('should allow admin to access admin-only content', () => {
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(true);
      vi.mocked(authService.getPermissions).mockReturnValue(['admin']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('admin');

      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute requireAdmin={true}>
              <div>Admin Panel</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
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
            <ProtectedRoute requireAdmin={true}>
              <div>Admin Panel</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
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
            <ProtectedRoute requireAdmin={true}>
              <div>Admin Panel</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
      // grn comes before inventory in PERMISSION_ROUTES order
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard/grn');
    });
  });

  describe('Different user role scenarios', () => {
    it('should handle manager accessing regular protected route', () => {
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['dashboard', 'production']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('manager');

      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute>
              <div>Regular Protected Content</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Regular Protected Content')).toBeInTheDocument();
    });

    it('should handle store user accessing regular protected route', () => {
      vi.mocked(authService.isAuthenticated).mockReturnValue(true);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue(['inventory', 'grn']);
      vi.mocked(authService.restoreSession).mockReturnValue(true);
      vi.mocked(authService.getUsername).mockReturnValue('store');

      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute>
              <div>Regular Protected Content</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(screen.getByText('Regular Protected Content')).toBeInTheDocument();
    });

    it('should redirect unauthenticated user regardless of route type', () => {
      vi.mocked(authService.isAuthenticated).mockReturnValue(false);
      vi.mocked(authService.isAdmin).mockReturnValue(false);
      vi.mocked(authService.getPermissions).mockReturnValue([]);
      vi.mocked(authService.restoreSession).mockReturnValue(false);
      vi.mocked(authService.getUsername).mockReturnValue(null);

      const { rerender } = render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute>
              <div>Regular Protected Content</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(mockNavigate).toHaveBeenCalledWith('/login');

      mockNavigate.mockClear();

      rerender(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute requireAdmin={true}>
              <div>Admin Content</div>
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );

      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });
});
