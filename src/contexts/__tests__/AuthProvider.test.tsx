import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { useAuth0 } from '@auth0/auth0-react';
import { AuthProvider, useAuth } from '../AuthProvider';

// Mock Auth0
vi.mock('@auth0/auth0-react');
const mockUseAuth0 = useAuth0 as vi.MockedFunction<typeof useAuth0>;

// Test component that uses our auth hook
const TestComponent = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return <div data-testid="loading">Loading...</div>;
  if (!isAuthenticated) return <div data-testid="not-authenticated">Not authenticated</div>;
  
  return (
    <div data-testid="authenticated">
      <span data-testid="user-name">{user?.name}</span>
      <span data-testid="user-role">{user?.role}</span>
    </div>
  );
};

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('provides loading state', () => {
    mockUseAuth0.mockReturnValue({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,
      loginWithRedirect: vi.fn(),
      logout: vi.fn(),
    } as any);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('loading')).toBeInTheDocument();
  });

  it('provides not authenticated state', () => {
    mockUseAuth0.mockReturnValue({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      loginWithRedirect: vi.fn(),
      logout: vi.fn(),
    } as any);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('not-authenticated')).toBeInTheDocument();
  });

  it('provides authenticated user with admin role', () => {
    const mockUser = {
      sub: 'auth0|123',
      email: 'admin@example.com',
      name: 'Admin User',
      picture: 'https://example.com/avatar.jpg',
      'https://jomobit.com/roles': ['admin'],
      created_at: '2024-01-01T00:00:00.000Z',
      last_login: '2024-01-30T00:00:00.000Z',
    };

    mockUseAuth0.mockReturnValue({
      user: mockUser,
      isAuthenticated: true,
      isLoading: false,
      error: null,
      loginWithRedirect: vi.fn(),
      logout: vi.fn(),
    } as any);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('authenticated')).toBeInTheDocument();
    expect(screen.getByTestId('user-name')).toHaveTextContent('Admin User');
    expect(screen.getByTestId('user-role')).toHaveTextContent('admin');
  });

  it('provides authenticated user with default user role', () => {
    const mockUser = {
      sub: 'auth0|456',
      email: 'user@example.com',
      name: 'Regular User',
      picture: 'https://example.com/avatar.jpg',
      // No roles claim - should default to 'user'
    };

    mockUseAuth0.mockReturnValue({
      user: mockUser,
      isAuthenticated: true,
      isLoading: false,
      error: null,
      loginWithRedirect: vi.fn(),
      logout: vi.fn(),
    } as any);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('authenticated')).toBeInTheDocument();
    expect(screen.getByTestId('user-name')).toHaveTextContent('Regular User');
    expect(screen.getByTestId('user-role')).toHaveTextContent('user');
  });

  it('throws error when useAuth is used outside AuthProvider', () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth must be used within an AuthProvider');
    
    consoleSpy.mockRestore();
  });
});