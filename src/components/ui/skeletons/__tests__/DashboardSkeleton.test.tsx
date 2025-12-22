import React from 'react';
import { render, screen } from '@testing-library/react';
import { DashboardSkeleton } from '../DashboardSkeleton';

describe('DashboardSkeleton', () => {
  it('renders dashboard skeleton structure', () => {
    render(<DashboardSkeleton />);

    const skeleton = screen.getByTestId('dashboard-skeleton');
    expect(skeleton).toBeInTheDocument();

    // Check for multiple skeleton elements
    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons.length).toBeGreaterThan(10); // Should have many skeleton elements
  });

  it('applies custom className', () => {
    render(<DashboardSkeleton className='custom-dashboard' />);

    const skeleton = screen.getByTestId('dashboard-skeleton');
    expect(skeleton).toHaveClass('custom-dashboard');
  });

  it('renders stats cards section', () => {
    render(<DashboardSkeleton />);

    // Should have grid layout for stats
    const skeleton = screen.getByTestId('dashboard-skeleton');
    expect(skeleton.querySelector('.grid')).toBeInTheDocument();
  });

  it('renders main content sections', () => {
    render(<DashboardSkeleton />);

    // Should have multiple card structures
    const cards = screen
      .getAllByRole('generic')
      .filter(
        el =>
          el.className.includes('bg-card') || el.className.includes('border')
      );
    expect(cards.length).toBeGreaterThan(0);
  });

  it('has proper spacing and layout classes', () => {
    render(<DashboardSkeleton />);

    const skeleton = screen.getByTestId('dashboard-skeleton');
    expect(skeleton).toHaveClass('space-y-6');
  });
});
