import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { SearchResultsBar } from '../SearchResultsBar';

describe('SearchResultsBar', () => {
  const defaultProps = {
    resultsCount: 42,
    sortBy: 'popularity',
    sortOrder: 'desc' as const,
    onSortChange: vi.fn(),
    loading: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders results count correctly', () => {
    render(<SearchResultsBar {...defaultProps} />);
    expect(screen.getByText('42 results')).toBeInTheDocument();
  });

  it('renders singular result count correctly', () => {
    render(<SearchResultsBar {...defaultProps} resultsCount={1} />);
    expect(screen.getByText('1 result')).toBeInTheDocument();
  });

  it('renders no results message correctly', () => {
    render(<SearchResultsBar {...defaultProps} resultsCount={0} />);
    expect(screen.getByText('No results found')).toBeInTheDocument();
  });

  it('shows loading state correctly', () => {
    render(<SearchResultsBar {...defaultProps} loading={true} />);
    expect(screen.getByText('Loading results...')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument(); // Spinner
  });

  it('renders sort dropdown with correct default value', () => {
    render(<SearchResultsBar {...defaultProps} />);
    const select = screen.getByRole('combobox');
    expect(select).toHaveValue('popularity-desc');
  });

  it('calls onSortChange when sort option is changed', () => {
    const onSortChange = vi.fn();
    render(<SearchResultsBar {...defaultProps} onSortChange={onSortChange} />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'name-asc' } });

    expect(onSortChange).toHaveBeenCalledWith('name', 'asc');
  });

  it('disables sort dropdown when loading', () => {
    render(<SearchResultsBar {...defaultProps} loading={true} />);
    const select = screen.getByRole('combobox');
    expect(select).toBeDisabled();
  });

  it('formats large numbers with locale string', () => {
    render(<SearchResultsBar {...defaultProps} resultsCount={1234567} />);
    expect(screen.getByText('1,234,567 results')).toBeInTheDocument();
  });

  it('renders all sort options', () => {
    render(<SearchResultsBar {...defaultProps} />);
    const select = screen.getByRole('combobox');

    const options = Array.from(select.querySelectorAll('option'));
    const optionTexts = options.map(option => option.textContent);

    expect(optionTexts).toEqual([
      'Most Popular',
      'Least Popular',
      'Newest First',
      'Oldest First',
      'Name A-Z',
      'Name Z-A',
    ]);
  });

  it('shows ascending sort icon for asc order', () => {
    render(<SearchResultsBar {...defaultProps} sortOrder='asc' />);
    // Check that the ascending sort icon is rendered (contains specific path)
    const sortIcon = screen
      .getByRole('combobox')
      .parentElement?.querySelector(
        'svg path[d*="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"]'
      );
    expect(sortIcon).toBeInTheDocument();
  });

  it('shows descending sort icon for desc order', () => {
    render(<SearchResultsBar {...defaultProps} sortOrder='desc' />);
    // Check that the descending sort icon is rendered (contains specific path)
    const sortIcon = screen
      .getByRole('combobox')
      .parentElement?.querySelector(
        'svg path[d*="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4"]'
      );
    expect(sortIcon).toBeInTheDocument();
  });

  it('has responsive classes for mobile and desktop', () => {
    const { container } = render(<SearchResultsBar {...defaultProps} />);
    const mainContainer = container.firstChild as HTMLElement;

    expect(mainContainer).toHaveClass(
      'flex',
      'flex-col',
      'sm:flex-row',
      'sm:items-center',
      'sm:justify-between'
    );
  });

  it('has proper accessibility attributes', () => {
    render(<SearchResultsBar {...defaultProps} />);
    const select = screen.getByRole('combobox');

    expect(select).toBeInTheDocument();
    expect(select).not.toHaveAttribute('aria-invalid');
  });
});
