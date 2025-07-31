import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { RecoilRoot } from 'recoil';
import { Layout } from '../Layout';
import { AuthMock } from '../../../test/auth-mock';

// Mock window.innerWidth for responsive tests
const mockInnerWidth = (width: number) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  window.dispatchEvent(new Event('resize'));
};

const renderLayout = (props = {}) => {
  const defaultProps = {
    children: <div data-testid="test-content">Test Content</div>,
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

describe('Layout Responsive Behavior', () => {
  beforeEach(() => {
    // Reset to desktop width
    mockInnerWidth(1024);
  });

  it('renders main content', () => {
    renderLayout();
    expect(screen.getByTestId('test-content')).toBeInTheDocument();
  });

  it('has responsive layout structure', () => {
    const { container } = renderLayout();
    
    // Check for main layout structure
    const mainLayout = container.querySelector('.flex.h-screen');
    expect(mainLayout).toBeInTheDocument();
  });

  it('shows mobile bottom navigation', () => {
    renderLayout();
    
    // Mobile nav should be present (though hidden on desktop with lg:hidden)
    const mobileNav = screen.getByText('Home');
    expect(mobileNav).toBeInTheDocument();
  });

  it('has gradient background decorations', () => {
    const { container } = renderLayout();
    
    // Check for gradient elements
    const gradients = container.querySelectorAll('[class*="bg-gradient-to"]');
    expect(gradients.length).toBeGreaterThan(0);
  });

  it('includes header with brand name', () => {
    renderLayout();
    
    // Look for Jomobit in the header specifically (h1 element)
    expect(screen.getByRole('heading', { name: 'Jomobit' })).toBeInTheDocument();
  });
});