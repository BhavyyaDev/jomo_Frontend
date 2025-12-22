import React from 'react';
import { render, screen } from '@testing-library/react';
import { PageLoader } from '../PageLoader';

describe('PageLoader', () => {
  it('renders with default props', () => {
    render(<PageLoader />);
    const loader = screen.getByTestId('page-loader');
    expect(loader).toBeInTheDocument();
    expect(loader).toHaveClass('fixed', 'inset-0');
    expect(screen.getAllByText('Loading...').length).toBeGreaterThan(0);
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('renders with custom message', () => {
    render(<PageLoader message='Please wait...' />);
    expect(screen.getByText('Please wait...')).toBeInTheDocument();
  });

  it('renders without fullScreen when fullScreen is false', () => {
    render(<PageLoader fullScreen={false} />);
    const loader = screen.getByTestId('page-loader');
    expect(loader).not.toHaveClass('fixed', 'inset-0');
    expect(loader).toHaveClass('w-full', 'h-64');
  });

  it('renders minimal variant correctly', () => {
    render(<PageLoader variant='minimal' message='Loading data...' />);
    expect(screen.getByText('Loading data...')).toBeInTheDocument();
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('renders branded variant correctly', () => {
    render(<PageLoader variant='branded' message='Initializing...' />);
    expect(screen.getByText('Initializing...')).toBeInTheDocument();
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
    expect(screen.getByText('J')).toBeInTheDocument(); // Logo placeholder
  });

  it('applies custom className', () => {
    render(<PageLoader className='custom-loader' />);
    const loader = screen.getByTestId('page-loader');
    expect(loader).toHaveClass('custom-loader');
  });

  it('has proper accessibility attributes', () => {
    render(<PageLoader message='Loading content' />);
    const loader = screen.getByTestId('page-loader');
    expect(loader).toHaveAttribute('role', 'status');
    expect(loader).toHaveAttribute('aria-live', 'polite');
    expect(loader).toHaveAttribute('aria-label', 'Loading content');
  });
});
