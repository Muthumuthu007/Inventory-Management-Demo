import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

interface AuthUser {
  username: string;
  isAuthenticated: boolean;
  isAdmin: boolean;
  permissions: string[];
}

interface AuthContextType {
  user: AuthUser;
  isAuthenticated: boolean;
  isAdmin: boolean;
  permissions: string[];
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser>({
    username: '',
    isAuthenticated: false,
    isAdmin: false,
    permissions: []
  });

  useEffect(() => {
    // Initialize state from authService on mount
    // Restore session from localStorage if available
    const sessionRestored = authService.restoreSession();

    if (sessionRestored) {
      const username = authService.getUsername();
      setUser({
        username: username || '',
        isAuthenticated: true,
        isAdmin: authService.isAdmin(),
        permissions: authService.getPermissions()
      });
    }
  }, []);

  const login = async (username: string, password: string) => {
    // Call modified authService which validates credentials client-side
    // and stores session in localStorage
    const response = await authService.login(username, password);
    
    // Update context state after successful login
    setUser({
      username: response.user.username,
      isAuthenticated: true,
      isAdmin: authService.isAdmin(),
      permissions: authService.getPermissions()
    });
  };

  const logout = async () => {
    // Call authService logout which clears localStorage
    await authService.logout();
    
    // Update context state
    setUser({
      username: '',
      isAuthenticated: false,
      isAdmin: false,
      permissions: []
    });
  };

  const hasPermission = (permission: string) => {
    return user.permissions.includes(permission) || user.permissions.includes('admin');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: user.isAuthenticated,
      isAdmin: user.isAdmin,
      permissions: user.permissions,
      login,
      logout,
      hasPermission
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};