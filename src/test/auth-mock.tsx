import React from 'react';
import type { AuthContextType } from '../types/auth';
import { vi } from 'vitest';

// Mock Auth0 user
export const mockAuth0User = {
  sub: 'auth0|123456789',
  email: 'test@example.com',
  name: 'Test User',
  picture: 'https://example.com/avatar.jpg',
  'https://jomobit.com/roles': ['user'],
  created_at: '2023-01-01T00:00:00.000Z',
  last_login: '2023-01-01T00:00:00.000Z',
};

// Mock Auth0 admin user
export const mockAuth0AdminUser = {
  ...mockAuth0User,
  'https://jomobit.com/roles': ['admin'],
};

// Default mock auth context
export const mockAuthContext: AuthContextType = {
  user: {
    id: 'auth0|123456789',
    email: 'test@example.com',
    name: 'Test User',
    avatar: 'https://example.com/avatar.jpg',
    role: 'user',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    lastLoginAt: new Date('2023-01-01T00:00:00.000Z'),
  },
  isLoading: false,
  isAuthenticated: true,
  error: null,
  login: vi.fn(),
  logout: vi.fn(),
  clearError: vi.fn(),
};

// Mock Auth0 hook
export const mockUseAuth0 = {
  user: mockAuth0User,
  isAuthenticated: true,
  isLoading: false,
  error: null,
  loginWithRedirect: vi.fn(),
  logout: vi.fn(),
};

// Mock Auth0Provider component
export const MockAuth0Provider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <div data-testid='mock-auth0-provider'>{children}</div>;
};

// Helper to create auth context with custom values
export const createMockAuthContext = (
  overrides: Partial<AuthContextType> = {}
): AuthContextType => ({
  ...mockAuthContext,
  ...overrides,
});

// AuthMock component that provides mock Auth0 context
export const AuthMock: React.FC<{
  children: React.ReactNode;
  user?: any;
}> = ({ children, user = mockAuth0User }) => {
  return <div data-testid='auth-mock'>{children}</div>;
};
