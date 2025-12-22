import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../ProtectedRoute';

import { createMockAuthContext } from '../../test/auth-mock';

// Mock the useAuth hook
const mockUseAuth = vi.fn();
vi.mock('../../contexts/AuthProvider', () => ({
  useAuth: () => mockUseAuth(),
}));

const TestComponent = () => (
  <div data-testid='protected-content'>Protected Content</div>
);

const renderWithRouter = (
  component: React.ReactElement,
  initialPath = '/protected'
) => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path='/login'
          element={<div data-testid='login-page'>Login Page</div>}
        />
        <Route path='/protected' element={component} />
        <Route path='/admin' element={component} />
      </Routes>
    </MemoryRouter>
  );
};

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders children when user is authenticated', () => {
    const mockAuth = createMockAuthContext({
      isAuthenticated: true,
      isLoading: false,
      user: {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'user',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    });
    mockUseAuth.mockReturnValue(mockAuth);

    renderWithRouter(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('shows loading spinner when authentication is loading', () => {
    const mockAuth = createMockAuthContext({
      isAuthenticated: false,
      isLoading: true,
      user: null,
    });
    mockUseAuth.mockReturnValue(mockAuth);

    renderWithRouter(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    );

    // Check for loading spinner (by class name since it's a div with specific classes)
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('redirects to login when user is not authenticated', () => {
    const mockAuth = createMockAuthContext({
      isAuthenticated: false,
      isLoading: false,
      user: null,
    });
    mockUseAuth.mockReturnValue(mockAuth);

    renderWithRouter(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByTestId('login-page')).toBeInTheDocument();
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('allows access for user role when no specific role required', () => {
    const mockAuth = createMockAuthContext({
      isAuthenticated: true,
      isLoading: false,
      user: {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'user',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    });
    mockUseAuth.mockReturnValue(mockAuth);

    renderWithRouter(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('allows access for admin user when admin role required', () => {
    const mockAuth = createMockAuthContext({
      isAuthenticated: true,
      isLoading: false,
      user: {
        id: '1',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    });
    mockUseAuth.mockReturnValue(mockAuth);

    renderWithRouter(
      <ProtectedRoute requiredRole='admin'>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('denies access for regular user when admin role required', () => {
    const mockAuth = createMockAuthContext({
      isAuthenticated: true,
      isLoading: false,
      user: {
        id: '1',
        email: 'user@example.com',
        name: 'Regular User',
        role: 'user',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    });
    mockUseAuth.mockReturnValue(mockAuth);

    renderWithRouter(
      <ProtectedRoute requiredRole='admin'>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByText('Access Denied')).toBeInTheDocument();
    expect(
      screen.getByText("You don't have permission to access this page.")
    ).toBeInTheDocument();
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('allows access for admin user when user role required', () => {
    const mockAuth = createMockAuthContext({
      isAuthenticated: true,
      isLoading: false,
      user: {
        id: '1',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    });
    mockUseAuth.mockReturnValue(mockAuth);

    renderWithRouter(
      <ProtectedRoute requiredRole='user'>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });
});
