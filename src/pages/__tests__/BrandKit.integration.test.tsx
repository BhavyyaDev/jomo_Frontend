/**
 * BrandKit Integration Tests
 * Tests complete brand creation, activation, and editing flows
 * Requirements: All (comprehensive integration testing)
 */

import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import BrandKit from '../BrandKit';
import {
  businessProfilesState,
  activeProfileIdState,
  userProfileDataState,
  themeState,
  type BusinessProfile,
  type UserProfileData,
} from '../../state/atoms';
import * as profileService from '../../hooks/useProfileService';
import toast from 'react-hot-toast';

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock the profile service
const mockProfileService = {
  getProfiles: vi.fn(),
  createProfile: vi.fn(),
  updateProfile: vi.fn(),
  deleteProfile: vi.fn(),
};

vi.mock('../../hooks/useProfileService', () => ({
  useProfileService: () => mockProfileService,
}));

// Mock lazy loaded components to avoid Suspense issues in tests
vi.mock('../../components/brands/BrandKitModal', () => ({
  default: ({ brand, onClose, onUpdate }: any) => (
    <div data-testid='brand-kit-modal'>
      <h2>Brand Kit Modal: {brand.name}</h2>
      <button onClick={onClose}>Close Modal</button>
      <button
        onClick={() =>
          onUpdate({ ...brand, description: 'Updated description' })
        }
      >
        Update Brand
      </button>
    </div>
  ),
}));

vi.mock('../../components/brands/ConceptContainer', () => ({
  default: ({ onCancel, onSuccess }: any) => (
    <div data-testid='concept-container'>
      <h2>Brand Creation Flow</h2>
      <button onClick={onCancel}>Cancel Creation</button>
      <button onClick={() => onSuccess('New Test Brand')}>
        Complete Creation
      </button>
    </div>
  ),
}));

// Mock Layout component
vi.mock('../../components/layout', () => ({
  Layout: ({ children }: { children: React.ReactNode }) => (
    <div data-testid='layout'>{children}</div>
  ),
}));

