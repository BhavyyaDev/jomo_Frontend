import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { vi } from 'vitest';
import { StickySearchHeader } from '../StickySearchHeader';
import type { TemplateSearchSuggestion } from '../../types/template';

// Mock the TemplateSearch component
vi.mock('../TemplateSearch', () => ({
  TemplateSearch: ({ value, onChange, onSuggestionSelect, placeholder }: any) => (
    <input
      data-testid="template-search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  ),
}));

const defaultProps = {
  searchQuery: '',
  onSearchChange: vi.fn(),
  onSearchSuggestionSelect: vi.fn(),
  resultsCount: 0,
  loading: false,
};

const renderWithRecoil = (component: React.ReactElement) => {
  return render(
    <RecoilRoot>
      {component}
    </RecoilRoot>
  );
};

describe('StickySearchHeader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.scrollY
    Object.defineProperty(window, 'scrollY', {
      value: 0,
      writable: true,
    });
  });

  it('renders search input and results count', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} resultsCount={42} />
    );

    expect(screen.getByTestId('template-search')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('results')).toBeInTheDocument();
  });

  it('shows loading state correctly', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} loading={true} />
    );

    expect(screen.getByText('Searching...')).toBeInTheDocument();
  });

  it('shows no results when count is 0', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} resultsCount={0} />
    );

    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('handles singular result count correctly', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} resultsCount={1} />
    );

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('result')).toBeInTheDocument();
  });

  it('renders sort dropdown with default value', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} />
    );

    const sortSelect = screen.getByLabelText('Sort by:');
    expect(sortSelect).toBeInTheDocument();
    expect(sortSelect).toHaveValue('popularity-desc');
  });

  it('handles sort change correctly', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} />
    );

    const sortSelect = screen.getByLabelText('Sort by:');
    fireEvent.change(sortSelect, { target: { value: 'newest-desc' } });

    // The component should update the Recoil state
    expect(sortSelect).toHaveValue('newest-desc');
  });

  it('renders filter tags with All selected by default', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} />
    );

    const allButton = screen.getByRole('button', { name: 'All' });
    expect(allButton).toBeInTheDocument();
    expect(allButton).toHaveClass('bg-accent-medium');
  });

  it('renders category filter buttons', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} />
    );

    expect(screen.getByRole('button', { name: 'Social Media' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Business' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Events' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Marketing' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Personal' })).toBeInTheDocument();
  });

  it('handles category filter selection', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} />
    );

    const businessButton = screen.getByRole('button', { name: 'Business' });
    fireEvent.click(businessButton);

    // After clicking, the button should be selected
    expect(businessButton).toHaveClass('bg-accent-medium');
  });

  it('calls onSearchChange when search input changes', () => {
    const onSearchChange = vi.fn();
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} onSearchChange={onSearchChange} />
    );

    const searchInput = screen.getByTestId('template-search');
    fireEvent.change(searchInput, { target: { value: 'test query' } });

    expect(onSearchChange).toHaveBeenCalledWith('test query');
  });

  it('applies sticky styles when scrolled', async () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} />
    );

    // Simulate scroll
    Object.defineProperty(window, 'scrollY', { value: 150, writable: true });
    fireEvent.scroll(window);

    await waitFor(() => {
      const header = screen.getByTestId('template-search').closest('[class*="sticky"]');
      expect(header).toHaveClass('backdrop-blur-xl');
    });
  });

  it('formats large numbers correctly', () => {
    renderWithRecoil(
      <StickySearchHeader {...defaultProps} resultsCount={1234} />
    );

    expect(screen.getByText('1,234')).toBeInTheDocument();
    expect(screen.getByText('results')).toBeInTheDocument();
  });
});