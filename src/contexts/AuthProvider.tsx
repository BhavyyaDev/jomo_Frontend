import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import type { AuthContextType, AuthState, User } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

// AuthProvider that uses Auth0 hooks (assumes Auth0Provider is already set up)
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const {
    user: auth0User,
    isAuthenticated: auth0IsAuthenticated,
    isLoading: auth0IsLoading,
    error: auth0Error,
    loginWithRedirect,
    logout: auth0Logout,
  } = useAuth0();

  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    error: null,
  });

  // Transform Auth0 user to our User type
  const transformAuth0User = (auth0User: any): User | null => {
    if (!auth0User) return null;

    return {
      id: auth0User.sub || '',
      email: auth0User.email || '',
      name: auth0User.name || auth0User.email || '',
      avatar: auth0User.picture,
      role: auth0User['https://jomobit.com/roles']?.[0] || 'user',
      createdAt: new Date(auth0User.created_at || Date.now()),
      lastLoginAt: new Date(auth0User.last_login || Date.now()),
    };
  };

  // Update auth state when Auth0 state changes
  useEffect(() => {
    setAuthState({
      user: transformAuth0User(auth0User),
      isLoading: auth0IsLoading,
      isAuthenticated: auth0IsAuthenticated,
      error: auth0Error?.message || null,
    });
  }, [auth0User, auth0IsAuthenticated, auth0IsLoading, auth0Error]);

  const login = () => {
    loginWithRedirect();
  };

  const logout = () => {
    auth0Logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  };

  const clearError = () => {
    setAuthState(prev => ({ ...prev, error: null }));
  };

  const contextValue: AuthContextType = {
    ...authState,
    login,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};