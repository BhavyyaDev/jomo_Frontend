import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { QuickActionsWidget } from '../QuickActionsWidget';

describe('QuickActionsWidget', () => {
  const mockOnCreatePoster = vi.fn();
  const mockOnBrowseTemplates = vi.fn();
  const mockOnManageProfiles = vi.fn();
  const mockOnViewAnalytics = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all quick action buttons', () => {
    render(
      <QuickActionsWidget
        onCreatePoster={mockOnCreatePoster}
        onBrowseTemplates={mockOnBrowseTemplates}
        onManageProfiles={mockOnManageProfiles}
        onViewAnalytics={mockOnViewAnalytics}
      />
    );

    expect(screen.getByText('Create Poster')).toBeInTheDocument();
    expect(screen.getByText('Browse Templates')).toBeInTheDocument();
    expect(screen.getByText('Manage Profiles')).toBeInTheDocument();
    expect(screen.getByText('View Analytics')).toBeInTheDocument();
  });

  it('displays action descriptions', () => {
    render(
      <QuickActionsWidget
        onCreatePoster={mockOnCreatePoster}
        onBrowseTemplates={mockOnBrowseTemplates}
        onManageProfiles={mockOnManageProfiles}
        onViewAnalytics={mockOnViewAnalytics}
      />
    );

    expect(screen.getByText('Start with a template')).toBeInTheDocument();
    expect(screen.getByText('Explore our collection')).toBeInTheDocument();
    expect(screen.getByText('Edit business info')).toBeInTheDocument();
    expect(screen.getByText('Track your usage')).toBeInTheDocument();
  });

  it('calls onCreatePoster when Create Poster button is clicked', () => {
    render(
      <QuickActionsWidget
        onCreatePoster={mockOnCreatePoster}
        onBrowseTemplates={mockOnBrowseTemplates}
        onManageProfiles={mockOnManageProfiles}
        onViewAnalytics={mockOnViewAnalytics}
      />
    );

    const createButton = screen.getByText('Create Poster').closest('button');
    fireEvent.click(createButton!);
    expect(mockOnCreatePoster).toHaveBeenCalledTimes(1);
  });

  it('calls onBrowseTemplates when Browse Templates button is clicked', () => {
    render(
      <QuickActionsWidget
        onCreatePoster={mockOnCreatePoster}
        onBrowseTemplates={mockOnBrowseTemplates}
        onManageProfiles={mockOnManageProfiles}
        onViewAnalytics={mockOnViewAnalytics}
      />
    );

    const browseButton = screen.getByText('Browse Templates').closest('button');
    fireEvent.click(browseButton!);
    expect(mockOnBrowseTemplates).toHaveBeenCalledTimes(1);
  });

  it('calls onManageProfiles when Manage Profiles button is clicked', () => {
    render(
      <QuickActionsWidget
        onCreatePoster={mockOnCreatePoster}
        onBrowseTemplates={mockOnBrowseTemplates}
        onManageProfiles={mockOnManageProfiles}
        onViewAnalytics={mockOnViewAnalytics}
      />
    );

    const manageButton = screen.getByText('Manage Profiles').closest('button');
    fireEvent.click(manageButton!);
    expect(mockOnManageProfiles).toHaveBeenCalledTimes(1);
  });

  it('calls onViewAnalytics when View Analytics button is clicked', () => {
    render(
      <QuickActionsWidget
        onCreatePoster={mockOnCreatePoster}
        onBrowseTemplates={mockOnBrowseTemplates}
        onManageProfiles={mockOnManageProfiles}
        onViewAnalytics={mockOnViewAnalytics}
      />
    );

    const analyticsButton = screen
      .getByText('View Analytics')
      .closest('button');
    fireEvent.click(analyticsButton!);
    expect(mockOnViewAnalytics).toHaveBeenCalledTimes(1);
  });

  it('displays pro tip section', () => {
    render(
      <QuickActionsWidget
        onCreatePoster={mockOnCreatePoster}
        onBrowseTemplates={mockOnBrowseTemplates}
        onManageProfiles={mockOnManageProfiles}
        onViewAnalytics={mockOnViewAnalytics}
      />
    );

    expect(screen.getByText('💡 Pro Tip')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Create multiple posters in batch to save time and maximize your credits'
      )
    ).toBeInTheDocument();
  });

  it('displays keyboard shortcuts section', () => {
    render(
      <QuickActionsWidget
        onCreatePoster={mockOnCreatePoster}
        onBrowseTemplates={mockOnBrowseTemplates}
        onManageProfiles={mockOnManageProfiles}
        onViewAnalytics={mockOnViewAnalytics}
      />
    );

    expect(screen.getByText('Keyboard Shortcuts')).toBeInTheDocument();
    expect(screen.getByText('Create new poster')).toBeInTheDocument();
    expect(screen.getByText('Browse templates')).toBeInTheDocument();
    expect(screen.getByText('Search')).toBeInTheDocument();
  });

  it('handles missing callback props gracefully', () => {
    render(<QuickActionsWidget />);

    const createButton = screen.getByText('Create Poster').closest('button');
    fireEvent.click(createButton!);
    // Should not throw error
  });
});
