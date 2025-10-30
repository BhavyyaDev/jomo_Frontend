import type { BusinessProfile } from '../state/atoms';
import type {
  CreateProfileData,
  UpdateProfileData,
  ProfileFilters,
  ImageUploadResult,
  ImageUploadOptions,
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

class ProfileService {
  // Convert API profile to internal format
  private convertApiProfile(apiProfile: ApiProfile): BusinessProfile {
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
  }

  // Convert internal format to API format
  private convertToApiFormat(data: CreateProfileData | UpdateProfileData): any {
    const colorPalette = [];

    if ('colorPalette' in data && data.colorPalette) {
      if (data.colorPalette.primary) {
        colorPalette.push({ name: 'Primary', hex: data.colorPalette.primary });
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
  }

  // Profile CRUD operations
  async getProfiles(filters?: ProfileFilters): Promise<BusinessProfile[]> {
    try {
      // If there's a search query, use the search API
      if (filters?.search && filters.search.trim()) {
        return await this.searchProfiles(filters.search, filters);
      }

      // Build query parameters for regular profiles API
      const params = new URLSearchParams();
      params.append('page', '1');
      params.append('limit', '50'); // Get more profiles for client-side filtering
      params.append('active', 'true');

      const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles?${params.toString()}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profiles');
      }

      const data: ProfilesResponse = await response.json();

      if (!data.success) {
        throw new Error('Failed to fetch profiles');
      }

      // Convert API profiles to internal format
      let profiles = data.profiles.map((profile: ApiProfile) =>
        this.convertApiProfile(profile)
      );

      // Apply client-side sorting since API doesn't support it yet
      if (filters?.sortBy) {
        profiles.sort((a: BusinessProfile, b: BusinessProfile) => {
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
  }

  // Search profiles using the search API
  async searchProfiles(
    query: string,
    filters?: ProfileFilters
  ): Promise<BusinessProfile[]> {
    try {
      const params = new URLSearchParams();
      params.append('q', query.trim());
      params.append('page', '1');
      params.append('limit', '50');

      const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles/search?${params.toString()}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to search profiles');
      }

      const data: SearchResponse = await response.json();

      if (!data.success) {
        throw new Error('Failed to search profiles');
      }

      // Convert API profiles to internal format
      let profiles = data.profiles.map((profile: ApiProfile) =>
        this.convertApiProfile(profile)
      );

      // Apply client-side sorting
      if (filters?.sortBy) {
        profiles.sort((a: BusinessProfile, b: BusinessProfile) => {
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
  }

  async getProfile(id: string): Promise<BusinessProfile> {
    try {
      // For now, get all profiles and find the one with matching ID
      // In the future, implement a dedicated GET /api/profiles/:id endpoint
      const allProfiles = await this.getProfiles();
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
  }

  async createProfile(data: CreateProfileData): Promise<BusinessProfile> {
    try {
      const apiData = this.convertToApiFormat(data);
      const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      if (!response.ok) {
        throw new Error('Failed to create profile');
      }

      const result: CreateProfileResponse = await response.json();

      if (!result.success) {
        throw new Error('Failed to create profile');
      }

      return this.convertApiProfile(result.profile);
    } catch (error) {
      console.error('Failed to create profile:', error);
      throw error;
    }
  }

  async updateProfile(
    id: string,
    data: UpdateProfileData
  ): Promise<BusinessProfile> {
    try {
      const apiData = this.convertToApiFormat(data);
      const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles/${id}`;

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      const result: CreateProfileResponse = await response.json();

      if (!result.success) {
        throw new Error('Failed to update profile');
      }

      return this.convertApiProfile(result.profile);
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  }

  async deleteProfile(id: string): Promise<void> {
    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/api/profiles/${id}`;

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete profile');
      }
    } catch (error) {
      console.error('Failed to delete profile:', error);
      throw error;
    }
  }

  // Image upload functionality
  async uploadImage(
    file: File,
    options?: ImageUploadOptions
  ): Promise<ImageUploadResult> {
    return new Promise((resolve, reject) => {
      // Validate file size
      const maxSize = options?.maxSize || 5 * 1024 * 1024; // 5MB default
      if (file.size > maxSize) {
        reject(
          new Error(`File size must be less than ${maxSize / 1024 / 1024}MB`)
        );
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        reject(new Error('File must be an image'));
        return;
      }

      // Create image element to get dimensions
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        const { width, height } = img;
        const maxWidth = options?.maxWidth || 1200;
        const maxHeight = options?.maxHeight || 1200;
        const quality = options?.quality || 0.8;

        // Calculate new dimensions
        let newWidth = width;
        let newHeight = height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          newWidth = width * ratio;
          newHeight = height * ratio;
        }

        // Set canvas dimensions
        canvas.width = newWidth;
        canvas.height = newHeight;

        // Draw and compress image
        ctx?.drawImage(img, 0, 0, newWidth, newHeight);

        canvas.toBlob(
          blob => {
            if (blob) {
              const imageFile = new File(
                [blob],
                file.name,
                {type: blob.type}
              );
              const url = URL.createObjectURL(blob);
              resolve({
                url,
                imageFile,
                thumbnailUrl: url, // In real implementation, generate thumbnail
                width: newWidth,
                height: newHeight,
                size: blob.size,
              });
            } else {
              reject(new Error('Failed to process image'));
            }
          },
          options?.format || 'image/jpeg',
          quality
        );
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }
}

export const profileService = new ProfileService();
