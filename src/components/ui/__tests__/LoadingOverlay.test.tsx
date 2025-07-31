import React from 'react';
import { render, screen } from '@testing-library/react';
import { LoadingOverlay } from '../LoadingOverlay';

describe('LoadingOverlay', () => {
  it('renders children when not visible', () => {
    render(
      <LoadingOverlay isVisible={false}>
        <div>Child content</div>
      </LoadingOverlay>
    );
    
    expect(screen.getByText('Child content')).toBeInTheDocument();
    expect(screen.queryByTestId('loading-overlay')).not.toBeInTheDocument();
  });

  it('renders overlay when visible', () => {
    render(
      <LoadingOverlay isVisible={true}>
        <div>Child content</div>
      </LoadingOverlay>
    );
    
    expect(screen.getByText('Child content')).toBeInTheDocument();
    expect(screen.getByTestId('loading-overlay')).toBeInTheDocument();
    expect(screen.getAllByText('Loading...').length).toBeGreaterThan(0);
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('renders custom message', () => {
    render(
      <LoadingOverlay isVisible={true} message="Processing...">
        <div>Child content</div>
      </LoadingOverlay>
    );
    
    expect(screen.getByText('Processing...')).toBeInTheDocument();
  });

  it('applies transparent background when transparent is true', () => {
    render(
      <LoadingOverlay isVisible={true} transparent>
        <div>Child content</div>
      </LoadingOverlay>
    );
    
    const overlay = screen.getByTestId('loading-overlay');
    expect(overlay).toHaveClass('bg-background/50');
    expect(overlay).not.toHaveClass('backdrop-blur-sm');
  });

  it('applies backdrop blur by default', () => {
    render(
      <LoadingOverlay isVisible={true}>
        <div>Child content</div>
      </LoadingOverlay>
    );
    
    const overlay = screen.getByTestId('loading-overlay');
    expect(overlay).toHaveClass('bg-background/80', 'backdrop-blur-sm');
  });

  it('applies custom className', () => {
    render(
      <LoadingOverlay isVisible={true} className="custom-overlay">
        <div>Child content</div>
      </LoadingOverlay>
    );
    
    const container = screen.getByTestId('loading-overlay').parentElement;
    expect(container).toHaveClass('custom-overlay');
  });

  it('has proper accessibility attributes', () => {
    render(
      <LoadingOverlay isVisible={true} message="Saving data">
        <div>Child content</div>
      </LoadingOverlay>
    );
    
    const overlay = screen.getByTestId('loading-overlay');
    expect(overlay).toHaveAttribute('role', 'status');
    expect(overlay).toHaveAttribute('aria-live', 'polite');
    expect(overlay).toHaveAttribute('aria-label', 'Saving data');
  });
});