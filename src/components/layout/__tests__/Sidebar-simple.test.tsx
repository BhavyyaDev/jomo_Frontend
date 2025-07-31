import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RecoilRoot } from 'recoil';
import { describe, it, expect, vi } from 'vitest';
import { Sidebar } from '../Sidebar';
import { AuthMock } from '../../../test/auth-mock';

const renderSidebar = (props = {}) => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    ...props,
  };

  return render(
    <MemoryRouter>
      <RecoilRoot>
        <AuthMock>
          <Sidebar {...defaultProps} />
        </AuthMock>
      </RecoilRoot>
    </MemoryRouter>
  );
};

describe('Sidebar Component - Basic Functionality', () => {
  it('renders navigation items', () => {
    renderSidebar();
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Profiles')).toBeInTheDocument();
    expect(screen.getByText('Templates')).toBeInTheDocument();
    expect(screen.getByText('Generate')).toBeInTheDocument();
    expect(screen.getByText('Gallery')).toBeInTheDocument();
    expect(screen.getByText('Subscription')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('shows user info in footer', () => {
    renderSidebar();
    
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    renderSidebar({ onClose });
    
    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows brand name in mobile header', () => {
    renderSidebar();
    
    expect(screen.getByText('Jomobit')).toBeInTheDocument();
  });

  it('applies correct styles when open', () => {
    const { container } = renderSidebar({ isOpen: true });
    
    const sidebar = container.querySelector('aside');
    expect(sidebar).toHaveClass('translate-x-0');
  });

  it('applies correct styles when closed', () => {
    const { container } = renderSidebar({ isOpen: false });
    
    const sidebar = container.querySelector('aside');
    expect(sidebar).toHaveClass('-translate-x-full');
  });
});