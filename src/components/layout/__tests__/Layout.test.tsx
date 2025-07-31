import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RecoilRoot } from 'recoil';
import { describe, it, expect, beforeEach } from 'vitest';
import { Layout } from '../Layout';
import { AuthMock } from '../../../test/auth-mock';

const renderLayout = (props = {}) => {
  const defaultProps = {
    children: <div>Test Content</div>,
    showBreadcrumbs: true,
    ...props,
  };

  return render(
    <MemoryRouter>
      <RecoilRoot>
        <AuthMock>
          <Layout {...defaultProps} />
        </AuthMock>
      </RecoilRoot>
    </MemoryRouter>
  );
};

// Mock window.innerWidth for responsive tests
const mockInnerWidth = (width: number) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
};

describe('Layout Component', () => {
  beforeEach(() => {
    // Reset to desktop width
    mockInnerWidth(1024);
  });

  it('renders children content', () => {
    renderLayout();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders header component', () => {
    renderLayout();
    // Look for Jomobit in the header specifically (h1 element)
    expect(screen.getByRole('heading', { name: 'Jomobit' })).toBeInTheDocument();
  });

  it('renders sidebar component', () => {
    renderLayout();
    // Look for navigation links specifically in the sidebar
    const dashboardLinks = screen.getAllByText('Dashboard');
    const profilesLinks = screen.getAllByText('Profiles');
    expect(dashboardLinks.length).toBeGreaterThan(0);
    expect(profilesLinks.length).toBeGreaterThan(0);
  });

  it('renders mobile bottom navigation', () => {
    renderLayout();
    // Look for multiple instances of these texts (sidebar + mobile nav)
    const homeLinks = screen.getAllByText('Home');
    const generateLinks = screen.getAllByText('Generate');
    expect(homeLinks.length).toBeGreaterThan(0);
    expect(generateLinks.length).toBeGreaterThan(0);
  });

  it('shows breadcrumbs when enabled', () => {
    // Render with MemoryRouter set to /profiles to show breadcrumbs
    render(
      <MemoryRouter initialEntries={['/profiles']}>
        <RecoilRoot>
          <AuthMock>
            <Layout showBreadcrumbs={true}>
              <div>Test Content</div>
            </Layout>
          </AuthMock>
        </RecoilRoot>
      </MemoryRouter>
    );
    
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });

  it('hides breadcrumbs when disabled', () => {
    renderLayout({ showBreadcrumbs: false });
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).not.toBeInTheDocument();
  });

  it('toggles sidebar when menu button is clicked', () => {
    mockInnerWidth(768); // Mobile width
    renderLayout();
    
    const menuButton = screen.getByLabelText('Open menu');
    fireEvent.click(menuButton);
    
    // Sidebar should be open (visible)
    const sidebar = screen.getByRole('complementary') || document.querySelector('aside');
    expect(sidebar).toHaveClass('translate-x-0');
  });

  it('closes sidebar when overlay is clicked on mobile', () => {
    mockInnerWidth(768); // Mobile width
    renderLayout();
    
    // Open sidebar first
    const menuButton = screen.getByLabelText('Open menu');
    fireEvent.click(menuButton);
    
    // Click overlay to close
    const overlay = document.querySelector('.bg-black\\/50');
    if (overlay) {
      fireEvent.click(overlay);
    }
    
    // Sidebar should be closed
    const sidebar = document.querySelector('aside');
    expect(sidebar).toHaveClass('-translate-x-full');
  });

  it('has gradient background decorations', () => {
    const { container } = renderLayout();
    
    const gradients = container.querySelectorAll('.bg-gradient-to-bl, .bg-gradient-to-tr, .bg-gradient-to-br, .bg-gradient-to-tl');
    expect(gradients.length).toBeGreaterThan(0);
  });

  it('prevents body scroll when mobile sidebar is open', () => {
    mockInnerWidth(768); // Mobile width
    renderLayout();
    
    const menuButton = screen.getByLabelText('Open menu');
    fireEvent.click(menuButton);
    
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('restores body scroll when sidebar is closed', () => {
    mockInnerWidth(768); // Mobile width
    renderLayout();
    
    const menuButton = screen.getByLabelText('Open menu');
    
    // Open and close sidebar
    fireEvent.click(menuButton);
    fireEvent.click(menuButton);
    
    expect(document.body.style.overflow).toBe('unset');
  });

  it('closes sidebar on window resize to desktop', () => {
    mockInnerWidth(768); // Start mobile
    renderLayout();
    
    // Open sidebar
    const menuButton = screen.getByLabelText('Open menu');
    fireEvent.click(menuButton);
    
    // Resize to desktop
    mockInnerWidth(1024);
    fireEvent(window, new Event('resize'));
    
    // Sidebar should be closed
    const sidebar = document.querySelector('aside');
    expect(sidebar).toHaveClass('-translate-x-full');
  });

  it('has proper responsive layout structure', () => {
    const { container } = renderLayout();
    
    const mainLayout = container.querySelector('.flex.h-screen');
    expect(mainLayout).toBeInTheDocument();
    
    const contentArea = container.querySelector('.flex-1.flex.flex-col');
    expect(contentArea).toBeInTheDocument();
  });
});