import { useCallback } from 'react';
import { useApiService } from '../services/apiService';
import type { BusinessProfile } from '../state/atoms';
import type {
  CreateProfileData,
  UpdateProfileData,
  ProfileFilters,
} from '../types/profile';

// API Response Types
interface ApiProfile {
  _id: string;
  userId: string;
  name: string;
  tagline: string;
  description: string;
  logo?: string;
  colorPalette: Array<{
    name: string;
    hex: string;
    _id: string;
  }>;
  typography: {
    primary: string;
    secondary: string;
  };
  address?: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  products: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface ProfilesResponse {
  success: boolean;
  profiles: ApiProfile[];
  planInfo: {
    currentCount: number;
    limit: number;
    planName: string;
    canCreateMore: boolean;
  };
  pagination: {
    total: number;
    limit: number;
    skip: number;
    hasMore: boolean;
  };
}

interface SearchResponse {
  success: boolean;
  profiles: ApiProfile[];
  searchText: string;
  pagination: {
    limit: number;
    skip: number;
    hasMore: boolean;
  };
}

interface CreateProfileResponse {
  success: boolean;
  profile: ApiProfile;
}

export function useProfileService() {
  const { callApi } = useApiService();

  // Convert API profile to internal format
  const convertApiProfile = useCallback(
    (apiProfile: ApiProfile): BusinessProfile => {
      // Convert color palette array to object format
      const colorPalette = {
        primary: apiProfile.colorPalette[0]?.hex || '#3B82F6',
        secondary: apiProfile.colorPalette[1]?.hex || '#64748b',
        accent: apiProfile.colorPalette[2]?.hex || '#f59e0b',
      };

      return {
        id: apiProfile._id,
        userId: apiProfile.userId,
        name: apiProfile.name,
        tagline: apiProfile.tagline,
        description: apiProfile.description,
        logo: apiProfile.logo,
        colorPalette,
        typography: apiProfile.typography,
        address: apiProfile.address,
        products: apiProfile.products,
        createdAt: new Date(apiProfile.createdAt),
        updatedAt: new Date(apiProfile.updatedAt),
      };
    },
    []
  );

  // Convert internal format to API format
  const convertToApiFormat = useCallback(
    (data: CreateProfileData | UpdateProfileData): any => {
      const colorPalette = [];

      if ('colorPalette' in data && data.colorPalette) {
        if (data.colorPalette.primary) {
          colorPalette.push({
            name: 'Primary',
            hex: data.colorPalette.primary,
          });
        }
        if (data.colorPalette.secondary) {
          colorPalette.push({
            name: 'Secondary',
            hex: data.colorPalette.secondary,
          });
        }
        if (data.colorPalette.accent) {
          colorPalette.push({ name: 'Accent', hex: data.colorPalette.accent });
        }
      }

      return {
        ...data,
        colorPalette,
      };
    },
    []
  );

  // Search profiles using the search API
  const searchProfiles = useCallback(
    async (
      query: string,
      filters?: ProfileFilters
    ): Promise<BusinessProfile[]> => {
      try {
        const params = new URLSearchParams();
        params.append('q', query.trim());
        params.append('page', '1');
        params.append('limit', '50');

        const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles/search?${params.toString()}`;
        const response = await callApi<SearchResponse>(url);

        if (!response.success) {
          throw new Error('Failed to search profiles');
        }

        // Convert API profiles to internal format
        const profiles = response.profiles.map(profile =>
          convertApiProfile(profile)
        );

        // Apply client-side sorting
        if (filters?.sortBy) {
          profiles.sort((a, b) => {
            const aValue = a[filters.sortBy!];
            const bValue = b[filters.sortBy!];
            const order = filters.sortOrder === 'desc' ? -1 : 1;

            if (aValue < bValue) return -1 * order;
            if (aValue > bValue) return 1 * order;
            return 0;
          });
        }

        return profiles;
      } catch (error) {
        console.error('Failed to search profiles:', error);
        throw error;
      }
    },
    [callApi, convertApiProfile]
  );

  // Get all profiles
  const getProfiles = useCallback(
    async (filters?: ProfileFilters): Promise<BusinessProfile[]> => {
      try {
        // If there's a search query, use the search API
        if (filters?.search && filters.search.trim()) {
          return await searchProfiles(filters.search, filters);
        }

        // Build query parameters for regular profiles API
        const params = new URLSearchParams();
        params.append('page', '1');
        params.append('limit', '50'); // Get more profiles for client-side filtering
        params.append('active', 'true');

        const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles?${params.toString()}`;
        const response = await callApi<ProfilesResponse>(url);

        if (!response.success) {
          throw new Error('Failed to fetch profiles');
        }

        // Convert API profiles to internal format
        const profiles = response.profiles.map(profile =>
          convertApiProfile(profile)
        );

        // Apply client-side sorting since API doesn't support it yet
        if (filters?.sortBy) {
          profiles.sort((a, b) => {
            const aValue = a[filters.sortBy!];
            const bValue = b[filters.sortBy!];
            const order = filters.sortOrder === 'desc' ? -1 : 1;

            if (aValue < bValue) return -1 * order;
            if (aValue > bValue) return 1 * order;
            return 0;
          });
        }

        return profiles;
      } catch (error) {
        console.error('Failed to fetch profiles:', error);
        throw error;
      }
    },
    [callApi, convertApiProfile, searchProfiles]
  );

  // Get single profile
  const getProfile = useCallback(
    async (id: string): Promise<BusinessProfile> => {
      try {
        // For now, get all profiles and find the one with matching ID
        // In the future, implement a dedicated GET /api/profiles/:id endpoint
        const allProfiles = await getProfiles();
        const profile = allProfiles.find(p => p.id === id);

        if (profile) {
          return profile;
        } else {
          throw new Error('Profile not found');
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        throw error;
      }
    },
    [getProfiles]
  );

  // Create profile
  const createProfile = useCallback(
    async (data: CreateProfileData): Promise<BusinessProfile> => {
      try {
        const apiData = convertToApiFormat(data);
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles`;

        const response = await callApi<CreateProfileResponse>(url, {
          method: 'POST',
          body: JSON.stringify(apiData),
        });

        if (!response.success) {
          throw new Error('Failed to create profile');
        }

        return convertApiProfile(response.profile);
      } catch (error) {
        console.error('Failed to create profile:', error);
        throw error;
      }
    },
    [callApi, convertApiProfile, convertToApiFormat]
  );

  // Update profile
  const updateProfile = useCallback(
    async (id: string, data: UpdateProfileData): Promise<BusinessProfile> => {
      try {
        const apiData = convertToApiFormat(data);
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles/${id}`;

        const response = await callApi<CreateProfileResponse>(url, {
          method: 'PUT',
          body: JSON.stringify(apiData),
        });

        if (!response.success) {
          throw new Error('Failed to update profile');
        }

        return convertApiProfile(response.profile);
      } catch (error) {
        console.error('Failed to update profile:', error);
        throw error;
      }
    },
    [callApi, convertApiProfile, convertToApiFormat]
  );

  // Delete profile
  const deleteProfile = useCallback(
    async (id: string): Promise<void> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles/${id}`;

        await callApi(url, {
          method: 'DELETE',
        });
      } catch (error) {
        console.error('Failed to delete profile:', error);
        throw error;
      }
    },
    [callApi]
  );

  return {
    getProfiles,
    getProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    searchProfiles,
  };
}
