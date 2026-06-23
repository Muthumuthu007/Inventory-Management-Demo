/**
 * Authentication Service - Demo Mode
 * 
 * This service provides frontend-only authentication for the demo application.
 * It validates credentials against mock users, generates JWT tokens, and manages
 * user sessions in localStorage.
 * 
 * Key Features:
 * - Client-side credential validation (no API calls)
 * - Mock JWT token generation with role and permissions
 * - Session persistence in localStorage via storageService
 * - Session restoration on page load
 * - Role-based access control (RBAC)
 * 
 * Usage:
 *   import { authService } from '@/services/authService';
 *   
 *   // Login
 *   const response = await authService.login('admin', 'demo123');
 *   
 *   // Check authentication
 *   if (authService.isAuthenticated()) {
 *     // User is logged in
 *   }
 *   
 *   // Logout
 *   authService.logout();
 */

import { validateCredentials } from './mockData/users';
import { storageService } from './storageService';
import { DemoUser, LoginResponse, Permission } from '@/types/mockData';
import { simulateDelay } from './mockData';

/**
 * Generate a mock JWT token
 * 
 * This creates a simple base64-encoded token that mimics a JWT structure.
 * It contains header, payload with user info, and a fake signature.
 * 
 * @param user - Demo user
 * @returns Mock JWT token string
 */
const generateMockJWT = (user: DemoUser): string => {
  // JWT header
  const header = {
    alg: 'HS256',
    typ: 'JWT',
  };

  // JWT payload with user information and expiration
  const payload = {
    sub: user.id,
    username: user.username,
    role: user.role,
    permissions: user.permissions,
    iat: Math.floor(Date.now() / 1000), // Issued at
    exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60), // Expires in 7 days
  };

  // Base64 encode header and payload
  const encodedHeader = btoa(JSON.stringify(header));
  const encodedPayload = btoa(JSON.stringify(payload));

  // Generate a fake signature (just random string in demo)
  const signature = btoa(Math.random().toString(36).substring(2, 15));

  // Return JWT format: header.payload.signature
  return `${encodedHeader}.${encodedPayload}.${signature}`;
};

/**
 * Decode a mock JWT token
 * 
 * @param token - JWT token string
 * @returns Decoded payload or null if invalid
 */
const decodeMockJWT = (token: string): any | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    // Decode the payload (second part)
    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch (error) {
    console.error('[AuthService] Failed to decode token:', error);
    return null;
  }
};

/**
 * Authentication Service
 * 
 * Provides methods for authentication, session management, and permission checking
 */
