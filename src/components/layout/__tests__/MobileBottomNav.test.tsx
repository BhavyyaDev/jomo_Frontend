import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { MobileBottomNav } from '../MobileBottomNav';

const renderMobileBottomNav = (initialEntries = ['/dashboard']) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <MobileBottomNav />
    </MemoryRouter>
  );
};

describe('MobileBottomNav Component', () => {
  it('renders primary navigation items', () => {
    renderMobileBottomNav();

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Profiles')).toBeInTheDocument();
    expect(screen.getByText('Generate')).toBeInTheDocument();
    expect(screen.getByText('Gallery')).toBeInTheDocument();
    expect(screen.getByText('Account')).toBeInTheDocument();
  });

  it('has correct navigation links', () => {
    renderMobileBottomNav();

    expect(screen.getByText('Home').closest('a')).toHaveAttribute(
      'href',
      '/dashboard'
    );
    expect(screen.getByText('Profiles').closest('a')).toHaveAttribute(
      'href',
      '/profiles'
    );
    expect(screen.getByText('Generate').closest('a')).toHaveAttribute(
      'href',
      '/generate'
    );
    expect(screen.getByText('Gallery').closest('a')).toHaveAttribute(
      'href',
      '/gallery'
    );
    expect(screen.getByText('Account').closest('a')).toHaveAttribute(
      'href',
      '/subscription'
    );
  });

  it('highlights active navigation item', () => {
    // Mock current location
    Object.defineProperty(window, 'location', {
      value: { pathname: '/dashboard' },
      writable: true,
    });

    renderMobileBottomNav();

    const homeLink = screen.getByText('Home').closest('a');
    expect(homeLink).toHaveClass('text-primary', 'bg-primary/10');
  });

  it('shows icons for each navigation item', () => {
    const { container } = renderMobileBottomNav();

    // Check that each nav item has an icon (svg element)
    const navItems = container.querySelectorAll('nav a');
    navItems.forEach(item => {
      expect(item.querySelector('svg')).toBeInTheDocument();
    });
  });

  it('has proper mobile-only styling', () => {
    const { container } = renderMobileBottomNav();

    const nav = container.querySelector('nav');
    expect(nav).toHaveClass('lg:hidden'); // Hidden on desktop
    expect(nav).toHaveClass('fixed', 'bottom-0'); // Fixed at bottom
  });

  it('has proper backdrop blur and transparency', () => {
    const { container } = renderMobileBottomNav();

    const nav = container.querySelector('nav');
    expect(nav).toHaveClass('bg-card/95', 'backdrop-blur-xl');
  });
});
