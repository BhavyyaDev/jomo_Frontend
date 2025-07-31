import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { Breadcrumbs } from '../Breadcrumbs';

const renderBreadcrumbs = (initialEntries = ['/dashboard']) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Breadcrumbs />
    </MemoryRouter>
  );
};

describe('Breadcrumbs Component', () => {
  it('does not render on dashboard page', () => {
    const { container } = renderBreadcrumbs(['/dashboard']);
    expect(container.firstChild).toBeNull();
  });

  it('renders breadcrumbs for nested pages', () => {
    renderBreadcrumbs(['/profiles']);
    
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Business Profiles')).toBeInTheDocument();
  });

  it('shows correct breadcrumb trail for deep pages', () => {
    renderBreadcrumbs(['/profiles/create']);
    
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Business Profiles')).toBeInTheDocument();
    expect(screen.getByText('Create')).toBeInTheDocument();
  });

  it('makes non-current items clickable', () => {
    renderBreadcrumbs(['/profiles']);
    
    const homeLink = screen.getByText('Home');
    expect(homeLink.closest('a')).toHaveAttribute('href', '/dashboard');
  });

  it('does not make current page clickable', () => {
    renderBreadcrumbs(['/profiles']);
    
    const currentPage = screen.getByText('Business Profiles');
    expect(currentPage.closest('a')).toBeNull();
  });

  it('shows home icon for first breadcrumb', () => {
    renderBreadcrumbs(['/profiles']);
    
    const homeLink = screen.getByText('Home').closest('a');
    expect(homeLink?.querySelector('svg')).toBeInTheDocument();
  });

  it('shows chevron separators between items', () => {
    const { container } = renderBreadcrumbs(['/profiles']);
    
    const chevrons = container.querySelectorAll('svg[data-testid="chevron-right"], svg');
    expect(chevrons.length).toBeGreaterThan(1); // Home icon + chevron
  });

  it('handles unknown routes gracefully', () => {
    renderBreadcrumbs(['/unknown-route']);
    
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Unknown-route')).toBeInTheDocument();
  });

  it('capitalizes route segments correctly', () => {
    renderBreadcrumbs(['/some-page']);
    
    expect(screen.getByText('Some-page')).toBeInTheDocument();
  });

  it('uses predefined labels for known routes', () => {
    renderBreadcrumbs(['/templates']);
    
    expect(screen.getByText('Templates')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    renderBreadcrumbs(['/profiles']);
    
    const nav = screen.getByRole('navigation');
    expect(nav).toHaveAttribute('aria-label', 'Breadcrumb');
  });
});