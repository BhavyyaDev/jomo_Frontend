import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AdminGuard, RequireAdmin } from '../AdminGuard';
import { useAuth } from '../../contexts/AuthProvider';

// Mock the auth context
vi.mock('../../contexts/AuthProvider');
const mockUseAuth = useAuth as vi.MockedFunction<typeof useAuth>;

// Mock PageLoader
vi.mock('../PageLoader', () => ({
  PageLoader: () => <div data-testid="page-loader">Loading...</div>,
}));

// Test component
const TestComponent = () => <div data-testid="test-component">Admin Content</div>;

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('AdminGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading state when auth is loading', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
    });

    renderWithRouter(<AdminGuard component={TestComponent} />);
    
    expect(screen.getByTestId('page-loader')).toBeInTheDocument();
  });

  it('redirects to login when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
    });

    renderWithRouter(<AdminGuard component={TestComponent} />);
    
    // Should redirect to login (Navigate component doesn't render content)
    expect(screen.queryByTestId('test-component')).not.toBeInTheDocument();
  });

  it('redirects to dashboard when user is not admin', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: '1',
        email: 'user@example.com',
        name: 'Regular User',
        role: 'user',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
      isLoading: false,
      isAuthenticated: true,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
    });

    renderWithRouter(<AdminGuard component={TestComponent} />);
    
    // Should redirect to dashboard (Navigate component doesn't render content)
    expect(screen.queryByTestId('test-component')).not.toBeInTheDocument();
  });

  it('renders component when user is admin', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: '1',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
      isLoading: false,
      isAuthenticated: true,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
    });

    renderWithRouter(<AdminGuard component={TestComponent} />);
    
    expect(screen.getByTestId('test-component')).toBeInTheDocument();
  });
});

describe('RequireAdmin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when auth is loading', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
    });

    render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Only</div>
      </RequireAdmin>
    );
    
    expect(screen.queryByTestId('admin-content')).not.toBeInTheDocument();
  });

  it('renders fallback when user is not admin', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: '1',
        email: 'user@example.com',
        name: 'Regular User',
        role: 'user',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
      isLoading: false,
      isAuthenticated: true,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
    });

    render(
      <RequireAdmin fallback={<div data-testid="fallback">Not Admin</div>}>
        <div data-testid="admin-content">Admin Only</div>
      </RequireAdmin>
    );
    
    expect(screen.getByTestId('fallback')).toBeInTheDocument();
    expect(screen.queryByTestId('admin-content')).not.toBeInTheDocument();
  });

  it('renders children when user is admin', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: '1',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
      isLoading: false,
      isAuthenticated: true,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
    });

    render(
      <RequireAdmin>
        <div data-testid="admin-content">Admin Only</div>
      </RequireAdmin>
    );
    
    expect(screen.getByTestId('admin-content')).toBeInTheDocument();
  });
});