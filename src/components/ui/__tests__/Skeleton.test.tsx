import React from 'react';
import { render, screen } from '@testing-library/react';
import { Skeleton } from '../Skeleton';

describe('Skeleton', () => {
  it('renders with default props', () => {
    render(<Skeleton />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveClass('bg-muted', 'animate-pulse', 'rounded');
  });

  it('applies custom className', () => {
    render(<Skeleton className='custom-class' />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).toHaveClass('custom-class');
  });

  it('applies custom width and height as numbers', () => {
    render(<Skeleton width={100} height={50} />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).toHaveStyle({
      width: '100px',
      height: '50px',
    });
  });

  it('applies custom width and height as strings', () => {
    render(<Skeleton width='50%' height='2rem' />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).toHaveStyle({
      width: '50%',
      height: '2rem',
    });
  });

  it('renders as rounded when rounded prop is true', () => {
    render(<Skeleton rounded />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).toHaveClass('rounded-full');
    expect(skeleton).not.toHaveClass('rounded');
  });

  it('disables animation when animate is false', () => {
    render(<Skeleton animate={false} />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).not.toHaveClass('animate-pulse');
  });

  it('has proper accessibility attributes', () => {
    render(<Skeleton />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).toHaveAttribute('aria-label', 'Loading content');
  });
});
