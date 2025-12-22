import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ProfileList } from '../ProfileList';
import type { BusinessProfile } from '../../state/atoms';
import type { ProfileFilters } from '../../types/profile';

const mockProfiles: BusinessProfile[] = [
  {
    id: '1',
    userId: 'user1',
    name: 'Acme Corp',
    tagline: 'Innovation at its finest',
    description: 'We create amazing products that change the world.',
    logo: 'https://example.com/logo1.jpg',
    colorPalette: {
      primary: '#3B82F6',
      secondary: '#1E40AF',
      accent: '#F59E0B',
    },
    typography: {
      primary: 'Inter',
      secondary: 'Roboto',
    },
    products: ['Software Development', 'Consulting'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    userId: 'user1',
    name: 'Beta Solutions',
    tagline: 'Solutions for tomorrow',
    description: 'Providing cutting-edge solutions for modern businesses.',
    colorPalette: {
      primary: '#10B981',
      secondary: '#059669',
      accent: '#F59E0B',
    },
    typography: {
      primary: 'Roboto',
      secondary: 'Inter',
    },
    products: ['Web Development', 'Mobile Apps'],
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-20'),
  },
];

describe('ProfileList', () => {
  const mockOnCreateProfile = vi.fn();
  const mockOnEditProfile = vi.fn();
  const mockOnDeleteProfile = vi.fn();
  const mockOnViewProfile = vi.fn();
  const mockOnFiltersChange = vi.fn();

  const defaultFilters: ProfileFilters = {
    search: '',
    sortBy: 'name',
    sortOrder: 'asc',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders profile list correctly', () => {
    render(
      <ProfileList
        profiles={mockProfiles}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    expect(screen.getByText('Business Profiles')).toBeInTheDocument();
    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('Beta Solutions')).toBeInTheDocument();
    expect(screen.getByText('Innovation at its finest')).toBeInTheDocument();
    expect(screen.getByText('Solutions for tomorrow')).toBeInTheDocument();
  });

  it('shows loading skeleton when loading', () => {
    render(
      <ProfileList
        profiles={[]}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
        isLoading={true}
      />
    );

    const skeletons = screen
      .getAllByRole('generic')
      .filter(el => el.className.includes('animate-pulse'));
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('shows empty state when no profiles', () => {
    render(
      <ProfileList
        profiles={[]}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    expect(screen.getByText('No profiles yet')).toBeInTheDocument();
    expect(
      screen.getByText('Create your first business profile to get started.')
    ).toBeInTheDocument();
  });

  it('filters profiles by search term', async () => {
    const user = userEvent.setup();

    render(
      <ProfileList
        profiles={mockProfiles}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={{ ...defaultFilters, search: 'Acme' }}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.queryByText('Beta Solutions')).not.toBeInTheDocument();
  });

  it('handles search input changes', async () => {
    const user = userEvent.setup();

    render(
      <ProfileList
        profiles={mockProfiles}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const searchInput = screen.getByPlaceholderText('Search profiles...');
    await user.type(searchInput, 'Acme');

    expect(mockOnFiltersChange).toHaveBeenCalledWith({
      ...defaultFilters,
      search: 'Acme',
    });
  });

  it('handles sort changes', async () => {
    const user = userEvent.setup();

    render(
      <ProfileList
        profiles={mockProfiles}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const sortSelect = screen.getAllByRole('combobox')[1]; // Second select is sort by
    await user.selectOptions(sortSelect, 'createdAt');

    expect(mockOnFiltersChange).toHaveBeenCalledWith({
      ...defaultFilters,
      sortBy: 'createdAt',
    });
  });

  it('calls action handlers correctly', async () => {
    const user = userEvent.setup();

    render(
      <ProfileList
        profiles={mockProfiles}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    // Test create profile
    const createButton = screen.getByRole('button', {
      name: /create profile/i,
    });
    await user.click(createButton);
    expect(mockOnCreateProfile).toHaveBeenCalled();

    // Test view profile
    const viewButtons = screen.getAllByLabelText('View profile');
    await user.click(viewButtons[0]);
    expect(mockOnViewProfile).toHaveBeenCalledWith(mockProfiles[0]);

    // Test edit profile
    const editButtons = screen.getAllByLabelText('Edit profile');
    await user.click(editButtons[0]);
    expect(mockOnEditProfile).toHaveBeenCalledWith(mockProfiles[0]);
  });

  it('shows delete confirmation modal', async () => {
    const user = userEvent.setup();

    render(
      <ProfileList
        profiles={mockProfiles}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    // Click delete button
    const deleteButtons = screen.getAllByLabelText('Delete profile');
    await user.click(deleteButtons[0]);

    // Check if modal is shown
    await waitFor(() => {
      expect(screen.getByText('Delete Profile')).toBeInTheDocument();
      expect(
        screen.getByText(/are you sure you want to delete/i)
      ).toBeInTheDocument();
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', {
      name: /delete profile/i,
    });
    await user.click(confirmButton);

    expect(mockOnDeleteProfile).toHaveBeenCalledWith('1');
  });

  it('displays profile information correctly', () => {
    render(
      <ProfileList
        profiles={mockProfiles}
        onCreateProfile={mockOnCreateProfile}
        onEditProfile={mockOnEditProfile}
        onDeleteProfile={mockOnDeleteProfile}
        onViewProfile={mockOnViewProfile}
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    // Check if profile details are displayed
    expect(screen.getByText('Software Development')).toBeInTheDocument();
    expect(screen.getByText('Consulting')).toBeInTheDocument();
    expect(screen.getByText('Web Development')).toBeInTheDocument();
    expect(screen.getByText('Mobile Apps')).toBeInTheDocument();

    // Check if color previews are shown
    const colorPreviews = screen.getAllByTitle(/color$/);
    expect(colorPreviews.length).toBeGreaterThan(0);
  });
});
