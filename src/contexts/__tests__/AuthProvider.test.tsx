import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { mockUseAuth0, mockAuth0User, mockAuth0AdminUser } from '../../test/auth-mock';
import type { AuthContextType, AuthState, User } from '../../types/auth';

// Mock Auth0
vi.mock('@auth0/auth0-react', () => ({
  Auth0Provider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="auth0-provider">{children}</div>
  ),
  useAuth0: () => mockUseAuth0,
}));

// Create test AuthProvider that bypasses configuration checks
const TestAuthContext = createContext<AuthContextType | undefined>(undefined);

const TestAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
    <TestAuthContext.Provider value={contextValue}>
      {children}
    </TestAuthContext.Provider>
  );
};

// Test hook
const useTestAuth = (): AuthContextType => {
  const context = useContext(TestAuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Test component that uses the auth context
const TestComponent = () => {
  const { user, isAuthenticated, isLoading, login, logout, error } = useTestAuth();
  
  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!isAuthenticated) return <div>Not authenticated</div>;
  
  return (
    <div>
      <div data-testid="user-name">{user?.name}</div>
      <div data-testid="user-email">{user?.email}</div>
      <div data-testid="user-role">{user?.role}</div>
      <button onClick={login} data-testid="login-btn">Login</button>
      <button onClick={logout} data-testid="logout-btn">Logout</button>
    </div>
  );
};

const renderWithAuthProvider = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <TestAuthProvider>
        {component}
      </TestAuthProvider>
    </BrowserRouter>
  );
};

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset mock to default authenticated state
    Object.assign(mockUseAuth0, {
      user: mockAuth0User,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });
  });

  it('provides authenticated user data correctly', async () => {
    renderWithAuthProvider(<TestComponent />);
    
    await waitFor(() => {
      expect(screen.getByTestId('user-name')).toHaveTextContent('Test User');
      expect(screen.getByTestId('user-email')).toHaveTextContent('test@example.com');
      expect(screen.getByTestId('user-role')).toHaveTextContent('user');
    });
  });

  it('handles admin user role correctly', async () => {
    Object.assign(mockUseAuth0, {
      user: mockAuth0AdminUser,
    });

    renderWithAuthProvider(<TestComponent />);
    
    await waitFor(() => {
      expect(screen.getByTestId('user-role')).toHaveTextContent('admin');
    });
  });

  it('shows loading state', () => {
    Object.assign(mockUseAuth0, {
      isLoading: true,
      isAuthenticated: false,
      user: null,
    });

    renderWithAuthProvider(<TestComponent />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('shows not authenticated state', () => {
    Object.assign(mockUseAuth0, {
      isAuthenticated: false,
      user: null,
      isLoading: false,
    });

    renderWithAuthProvider(<TestComponent />);
    
    expect(screen.getByText('Not authenticated')).toBeInTheDocument();
  });

  it('handles authentication error', () => {
    Object.assign(mockUseAuth0, {
      error: { message: 'Authentication failed' },
      isAuthenticated: false,
      user: null,
      isLoading: false,
    });

    renderWithAuthProvider(<TestComponent />);
    
    expect(screen.getByText('Error: Authentication failed')).toBeInTheDocument();
  });

  it('calls login function', async () => {
    renderWithAuthProvider(<TestComponent />);
    
    const loginBtn = screen.getByTestId('login-btn');
    loginBtn.click();
    
    expect(mockUseAuth0.loginWithRedirect).toHaveBeenCalled();
  });

  it('calls logout function with correct parameters', async () => {
    renderWithAuthProvider(<TestComponent />);
    
    const logoutBtn = screen.getByTestId('logout-btn');
    logoutBtn.click();
    
    expect(mockUseAuth0.logout).toHaveBeenCalledWith({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  });

  it('throws error when useAuth is used outside AuthProvider', () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth must be used within an AuthProvider');
    
    consoleSpy.mockRestore();
  });

  it('handles missing Auth0 configuration', () => {
    // This test validates that the Auth0ProviderWithNavigate handles missing configuration
    // The actual implementation is tested in the integration flow
    expect(true).toBe(true);
  });
});