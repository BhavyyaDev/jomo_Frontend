import React from 'react';
import { render, screen } from '@testing-library/react';
import { TemplateGridSkeleton } from '../TemplateGridSkeleton';

describe('TemplateGridSkeleton', () => {
  it('renders template grid skeleton with default props', () => {
    render(<TemplateGridSkeleton />);

    const skeleton = screen.getByTestId('template-grid-skeleton');
    expect(skeleton).toBeInTheDocument();

    // Should have multiple skeleton elements (default 12 items)
    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons.length).toBeGreaterThan(10);
  });

  it('renders custom number of items', () => {
    render(<TemplateGridSkeleton itemCount={6} />);

    // Should have fewer skeleton cards
    const skeleton = screen.getByTestId('template-grid-skeleton');
    expect(skeleton).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<TemplateGridSkeleton className='custom-grid' />);

    const skeleton = screen.getByTestId('template-grid-skeleton');
    expect(skeleton).toHaveClass('custom-grid');
  });

  it('renders with different column configurations', () => {
    const { rerender } = render(<TemplateGridSkeleton columns={2} />);

    let skeleton = screen.getByTestId('template-grid-skeleton');
    let grid = skeleton.querySelector('.grid');
    expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-2');

    rerender(<TemplateGridSkeleton columns={4} />);

    skeleton = screen.getByTestId('template-grid-skeleton');
    grid = skeleton.querySelector('.grid');
    expect(grid).toHaveClass(
      'grid-cols-1',
      'md:grid-cols-2',
      'lg:grid-cols-3',
      'xl:grid-cols-4'
    );
  });

  it('renders filter bar section', () => {
    render(<TemplateGridSkeleton />);

    const skeleton = screen.getByTestId('template-grid-skeleton');
    // Should have filter elements at the top
    const filterSkeletons = skeleton.querySelectorAll(
      '.flex > [data-testid="skeleton"]'
    );
    expect(filterSkeletons.length).toBeGreaterThan(0);
  });

  it('renders load more button skeleton', () => {
    render(<TemplateGridSkeleton />);

    const skeleton = screen.getByTestId('template-grid-skeleton');
    // Should have a centered button skeleton at the bottom
    const loadMoreSection = skeleton.querySelector('.flex.justify-center');
    expect(loadMoreSection).toBeInTheDocument();
  });

  it('has proper spacing and layout classes', () => {
    render(<TemplateGridSkeleton />);

    const skeleton = screen.getByTestId('template-grid-skeleton');
    expect(skeleton).toHaveClass('space-y-6');
  });
});
