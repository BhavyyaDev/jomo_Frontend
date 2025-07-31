import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { HorizontalFilterTags } from '../HorizontalFilterTags';
import { FILTER_CATEGORIES } from '../../types/filters';

// Mock the scroll behavior
const mockScrollTo = vi.fn();
Object.defineProperty(HTMLElement.prototype, 'scrollTo', {
  value: mockScrollTo,
  writable: true,
});

// Mock scrollWidth and clientWidth for testing scroll shadows
Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
  get: function() { return 1000; },
  configurable: true,
});

Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
  get: function() { return 500; },
  configurable: true,
});

describe('HorizontalFilterTags', () => {
  const mockOnTagToggle = vi.fn();
  
  beforeEach(() => {
    mockOnTagToggle.mockClear();
  });

  it('renders all filter categories', () => {
    render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    // Check that all categories are rendered
    expect(screen.getByText('Indian Festivals')).toBeInTheDocument();
    expect(screen.getByText('Business Types')).toBeInTheDocument();
    expect(screen.getByText('Colors')).toBeInTheDocument();
  });

  it('renders category icons', () => {
    render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    // Check for emoji icons (they should be present as text content)
    const festivalsSection = screen.getByText('Indian Festivals').closest('div');
    expect(festivalsSection).toHaveTextContent('🎉');
    
    const businessSection = screen.getByText('Business Types').closest('div');
    expect(businessSection).toHaveTextContent('🏢');
    
    const colorsSection = screen.getByText('Colors').closest('div');
    expect(colorsSection).toHaveTextContent('🎨');
  });

  it('renders all tags for each category', () => {
    render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    // Check some festival tags
    expect(screen.getByText('Diwali')).toBeInTheDocument();
    expect(screen.getByText('Holi')).toBeInTheDocument();
    expect(screen.getByText('Christmas')).toBeInTheDocument();

    // Check some business tags
    expect(screen.getByText('Restaurant')).toBeInTheDocument();
    expect(screen.getByText('Healthcare')).toBeInTheDocument();
    expect(screen.getByText('Technology')).toBeInTheDocument();

    // Check some color tags
    expect(screen.getByText('Red')).toBeInTheDocument();
    expect(screen.getByText('Blue')).toBeInTheDocument();
    expect(screen.getByText('Green')).toBeInTheDocument();
  });

  it('shows selected tags with different styling', () => {
    const selectedTags = ['diwali', 'restaurant', 'red'];
    
    render(
      <HorizontalFilterTags
        selectedTags={selectedTags}
        onTagToggle={mockOnTagToggle}
      />
    );

    const diwaliTag = screen.getByText('Diwali');
    const restaurantTag = screen.getByText('Restaurant');
    const redTag = screen.getByText('Red');
    const holiTag = screen.getByText('Holi'); // unselected

    // Selected tags should have teal background
    expect(diwaliTag).toHaveClass('bg-teal-600', 'text-white');
    expect(restaurantTag).toHaveClass('bg-teal-600', 'text-white');
    expect(redTag).toHaveClass('bg-teal-600', 'text-white');

    // Unselected tags should have different styling
    expect(holiTag).toHaveClass('bg-white');
    expect(holiTag).not.toHaveClass('bg-teal-600');
  });

  it('calls onTagToggle when a tag is clicked', () => {
    render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    const diwaliTag = screen.getByText('Diwali');
    fireEvent.click(diwaliTag);

    expect(mockOnTagToggle).toHaveBeenCalledWith('diwali');
  });

  it('shows color indicators for color tags', () => {
    render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    const redTag = screen.getByText('Red');
    const colorIndicator = redTag.querySelector('span[style*="background-color"]');
    
    expect(colorIndicator).toBeInTheDocument();
    expect(colorIndicator).toHaveStyle('background-color: #FF0000');
  });

  it('shows selection indicators for selected tags', () => {
    render(
      <HorizontalFilterTags
        selectedTags={['diwali']}
        onTagToggle={mockOnTagToggle}
      />
    );

    const diwaliTag = screen.getByText('Diwali');
    const selectionIndicator = diwaliTag.parentElement?.querySelector('.absolute.-top-1.-right-1');
    
    expect(selectionIndicator).toBeInTheDocument();
    expect(selectionIndicator).toHaveClass('bg-teal-400', 'rounded-full');
  });

  it('handles custom categories prop', () => {
    const customCategories = [
      {
        id: 'custom',
        name: 'Custom Category',
        tags: [
          { id: 'custom1', name: 'Custom Tag 1' },
          { id: 'custom2', name: 'Custom Tag 2' },
        ],
        icon: '⭐',
      },
    ];

    render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
        categories={customCategories}
      />
    );

    expect(screen.getByText('Custom Category')).toBeInTheDocument();
    expect(screen.getByText('Custom Tag 1')).toBeInTheDocument();
    expect(screen.getByText('Custom Tag 2')).toBeInTheDocument();
    expect(screen.getByText('⭐')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
        className="custom-class"
      />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('has proper accessibility attributes', () => {
    render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    const diwaliTag = screen.getByText('Diwali');
    
    expect(diwaliTag).toHaveAttribute('type', 'button');
    expect(diwaliTag).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-teal-500');
  });

  it('handles touch interactions properly', () => {
    render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    const diwaliTag = screen.getByText('Diwali');
    
    // Check that the button has the proper touch styles
    expect(diwaliTag).toHaveAttribute('style');
    const style = diwaliTag.getAttribute('style');
    expect(style).toContain('-webkit-tap-highlight-color: transparent');
    
    // Check that it's a button element for proper touch handling
    expect(diwaliTag.tagName).toBe('BUTTON');
  });

  it('shows scroll shadows when content overflows', async () => {
    const { container } = render(
      <HorizontalFilterTags
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    // Wait for useEffect to run
    await waitFor(() => {
      const rightShadow = container.querySelector('.absolute.right-0');
      expect(rightShadow).toBeInTheDocument();
    });
  });
});