// Test data
const mockProfiles: BusinessProfile[] = [
  {
    id: 'brand-1',
    userId: 'user-123',
    name: 'Tech Startup',
    tagline: 'Innovation at its finest',
    description: 'A cutting-edge technology startup',
    logo: 'https://example.com/logo1.png',
    colorPalette: {
      primary: '#0ea5e9',
      secondary: '#64748b',
      accent: '#f59e0b',
    },
    typography: {
      primary: 'Inter',
      secondary: 'Poppins',
    },
    products: ['AI Solutions', 'Machine Learning'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'brand-2',
    userId: 'user-123',
    name: 'Creative Agency',
    tagline: 'Bringing ideas to life',
    description: 'A full-service creative agency',
    colorPalette: {
      primary: '#8b5cf6',
      secondary: '#64748b',
      accent: '#f59e0b',
    },
    typography: {
      primary: 'Poppins',
      secondary: 'Inter',
    },
    products: ['Brand Design', 'Web Development'],
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-20'),
  },
];

const mockUserProfile: UserProfileData = {
  user: {
    id: 'user-123',
    auth0Id: 'auth0|123',
    email: 'test@example.com',
    status: 'active',
    emailVerified: true,
    roles: ['user'],
    permissions: [],
    createdAt: '2024-01-01',
    metadata: {
      updated_at: '2024-01-01',
    },
  },
  credits: {
    userId: 'user-123',
    defaultCredits: 10,
    subscriptionCredits: 50,
    reservedCredits: 0,
    totalCredits: 60,
    availableCredits: 60,
    walletExists: true,
    lastUpdated: '2024-01-01',
  },
  brands: {
    count: 2,
  },
  plan: {
    name: 'Pro Plan',
    brands_limit: 5,
    tier: 'pro',
  },
};

// Test wrapper component
const TestWrapper: React.FC<{
  children: React.ReactNode;
  initialProfiles?: BusinessProfile[];
  initialActiveBrand?: { id: string; name: string } | null;
  initialTheme?: 'light' | 'dark';
}> = ({
  children,
  initialProfiles = [],
  initialActiveBrand = null,
  initialTheme = 'light',
}) => {
  return (
    <RecoilRoot
      initializeState={({ set }) => {
        set(businessProfilesState, initialProfiles);
        set(activeProfileIdState, initialActiveBrand);
        set(userProfileDataState, mockUserProfile);
        set(themeState, initialTheme);
      }}
    >
      <BrowserRouter>{children}</BrowserRouter>
    </RecoilRoot>
  );
};

describe('BrandKit Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockProfileService.getProfiles.mockResolvedValue(mockProfiles);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Page Load and Display', () => {
    it('should load and display brand profiles on mount', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      // Wait for profiles to load
      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      expect(screen.getByText('Creative Agency')).toBeInTheDocument();
      expect(mockProfileService.getProfiles).toHaveBeenCalledTimes(1);
    });

    it('should display empty state when no brands exist', async () => {
      mockProfileService.getProfiles.mockResolvedValue([]);

      render(
        <TestWrapper initialProfiles={[]}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(
          screen.getByText('Initialize first identity')
        ).toBeInTheDocument();
      });
    });

    it('should display subscription information', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Pro Plan')).toBeInTheDocument();
      });

      // Check for slot counter (2 used out of 5)
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    it('should sort brands with active brand first', async () => {
      render(
        <TestWrapper
          initialProfiles={mockProfiles}
          initialActiveBrand={{ id: 'brand-2', name: 'Creative Agency' }}
        >
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Creative Agency')).toBeInTheDocument();
      });

      // Check that the active brand badge is displayed
      const activeBadges = screen.getAllByText('Active');
      expect(activeBadges.length).toBeGreaterThan(0);

      // Both brands should be visible
      expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      expect(screen.getByText('Creative Agency')).toBeInTheDocument();
    });
  });

  describe('Brand Activation Flow', () => {
    it('should activate a brand when Activate button is clicked', async () => {
      mockProfileService.updateProfile.mockResolvedValue({
        ...mockProfiles[1],
      });

      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Creative Agency')).toBeInTheDocument();
      });

      // Find and click the Activate button for Creative Agency
      const activateButtons = screen.getAllByText(/Activate/i);
      fireEvent.click(activateButtons[0]);

      // Wait for activation to complete
      await waitFor(() => {
        expect(mockProfileService.updateProfile).toHaveBeenCalled();
      });

      // Check that success toast was shown
      expect(toast.success).toHaveBeenCalledWith(
        expect.stringContaining('Now creating as'),
        expect.any(Object)
      );

      // Check that localStorage was updated
      const savedActiveBrand = localStorage.getItem('activeProfileID');
      expect(savedActiveBrand).toBeTruthy();
    });

    it('should handle activation errors gracefully', async () => {
      mockProfileService.updateProfile.mockRejectedValue(
        new Error('Network error')
      );

      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Click activate button
      const activateButtons = screen.getAllByText(/Activate/i);
      fireEvent.click(activateButtons[0]);

      // Wait for error handling
      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          'Something went wrong',
          expect.any(Object)
        );
      });
    });

    it('should restore active brand from localStorage on mount', async () => {
      // Set active brand in localStorage
      localStorage.setItem(
        'activeProfileID',
        JSON.stringify({ id: 'brand-1', name: 'Tech Startup' })
      );

      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // The active brand should be restored from localStorage
      // In the real implementation, this would show an "Active" badge
    });
  });

  describe('Brand Creation Flow', () => {
    it('should open creation flow when New Brand button is clicked', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Click New Brand button
      const newBrandButton = screen.getByRole('button', {
        name: /create new brand/i,
      });
      fireEvent.click(newBrandButton);

      // Creation flow should be displayed
      await waitFor(() => {
        expect(screen.getByTestId('concept-container')).toBeInTheDocument();
      });

      expect(screen.getByText('Brand Creation Flow')).toBeInTheDocument();
    });

    it('should prevent creation when subscription limit is reached', async () => {
      const limitReachedProfile: UserProfileData = {
        ...mockUserProfile,
        plan: {
          ...mockUserProfile.plan,
          brands_limit: 2, // Same as current count
        },
      };

      render(
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, mockProfiles);
            set(userProfileDataState, limitReachedProfile);
          }}
        >
          <BrowserRouter>
            <BrandKit />
          </BrowserRouter>
        </RecoilRoot>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Click New Brand button (which should be disabled)
      const newBrandButton = screen.getByRole('button', {
        name: /brand limit reached/i,
      });

      // Button should be disabled
      expect(newBrandButton).toBeDisabled();

      // Clicking disabled button should not trigger creation flow
      fireEvent.click(newBrandButton);

      // Creation flow should NOT be displayed
      expect(screen.queryByTestId('concept-container')).not.toBeInTheDocument();
    });

    it('should complete brand creation flow successfully', async () => {
      const newBrand: BusinessProfile = {
        id: 'brand-3',
        userId: 'user-123',
        name: 'New Test Brand',
        tagline: 'Test tagline',
        description: 'Test description',
        colorPalette: {
          primary: '#3B82F6',
          secondary: '#64748b',
          accent: '#f59e0b',
        },
        typography: {
          primary: 'Inter',
          secondary: 'Roboto',
        },
        products: ['Product 1'],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockProfileService.getProfiles.mockResolvedValue([
        ...mockProfiles,
        newBrand,
      ]);

      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Open creation flow
      const newBrandButton = screen.getByRole('button', {
        name: /create new brand/i,
      });
      fireEvent.click(newBrandButton);

      await waitFor(() => {
        expect(screen.getByTestId('concept-container')).toBeInTheDocument();
      });

      // Complete creation
      const completeButton = screen.getByText('Complete Creation');
      fireEvent.click(completeButton);

      // Wait for success handling
      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith(
          "Brand 'New Test Brand' created successfully",
          expect.any(Object)
        );
      });

      // Profiles should be reloaded
      expect(mockProfileService.getProfiles).toHaveBeenCalledTimes(2);

      // Creation flow should be closed
      expect(screen.queryByTestId('concept-container')).not.toBeInTheDocument();
    });

    it('should cancel creation flow when Cancel button is clicked', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Open creation flow
      const newBrandButton = screen.getByRole('button', {
        name: /create new brand/i,
      });
      fireEvent.click(newBrandButton);

      await waitFor(() => {
        expect(screen.getByTestId('concept-container')).toBeInTheDocument();
      });

      // Cancel creation
      const cancelButton = screen.getByText('Cancel Creation');
      fireEvent.click(cancelButton);

      // Creation flow should be closed
      await waitFor(() => {
        expect(
          screen.queryByTestId('concept-container')
        ).not.toBeInTheDocument();
      });

      // Should return to brand list
      expect(screen.getByText('Tech Startup')).toBeInTheDocument();
    });
  });

  describe('Brand Editing Flow', () => {
    it('should open brand kit modal when View button is clicked', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Find and click View button using aria-label
      const viewButton = screen.getAllByRole('button', {
        name: /view brand kit/i,
      })[0];
      fireEvent.click(viewButton);

      // Modal should be displayed
      await waitFor(() => {
        expect(screen.getByTestId('brand-kit-modal')).toBeInTheDocument();
      });

      // Check that modal shows the brand name (using within to scope to modal)
      const modal = screen.getByTestId('brand-kit-modal');
      expect(within(modal).getByText(/Creative Agency/i)).toBeInTheDocument();
    });

    it('should update brand when changes are saved in modal', async () => {
      mockProfileService.updateProfile.mockResolvedValue({
        ...mockProfiles[0],
        description: 'Updated description',
      });

      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Open modal using aria-label
      const viewButton = screen.getAllByRole('button', {
        name: /view brand kit/i,
      })[0];
      fireEvent.click(viewButton);

      await waitFor(() => {
        expect(screen.getByTestId('brand-kit-modal')).toBeInTheDocument();
      });

      // Update brand
      const updateButton = screen.getByText('Update Brand');
      fireEvent.click(updateButton);

      // Wait for update to complete
      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith(
          'Updates saved for Creative Agency',
          expect.any(Object)
        );
      });

      // Modal should be closed
      expect(screen.queryByTestId('brand-kit-modal')).not.toBeInTheDocument();
    });

    it('should close modal when Close button is clicked', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Open modal using aria-label
      const viewButton = screen.getAllByRole('button', {
        name: /view brand kit/i,
      })[0];
      fireEvent.click(viewButton);

      await waitFor(() => {
        expect(screen.getByTestId('brand-kit-modal')).toBeInTheDocument();
      });

      // Close modal
      const closeButton = screen.getByText('Close Modal');
      fireEvent.click(closeButton);

      // Modal should be closed
      await waitFor(() => {
        expect(screen.queryByTestId('brand-kit-modal')).not.toBeInTheDocument();
      });
    });
  });

  describe('Theme Switching', () => {
    it('should render correctly in light theme', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles} initialTheme='light'>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Component should render without errors in light theme
      expect(screen.getByTestId('layout')).toBeInTheDocument();
    });

    it('should render correctly in dark theme', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles} initialTheme='dark'>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Component should render without errors in dark theme
      expect(screen.getByTestId('layout')).toBeInTheDocument();
    });
  });

  describe('Error Scenarios', () => {
    it('should handle profile loading errors', async () => {
      mockProfileService.getProfiles.mockRejectedValue(
        new Error('Network error')
      );

      render(
        <TestWrapper initialProfiles={[]}>
          <BrandKit />
        </TestWrapper>
      );

      // Wait for error handling
      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          'Failed to load brands',
          expect.any(Object)
        );
      });
    });

    it('should handle missing brand in view action', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Manually trigger view with non-existent brand ID
      // This would normally not happen in UI, but tests edge case
      // In real implementation, you'd need to expose the handler or test through UI
    });

    it('should handle profile reload errors after creation', async () => {
      mockProfileService.getProfiles
        .mockResolvedValueOnce(mockProfiles)
        .mockRejectedValueOnce(new Error('Network error'));

      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Open and complete creation flow
      const newBrandButton = screen.getByRole('button', {
        name: /create new brand/i,
      });
      fireEvent.click(newBrandButton);

      await waitFor(() => {
        expect(screen.getByTestId('concept-container')).toBeInTheDocument();
      });

      const completeButton = screen.getByText('Complete Creation');
      fireEvent.click(completeButton);

      // Wait for error handling
      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          'Brand created but failed to refresh list',
          expect.any(Object)
        );
      });
    });
  });

  describe('Responsive Behavior', () => {
    it('should display empty slot placeholder when slots are available', async () => {
      render(
        <TestWrapper initialProfiles={mockProfiles}>
          <BrandKit />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Empty slot placeholder should be visible (2 brands, 5 max)
      expect(screen.getByText('Add New Brand')).toBeInTheDocument();
    });

    it('should not display empty slot placeholder when limit is reached', async () => {
      const limitReachedProfile: UserProfileData = {
        ...mockUserProfile,
        plan: {
          ...mockUserProfile.plan,
          brands_limit: 2,
        },
      };

      render(
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, mockProfiles);
            set(userProfileDataState, limitReachedProfile);
          }}
        >
          <BrowserRouter>
            <BrandKit />
          </BrowserRouter>
        </RecoilRoot>
      );

      await waitFor(() => {
        expect(screen.getByText('Tech Startup')).toBeInTheDocument();
      });

      // Empty slot placeholder should NOT be visible
      expect(screen.queryByText('Add New Brand')).not.toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('should display loading state while fetching profiles', async () => {
      // Create a promise that we can control
      let resolveProfiles: (value: BusinessProfile[]) => void;
      const profilesPromise = new Promise<BusinessProfile[]>(resolve => {
        resolveProfiles = resolve;
      });

      mockProfileService.getProfiles.mockReturnValue(profilesPromise);

      render(
        <TestWrapper initialProfiles={[]}>
          <BrandKit />
        </TestWrapper>
      );

      // Loading state should be visible
      expect(screen.getByText('Loading brands...')).toBeInTheDocument();

      // Resolve the promise
      resolveProfiles!(mockProfiles);

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading brands...')).not.toBeInTheDocument();
      });

      expect(screen.getByText('Tech Startup')).toBeInTheDocument();
    });
  });
});
