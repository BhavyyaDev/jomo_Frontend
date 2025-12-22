import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecoilRoot } from 'recoil';
import { ProfileForm } from '../ProfileForm';
import { ProfileList } from '../ProfileList';
import { profileService } from '../../services/profileService';
import type { BusinessProfile } from '../../state/atoms';
import type { ProfileFilters } from '../../types/profile';

import { vi } from 'vitest';

// Mock the profile service
vi.mock('../../services/profileService', () => ({
  profileService: {
    getProfiles: vi.fn(),
    createProfile: vi.fn(),
    updateProfile: vi.fn(),
    deleteProfile: vi.fn(),
    uploadImage: vi.fn(),
  },
}));

const mockProfileService = profileService as any;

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
];

describe('Profile Management Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockProfileService.getProfiles.mockResolvedValue(mockProfiles);
    mockProfileService.uploadImage.mockResolvedValue({
      url: 'https://example.com/uploaded-image.jpg',
      width: 300,
      height: 300,
      size: 50000,
    });
  });

  const renderWithRecoil = (component: React.ReactElement) => {
    return render(<RecoilRoot>{component}</RecoilRoot>);
  };

  describe('Profile Creation Flow', () => {
    it('creates a new profile successfully', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();

      mockProfileService.createProfile.mockResolvedValue({
        ...mockProfiles[0],
        id: '2',
        name: 'New Business',
        tagline: 'New tagline',
        description: 'New description',
      });

      renderWithRecoil(<ProfileForm onSubmit={mockOnSubmit} />);

      // Fill out the form
      await user.type(screen.getByLabelText(/business name/i), 'New Business');
      await user.type(screen.getByLabelText(/tagline/i), 'New tagline');
      await user.type(screen.getByLabelText(/description/i), 'New description');

      // Add a product
      const productInput = screen.getByPlaceholderText(
        /enter product or service/i
      );
      await user.type(productInput, 'Web Development');

      // Submit the form
      const submitButton = screen.getByRole('button', {
        name: /create profile/i,
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'New Business',
            tagline: 'New tagline',
            description: 'New description',
            products: ['Web Development'],
          })
        );
      });
    });

    it('handles form validation errors', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();

      renderWithRecoil(<ProfileForm onSubmit={mockOnSubmit} />);

      // Try to submit without filling required fields
      const submitButton = screen.getByRole('button', {
        name: /create profile/i,
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/business name is required/i)
        ).toBeInTheDocument();
        expect(screen.getByText(/tagline is required/i)).toBeInTheDocument();
        expect(
          screen.getByText(/description is required/i)
        ).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('Profile List and Management', () => {
    it('displays profiles and handles actions', async () => {
      const user = userEvent.setup();
      const mockOnCreateProfile = vi.fn();
      const mockOnEditProfile = vi.fn();
      const mockOnDeleteProfile = vi.fn();
      const mockOnViewProfile = vi.fn();
      const mockOnFiltersChange = vi.fn();

      const filters: ProfileFilters = {
        search: '',
        sortBy: 'name',
        sortOrder: 'asc',
      };

      renderWithRecoil(
        <ProfileList
          profiles={mockProfiles}
          onCreateProfile={mockOnCreateProfile}
          onEditProfile={mockOnEditProfile}
          onDeleteProfile={mockOnDeleteProfile}
          onViewProfile={mockOnViewProfile}
          filters={filters}
          onFiltersChange={mockOnFiltersChange}
        />
      );

      // Check if profile is displayed
      expect(screen.getByText('Acme Corp')).toBeInTheDocument();
      expect(screen.getByText('Innovation at its finest')).toBeInTheDocument();

      // Test create profile action
      const createButton = screen.getByRole('button', {
        name: /create profile/i,
      });
      await user.click(createButton);
      expect(mockOnCreateProfile).toHaveBeenCalled();

      // Test edit profile action
      const editButton = screen.getByLabelText('Edit profile');
      await user.click(editButton);
      expect(mockOnEditProfile).toHaveBeenCalledWith(mockProfiles[0]);

      // Test view profile action
      const viewButton = screen.getByLabelText('View profile');
      await user.click(viewButton);
      expect(mockOnViewProfile).toHaveBeenCalledWith(mockProfiles[0]);
    });

    it('handles search functionality', async () => {
      const user = userEvent.setup();
      const mockOnFiltersChange = jest.fn();

      const filters: ProfileFilters = {
        search: '',
        sortBy: 'name',
        sortOrder: 'asc',
      };

      renderWithRecoil(
        <ProfileList
          profiles={mockProfiles}
          onCreateProfile={vi.fn()}
          onEditProfile={vi.fn()}
          onDeleteProfile={vi.fn()}
          onViewProfile={vi.fn()}
          filters={filters}
          onFiltersChange={mockOnFiltersChange}
        />
      );

      // Search for a profile
      const searchInput = screen.getByPlaceholderText('Search profiles...');
      await user.type(searchInput, 'Acme');

      expect(mockOnFiltersChange).toHaveBeenCalledWith({
        ...filters,
        search: 'Acme',
      });
    });

    it('handles profile deletion with confirmation', async () => {
      const user = userEvent.setup();
      const mockOnDeleteProfile = jest.fn();

      const filters: ProfileFilters = {
        search: '',
        sortBy: 'name',
        sortOrder: 'asc',
      };

      renderWithRecoil(
        <ProfileList
          profiles={mockProfiles}
          onCreateProfile={vi.fn()}
          onEditProfile={vi.fn()}
          onDeleteProfile={mockOnDeleteProfile}
          onViewProfile={vi.fn()}
          filters={filters}
          onFiltersChange={vi.fn()}
        />
      );

      // Click delete button
      const deleteButton = screen.getByLabelText('Delete profile');
      await user.click(deleteButton);

      // Confirm deletion in modal
      await waitFor(() => {
        expect(screen.getByText('Delete Profile')).toBeInTheDocument();
      });

      const confirmButton = screen.getByRole('button', {
        name: /delete profile/i,
      });
      await user.click(confirmButton);

      expect(mockOnDeleteProfile).toHaveBeenCalledWith('1');
    });
  });

  describe('Profile Editing Flow', () => {
    it('edits an existing profile successfully', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();

      mockProfileService.updateProfile.mockResolvedValue({
        ...mockProfiles[0],
        name: 'Updated Business Name',
        tagline: 'Updated tagline',
      });

      renderWithRecoil(
        <ProfileForm initialData={mockProfiles[0]} onSubmit={mockOnSubmit} />
      );

      // Verify initial data is loaded
      expect(screen.getByDisplayValue('Acme Corp')).toBeInTheDocument();
      expect(
        screen.getByDisplayValue('Innovation at its finest')
      ).toBeInTheDocument();

      // Update the name
      const nameInput = screen.getByLabelText(/business name/i);
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Business Name');

      // Update the tagline
      const taglineInput = screen.getByLabelText(/tagline/i);
      await user.clear(taglineInput);
      await user.type(taglineInput, 'Updated tagline');

      // Submit the form
      const submitButton = screen.getByRole('button', {
        name: /update profile/i,
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Updated Business Name',
            tagline: 'Updated tagline',
          })
        );
      });
    });
  });

  describe('Color Palette Management', () => {
    it('allows color palette customization', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();

      renderWithRecoil(
        <ProfileForm initialData={mockProfiles[0]} onSubmit={mockOnSubmit} />
      );

      // Find and interact with color inputs
      const primaryColorInput = screen.getByDisplayValue('#3B82F6');
      await user.clear(primaryColorInput);
      await user.type(primaryColorInput, '#FF0000');

      // Submit the form
      const submitButton = screen.getByRole('button', {
        name: /update profile/i,
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            colorPalette: expect.objectContaining({
              primary: '#FF0000',
            }),
          })
        );
      });
    });
  });

  describe('Product Management', () => {
    it('allows adding and removing products', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();

      renderWithRecoil(
        <ProfileForm initialData={mockProfiles[0]} onSubmit={mockOnSubmit} />
      );

      // Add a new product
      const addButton = screen.getByRole('button', {
        name: /add product\/service/i,
      });
      await user.click(addButton);

      const productInputs = screen.getAllByPlaceholderText(
        /enter product or service/i
      );
      expect(productInputs).toHaveLength(3); // 2 existing + 1 new

      // Fill in the new product
      await user.type(productInputs[2], 'New Service');

      // Submit the form
      const submitButton = screen.getByRole('button', {
        name: /update profile/i,
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            products: ['Software Development', 'Consulting', 'New Service'],
          })
        );
      });
    });
  });
});
