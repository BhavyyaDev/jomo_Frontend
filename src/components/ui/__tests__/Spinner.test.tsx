import React from 'react';
import { render, screen } from '@testing-library/react';
import { Spinner } from '../Spinner';

describe('Spinner Component', () => {
  it('renders with default props', () => {
    render(<Spinner />);
    const spinner = screen.getByTestId('spinner');
    
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('w-5', 'h-5', 'animate-spin');
    expect(spinner).toHaveAttribute('role', 'status');
    expect(spinner).toHaveAttribute('aria-label', 'Loading');
  });

  it('renders with different sizes', () => {
    const { rerender } = render(<Spinner size="sm" />);
    expect(screen.getByTestId('spinner')).toHaveClass('w-4', 'h-4');

    rerender(<Spinner size="md" />);
    expect(screen.getByTestId('spinner')).toHaveClass('w-5', 'h-5');

    rerender(<Spinner size="lg" />);
    expect(screen.getByTestId('spinner')).toHaveClass('w-6', 'h-6');
  });

  it('applies custom className', () => {
    render(<Spinner className="custom-spinner" />);
    expect(screen.getByTestId('spinner')).toHaveClass('custom-spinner');
  });

  it('has screen reader text', () => {
    render(<Spinner />);
    expect(screen.getByText('Loading...')).toHaveClass('sr-only');
  });

  it('has proper accessibility attributes', () => {
    render(<Spinner />);
    const spinner = screen.getByTestId('spinner');
    
    expect(spinner).toHaveAttribute('role', 'status');
    expect(spinner).toHaveAttribute('aria-label', 'Loading');
  });
});