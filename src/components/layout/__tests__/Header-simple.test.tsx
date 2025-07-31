import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RecoilRoot } from 'recoil';
import { describe, it, expect, vi } from 'vitest';
import { Header } from '../Header';
import { AuthMock } from '../../../test/auth-mock';

const renderHeader = (props = {}) => {
  const defaultProps = {
    onMenuToggle: vi.fn(),
    isSidebarOpen: false,
    ...props,
  };

  return render(
    <MemoryRouter>
      <RecoilRoot>
        <AuthMock>
          <Header {...defaultProps} />
        </AuthMock>
      </RecoilRoot>
    </MemoryRouter>
  );
};

describe('Header Component - Basic Functionality', () => {
  it('renders header with logo', () => {
    renderHeader();
    expect(screen.getByText('Jomobit')).toBeInTheDocument();
  });

  it('shows menu toggle button', () => {
    const onMenuToggle = vi.fn();
    renderHeader({ onMenuToggle });
    
    const menuButton = screen.getByLabelText('Open menu');
    expect(menuButton).toBeInTheDocument();
    
    fireEvent.click(menuButton);
    expect(onMenuToggle).toHaveBeenCalledTimes(1);
  });

  it('shows close icon when sidebar is open', () => {
    renderHeader({ isSidebarOpen: true });
    expect(screen.getByLabelText('Close menu')).toBeInTheDocument();
  });

  it('displays user information', () => {
    renderHeader();
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('shows user avatar', () => {
    renderHeader();
    const avatar = screen.getByAltText('Profile');
    expect(avatar).toBeInTheDocument();
    expect(avatar).toHaveAttribute('src', 'https://example.com/avatar.jpg');
  });

  it('includes search functionality', () => {
    renderHeader();
    const searchInputs = screen.getAllByPlaceholderText(/search/i);
    expect(searchInputs.length).toBeGreaterThan(0);
  });

  it('has theme toggle', () => {
    renderHeader();
    expect(screen.getByLabelText('Toggle theme')).toBeInTheDocument();
  });

  it('has logout button', () => {
    renderHeader();
    expect(screen.getByText('Sign Out')).toBeInTheDocument();
  });
});