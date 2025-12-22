import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { TemplateCard } from '../TemplateCard';
import { Template } from '../../types/template';

const mockTemplate: Template = {
  id: '1',
  name: 'Test Template',
  description: 'A test template description',
  thumbnail: 'https://example.com/thumbnail.jpg',
  previewUrl: 'https://example.com/preview.jpg',
  aspectRatio: '16:9',
  tags: ['business', 'professional', 'modern'],
  category: 'Business',
  complexity: 'simple',
  popularity: 85,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15'),
};

describe('TemplateCard', () => {
  const mockOnSelect = vi.fn();
  const mockOnUseTemplate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders template information correctly', () => {
    render(
      <TemplateCard
        template={mockTemplate}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    expect(screen.getByText('Test Template')).toBeInTheDocument();
    expect(screen.getByText('A test template description')).toBeInTheDocument();
    expect(screen.getByText('Business')).toBeInTheDocument();
    expect(screen.getByText('16:9')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText('simple')).toBeInTheDocument();
  });

  it('displays template tags correctly', () => {
    render(
      <TemplateCard
        template={mockTemplate}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    expect(screen.getByText('business')).toBeInTheDocument();
    expect(screen.getByText('professional')).toBeInTheDocument();
  });

  it('shows +count when there are more than 2 tags', () => {
    const templateWithManyTags = {
      ...mockTemplate,
      tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5'],
    };

    render(
      <TemplateCard
        template={templateWithManyTags}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    expect(screen.getByText('+3')).toBeInTheDocument();
  });

  it('calls onSelect when card is clicked', () => {
    render(
      <TemplateCard
        template={mockTemplate}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    fireEvent.click(screen.getByTestId('template-card'));
    expect(mockOnSelect).toHaveBeenCalledWith(mockTemplate);
  });

  it('calls onUseTemplate when use button is clicked', () => {
    render(
      <TemplateCard
        template={mockTemplate}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    // Hover to show the button
    const card = screen.getByTestId('template-card');
    fireEvent.mouseEnter(card);

    const useButton = screen.getByText('Use Template');
    fireEvent.click(useButton);

    expect(mockOnUseTemplate).toHaveBeenCalledWith(mockTemplate);
    expect(mockOnSelect).not.toHaveBeenCalled();
  });

  it('applies correct complexity color classes', () => {
    const { rerender } = render(
      <TemplateCard
        template={{ ...mockTemplate, complexity: 'simple' }}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    expect(screen.getByText('simple')).toHaveClass('text-green-600');

    rerender(
      <TemplateCard
        template={{ ...mockTemplate, complexity: 'medium' }}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    expect(screen.getByText('medium')).toHaveClass('text-yellow-600');

    rerender(
      <TemplateCard
        template={{ ...mockTemplate, complexity: 'complex' }}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    expect(screen.getByText('complex')).toHaveClass('text-red-600');
  });

  it('renders template image with correct attributes', () => {
    render(
      <TemplateCard
        template={mockTemplate}
        onSelect={mockOnSelect}
        onUseTemplate={mockOnUseTemplate}
      />
    );

    const image = screen.getByAltText('Test Template');
    expect(image).toHaveAttribute('src', 'https://example.com/thumbnail.jpg');
    expect(image).toHaveAttribute('loading', 'lazy');
  });
});
