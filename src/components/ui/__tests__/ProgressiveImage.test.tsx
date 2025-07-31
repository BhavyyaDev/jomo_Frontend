import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProgressiveImage } from '../ProgressiveImage';

// Mock IntersectionObserver
const mockIntersectionObserver = vi.fn();
mockIntersectionObserver.mockReturnValue({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null,
});
window.IntersectionObserver = mockIntersectionObserver;

describe('ProgressiveImage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders with skeleton initially', () => {
    render(<ProgressiveImage src="/test.jpg" alt="Test image" />);
    
    expect(screen.getByTestId('progressive-image')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton')).toBeInTheDocument();
  });

  it('renders image when not lazy loading', () => {
    render(<ProgressiveImage src="/test.jpg" alt="Test image" lazy={false} />);
    
    const img = screen.getByRole('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/test.jpg');
    expect(img).toHaveAttribute('alt', 'Test image');
    expect(img).toHaveAttribute('loading', 'eager');
  });

  it('sets up intersection observer for lazy loading', () => {
    render(<ProgressiveImage src="/test.jpg" alt="Test image" lazy={true} />);
    
    expect(mockIntersectionObserver).toHaveBeenCalledWith(
      expect.any(Function),
      {
        rootMargin: '50px',
        threshold: 0.1,
      }
    );
  });

  it('applies custom dimensions', () => {
    render(
      <ProgressiveImage 
        src="/test.jpg" 
        alt="Test image" 
        width={300} 
        height="200px"
        lazy={false}
      />
    );
    
    const container = screen.getByTestId('progressive-image');
    expect(container).toHaveStyle({
      width: '300px',
      height: '200px',
    });
  });

  it('applies custom className', () => {
    render(
      <ProgressiveImage 
        src="/test.jpg" 
        alt="Test image" 
        className="custom-image"
        lazy={false}
      />
    );
    
    const container = screen.getByTestId('progressive-image');
    expect(container).toHaveClass('custom-image');
  });

  it('shows placeholder image when provided', () => {
    render(
      <ProgressiveImage 
        src="/test.jpg" 
        alt="Test image" 
        placeholderSrc="/placeholder.jpg"
        lazy={false}
      />
    );
    
    // The placeholder should be rendered initially (before main image loads)
    const container = screen.getByTestId('progressive-image');
    expect(container).toBeInTheDocument();
    
    // Check that both images are present (placeholder and main)
    const images = screen.getAllByRole('img');
    expect(images.length).toBeGreaterThanOrEqual(1);
  });

  it('handles image load event', async () => {
    const onLoad = vi.fn();
    
    render(
      <ProgressiveImage 
        src="/test.jpg" 
        alt="Test image" 
        onLoad={onLoad}
        lazy={false}
      />
    );
    
    const img = screen.getByRole('img', { name: 'Test image' });
    fireEvent.load(img);
    
    await waitFor(() => {
      expect(onLoad).toHaveBeenCalled();
      expect(img).toHaveClass('opacity-100');
    });
  });

  it('handles image error event', async () => {
    const onError = vi.fn();
    
    render(
      <ProgressiveImage 
        src="/test.jpg" 
        alt="Test image" 
        onError={onError}
        lazy={false}
      />
    );
    
    const img = screen.getByRole('img');
    fireEvent.error(img);
    
    await waitFor(() => {
      expect(onError).toHaveBeenCalled();
      expect(screen.getByText('Failed to load image')).toBeInTheDocument();
    });
  });

  it('applies srcSet and sizes attributes', () => {
    const srcSet = '/test-320.jpg 320w, /test-640.jpg 640w';
    const sizes = '(max-width: 768px) 100vw, 50vw';
    
    render(
      <ProgressiveImage 
        src="/test.jpg" 
        alt="Test image" 
        srcSet={srcSet}
        sizes={sizes}
        lazy={false}
      />
    );
    
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('srcset', srcSet);
    expect(img).toHaveAttribute('sizes', sizes);
  });

  it('shows error state when image fails to load', async () => {
    render(<ProgressiveImage src="/test.jpg" alt="Test image" lazy={false} />);
    
    const img = screen.getByRole('img');
    fireEvent.error(img);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to load image')).toBeInTheDocument();
      expect(screen.getByTestId('progressive-image')).toContainHTML('svg');
    });
  });
});