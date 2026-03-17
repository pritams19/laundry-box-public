import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '@/lib/api/auth.service';
import { tokenManager } from '@/lib/api/client';
import { UserRole } from '@/lib/api/types';

// User type matching backend response
interface User {
  id: string;
  username: string;
  role: UserRole;
  fullName?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
  isStaff: boolean;
  role: UserRole | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in on mount
  useEffect(() => {
    const token = tokenManager.getToken();
    
    if (token) {
      // Token exists, try to decode and set user
      try {
        // Decode JWT to get user info (basic implementation)
        const parts = token.split('.');
        if (parts.length !== 3) {
          throw new Error('Invalid token format');
        }
        
        const payload = JSON.parse(atob(parts[1]));
        
        setUser({
          id: payload.sub,
          username: payload.username,
          role: payload.role as UserRole,
          fullName: payload.fullName,
        });
      } catch (error) {
        // Invalid token, clear it
        tokenManager.removeToken();
        setUser(null);
      }
    }
    
    setLoading(false);
  }, []);

  const signIn = async (username: string, password: string) => {
    try {
      const authResponse = await authService.login({ username, password });
      
      // Set user from response
      setUser(authResponse.user);
      
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await authService.logout();
    setUser(null);
  };

  const value = {
    user,
    loading,
    signIn,
    signOut,
    isAdmin: user?.role === 'admin',
    isStaff: user?.role === 'staff',
    role: user?.role || null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
