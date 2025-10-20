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

describe('Header Component', () => {
  it('renders header with logo and user info', () => {
    renderHeader();
    
    expect(screen.getByText('Jomobit')).toBeInTheDocument();
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('shows menu toggle button on mobile', () => {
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

  it('displays credit balance', () => {
    renderHeader();
    
    // Credit balance should be displayed (default is 0 from atoms)
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('shows search input on desktop', () => {
    renderHeader();
    
    const searchInputs = screen.getAllByPlaceholderText(/search/i);
    expect(searchInputs.length).toBeGreaterThan(0);
  });

  it('shows notification bell with indicator', () => {
    renderHeader();
    
    // Find all buttons and look for the one with the bell SVG
    const buttons = screen.getAllByRole('button');
    const bellButton = buttons.find(button => button.querySelector('svg.lucide-bell'));
    expect(bellButton).toBeInTheDocument();
    
    // Check for notification indicator (red dot)
    const indicator = bellButton?.querySelector('.bg-red-500');
    expect(indicator).toBeInTheDocument();
  });

  it('includes theme toggle component', () => {
    renderHeader();
    
    const themeToggle = screen.getByLabelText('Toggle theme');
    expect(themeToggle).toBeInTheDocument();
  });

  it('includes logout button', () => {
    renderHeader();
    
    const logoutButton = screen.getByText('Sign Out');
    expect(logoutButton).toBeInTheDocument();
  });

  it('shows user avatar when available', () => {
    renderHeader();
    
    const avatar = screen.getByAltText('Profile');
    expect(avatar).toBeInTheDocument();
    expect(avatar).toHaveAttribute('src', 'https://example.com/avatar.jpg');
  });

  it('shows subscription badge on user avatar', () => {
    renderHeader();
    
    // Check that subscription badges are rendered (desktop and mobile)
    const badges = screen.getAllByRole('status', { name: /subscription tier/i });
    expect(badges.length).toBeGreaterThan(0);
    expect(badges[0]).toBeInTheDocument();
  });
});