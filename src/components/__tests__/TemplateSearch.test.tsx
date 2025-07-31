import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { TemplateSearch } from '../TemplateSearch';

// Mock the template service
vi.mock('../../services/templateService', () => ({
  templateService: {
    getSearchSuggestions: vi.fn(),
  },
}));

import { templateService } from '../../services/templateService';
const mockTemplateService = templateService as any;

describe('TemplateSearch', () => {
  const mockOnChange = vi.fn();
  const mockOnSuggestionSelect = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockTemplateService.getSearchSuggestions.mockResolvedValue([]);
  });

  it('renders search input correctly', () => {
    render(
      <TemplateSearch
        value=""
        onChange={mockOnChange}
        placeholder="Search templates..."
      />
    );

    const input = screen.getByPlaceholderText('Search templates...');
    expect(input).toBeInTheDocument();
  });

  it('calls onChange when input value changes', async () => {
    render(
      <TemplateSearch
        value=""
        onChange={mockOnChange}
      />
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'test' } });

    expect(mockOnChange).toHaveBeenCalledWith('test');
  });

  it('fetches suggestions when input length is >= 2', async () => {
    const mockSuggestions = [
      { id: '1', text: 'Business Template', type: 'template' as const },
      { id: '2', text: 'Business', type: 'category' as const },
    ];
    
    mockTemplateService.getSearchSuggestions.mockResolvedValue(mockSuggestions);

    render(
      <TemplateSearch
        value="bu"
        onChange={mockOnChange}
      />
    );

    await waitFor(() => {
      expect(mockTemplateService.getSearchSuggestions).toHaveBeenCalledWith('bu');
    });
  });

  it('does not fetch suggestions when input length is < 2', () => {
    render(
      <TemplateSearch
        value="b"
        onChange={mockOnChange}
      />
    );

    expect(mockTemplateService.getSearchSuggestions).not.toHaveBeenCalled();
  });

  it('displays suggestions when available', async () => {
    const mockSuggestions = [
      { id: '1', text: 'Business Template', type: 'template' as const },
      { id: '2', text: 'Business', type: 'category' as const },
    ];
    
    mockTemplateService.getSearchSuggestions.mockResolvedValue(mockSuggestions);

    render(
      <TemplateSearch
        value="business"
        onChange={mockOnChange}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Business Template')).toBeInTheDocument();
      expect(screen.getByText('Business')).toBeInTheDocument();
    });
  });

  it('calls onSuggestionSelect when suggestion is clicked', async () => {
    const mockSuggestions = [
      { id: '1', text: 'Business Template', type: 'template' as const },
    ];
    
    mockTemplateService.getSearchSuggestions.mockResolvedValue(mockSuggestions);

    render(
      <TemplateSearch
        value="business"
        onChange={mockOnChange}
        onSuggestionSelect={mockOnSuggestionSelect}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Business Template')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Business Template'));

    expect(mockOnSuggestionSelect).toHaveBeenCalledWith(mockSuggestions[0]);
    expect(mockOnChange).toHaveBeenCalledWith('Business Template');
  });
});