export const authService = {
  /**
   * Login with username and password
   * 
   * Validates credentials against mock users and creates a session.
   * No API calls are made - all validation happens client-side.
   * 
   * @param username - Username
   * @param password - Password
   * @returns Login response with token and user info
   * @throws Error if credentials are invalid
   */
  login: async (username: string, password: string): Promise<LoginResponse> => {
    // Simulate network delay for realistic UX
    await simulateDelay();

    // Validate credentials against mock users
    const user = validateCredentials(username, password);

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Generate mock JWT token
    const token = generateMockJWT(user);

    // Store authentication session in localStorage
    storageService.setAuthToken(token);
    storageService.setAuthUsername(user.username);
    storageService.setAuthPermissions(user.permissions);
    storageService.setAuthUser(user);
    storageService.set('demo_auth_role', user.role);

    return {
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions,
        fullName: user.fullName,
      },
      message: 'Login successful',
    };
  },

  /**
   * Login with credentials object (alternative interface)
   * 
   * @param credentials - Object containing username and optional password
   * @returns Login response
   */
  loginWithCredentials: async (credentials: { username: string; password?: string }): Promise<LoginResponse> => {
    const password = credentials.password || '';
    return authService.login(credentials.username, password);
  },

  /**
   * Logout the current user
   * 
   * Clears authentication session from localStorage and redirects to login.
   */
  logout: async () => {
    // Simulate network delay
    await simulateDelay(50, 100);

    // Clear authentication data
    storageService.clearAuthData();

    // Redirect to login page
    window.location.href = '/login';
  },

  /**
   * Set authentication session
   * 
   * Stores token, username, and permissions in localStorage.
   * Used for session restoration and by the login method.
   * 
   * @param token - JWT token
   * @param username - Username
   * @param permissions - Array of permissions (optional)
   */
  setAuthSession: (token: string, username: string, permissions?: string[]) => {
    storageService.setAuthToken(token);
    storageService.setAuthUsername(username);

    let finalPermissions: Permission[] = [];

    if (permissions && Array.isArray(permissions) && permissions.length > 0) {
      finalPermissions = permissions as Permission[];
    } else {
      // Try to extract permissions from token
      const payload = decodeMockJWT(token);
      if (payload && payload.permissions) {
        finalPermissions = payload.permissions;
      }
    }

    storageService.setAuthPermissions(finalPermissions);

    // Set role for backward compatibility
    if (finalPermissions.includes('admin')) {
      storageService.set('demo_auth_role', 'admin');
    } else if (finalPermissions.includes('production')) {
      storageService.set('demo_auth_role', 'manager');
    } else if (finalPermissions.includes('grn')) {
      storageService.set('demo_auth_role', 'store');
    } else {
      storageService.set('demo_auth_role', 'user');
    }
  },

  /**
   * Clear authentication session
   * 
   * Removes all auth-related data from localStorage.
   */
  clearAuthSession: () => {
    storageService.clearAuthData();
  },

  /**
   * Get authentication token
   * 
   * @returns Token string or null if not authenticated
   */
  getToken: (): string | null => {
    return storageService.getAuthToken();
  },

  /**
   * Get user role
   * 
   * @returns Role string or null if not authenticated
   */
  getRole: (): string | null => {
    return storageService.get<string>('demo_auth_role');
  },

  /**
   * Get authenticated username
   * 
   * @returns Username or null if not authenticated
   */
  getUsername: (): string | null => {
    return storageService.getAuthUsername();
  },

  /**
   * Get user permissions
   * 
   * @returns Array of permission strings
   */
  getPermissions: (): string[] => {
    return storageService.getAuthPermissions() || [];
  },

  /**
   * Get authenticated user object
   * 
   * @returns DemoUser or null if not authenticated
   */
  getUser: (): DemoUser | null => {
    return storageService.getAuthUser();
  },

  /**
   * Check if user is authenticated
   * 
   * Validates that a token exists and hasn't expired.
   * 
   * @returns True if authenticated, false otherwise
   */
  isAuthenticated: (): boolean => {
    const token = storageService.getAuthToken();
    if (!token) {
      return false;
    }

    // Decode token and check expiration
    const payload = decodeMockJWT(token);
    if (!payload) {
      authService.clearAuthSession();
      return false;
    }

    // Check if token has expired
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      authService.clearAuthSession();
      return false;
    }

    return true;
  },

  /**
   * Check if user is an admin
   * 
   * @returns True if user has admin permission
   */
  isAdmin: (): boolean => {
    const permissions = authService.getPermissions();
    return permissions.includes('admin');
  },

  /**
   * Check if user has a specific permission
   * 
   * Admin users have access to all permissions.
   * 
   * @param permission - Permission to check
   * @returns True if user has the permission
   */
  hasPermission: (permission: string): boolean => {
    const permissions = authService.getPermissions();
    return permissions.includes(permission) || permissions.includes('admin');
  },

  /**
   * Restore session on page load
   * 
   * Called during app initialization to restore user session from localStorage.
   * 
   * @returns True if session was restored, false otherwise
   */
  restoreSession: (): boolean => {
    const token = storageService.getAuthToken();
    const username = storageService.getAuthUsername();

    if (token && username && authService.isAuthenticated()) {
      return true;
    }

    // Session invalid or expired
    authService.clearAuthSession();
    return false;
  },
};

/**
 * Export for backward compatibility with existing code
 * that imports from utils/authService
 */
export default authService;
