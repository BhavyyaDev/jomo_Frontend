import type { BusinessProfile } from '../state/atoms';
import type { 
  CreateProfileData, 
  UpdateProfileData, 
  ProfileFilters,
  ImageUploadResult,
  ImageUploadOptions
} from '../types/profile';

// Mock API base URL - replace with actual API endpoint
// const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

class ProfileService {
  // Future API integration method
  // private async request<T>(
  //   endpoint: string,
  //   options: RequestInit = {}
  // ): Promise<T> {
  //   const url = `${API_BASE_URL}${endpoint}`;
    
  //   try {
  //     const response = await fetch(url, {
  //       headers: {
  //         'Content-Type': 'application/json',
  //         // Add auth header when available
  //         // 'Authorization': `Bearer ${getAuthToken()}`,
  //         ...options.headers,
  //       },
  //       ...options,
  //     });

  //     if (!response.ok) {
  //       const error = await response.json().catch(() => ({ message: 'Request failed' }));
  //       throw new Error(error.message || `HTTP ${response.status}`);
  //     }

  //     return response.json();
  //   } catch (error) {
  //     console.error('API request failed:', error);
  //     throw error;
  //   }
  // }

  // Profile CRUD operations
  async getProfiles(filters?: ProfileFilters): Promise<BusinessProfile[]> {
    // For future API integration:
    // const params = new URLSearchParams();
    // if (filters?.search) params.append('search', filters.search);
    // if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    // if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);
    // const queryString = params.toString();
    // const endpoint = `/profiles${queryString ? `?${queryString}` : ''}`;

    // Mock implementation - replace with actual API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockProfiles: BusinessProfile[] = [
          {
            id: '1',
            userId: 'user1',
            name: 'TechFlow Solutions',
            tagline: 'Streamlining business through technology',
            description: 'We specialize in creating custom software solutions that help businesses automate their processes and increase efficiency. Our team of experienced developers works closely with clients to understand their unique needs and deliver tailored solutions.',
            logo: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop&crop=center',
            colorPalette: {
              primary: '#3B82F6',
              secondary: '#1E40AF',
              accent: '#F59E0B',
            },
            typography: {
              primary: 'Inter',
              secondary: 'Roboto',
            },
            address: {
              street: '123 Tech Avenue',
              city: 'San Francisco',
              state: 'CA',
              country: 'US',
              zipCode: '94105',
            },
            products: ['Custom Software Development', 'Business Process Automation', 'Cloud Migration', 'Technical Consulting'],
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-15'),
          },
          {
            id: '2',
            userId: 'user1',
            name: 'Green Earth Landscaping',
            tagline: 'Creating beautiful, sustainable outdoor spaces',
            description: 'Transform your outdoor space with our eco-friendly landscaping services. We design and maintain gardens, lawns, and outdoor areas using sustainable practices and native plants to create beautiful spaces that are good for the environment.',
            logo: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=150&h=150&fit=crop&crop=center',
            colorPalette: {
              primary: '#10B981',
              secondary: '#059669',
              accent: '#84CC16',
            },
            typography: {
              primary: 'Poppins',
              secondary: 'Open Sans',
            },
            address: {
              street: '456 Garden Lane',
              city: 'Portland',
              state: 'OR',
              country: 'US',
              zipCode: '97201',
            },
            products: ['Garden Design', 'Lawn Maintenance', 'Tree Services', 'Irrigation Systems', 'Sustainable Landscaping'],
            createdAt: new Date('2024-01-10'),
            updatedAt: new Date('2024-01-20'),
          },
          {
            id: '3',
            userId: 'user1',
            name: 'Artisan Coffee Roasters',
            tagline: 'Crafting the perfect cup, one bean at a time',
            description: 'We are passionate about coffee and dedicated to bringing you the finest, freshly roasted beans from around the world. Our small-batch roasting process ensures maximum flavor and quality in every cup.',
            logo: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=150&h=150&fit=crop&crop=center',
            colorPalette: {
              primary: '#92400E',
              secondary: '#451A03',
              accent: '#F59E0B',
            },
            typography: {
              primary: 'Montserrat',
              secondary: 'Lato',
            },
            address: {
              street: '789 Roast Street',
              city: 'Seattle',
              state: 'WA',
              country: 'US',
              zipCode: '98101',
            },
            products: ['Specialty Coffee Beans', 'Custom Blends', 'Coffee Equipment', 'Barista Training', 'Corporate Catering'],
            createdAt: new Date('2024-01-05'),
            updatedAt: new Date('2024-01-25'),
          },
          {
            id: '4',
            userId: 'user1',
            name: 'Wellness Studio',
            tagline: 'Your journey to health and wellness starts here',
            description: 'A holistic wellness center offering yoga classes, meditation sessions, massage therapy, and nutritional counseling. We believe in treating the whole person - mind, body, and spirit - to achieve optimal health and well-being.',
            logo: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=150&h=150&fit=crop&crop=center',
            colorPalette: {
              primary: '#8B5CF6',
              secondary: '#7C3AED',
              accent: '#EC4899',
            },
            typography: {
              primary: 'Nunito',
              secondary: 'Source Sans Pro',
            },
            products: ['Yoga Classes', 'Meditation Sessions', 'Massage Therapy', 'Nutritional Counseling', 'Wellness Workshops'],
            createdAt: new Date('2024-01-12'),
            updatedAt: new Date('2024-01-28'),
          },
          {
            id: '5',
            userId: 'user1',
            name: 'Urban Architecture Studio',
            tagline: 'Designing spaces that inspire and endure',
            description: 'We create innovative architectural solutions for residential, commercial, and public spaces. Our designs blend functionality with aesthetic appeal, always considering sustainability and the human experience within the built environment.',
            logo: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=150&h=150&fit=crop&crop=center',
            colorPalette: {
              primary: '#374151',
              secondary: '#1F2937',
              accent: '#06B6D4',
            },
            typography: {
              primary: 'Inter',
              secondary: 'Roboto',
            },
            address: {
              street: '321 Design Boulevard',
              city: 'New York',
              state: 'NY',
              country: 'US',
              zipCode: '10001',
            },
            products: ['Residential Design', 'Commercial Architecture', 'Interior Design', 'Urban Planning', '3D Visualization'],
            createdAt: new Date('2024-01-08'),
            updatedAt: new Date('2024-01-22'),
          },
          {
            id: '6',
            userId: 'user1',
            name: 'Fresh Bites Catering',
            tagline: 'Delicious, fresh food for every occasion',
            description: 'From intimate dinner parties to large corporate events, we provide exceptional catering services using only the freshest, locally-sourced ingredients. Our experienced chefs create memorable culinary experiences tailored to your specific needs.',
            logo: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=150&h=150&fit=crop&crop=center',
            colorPalette: {
              primary: '#EF4444',
              secondary: '#DC2626',
              accent: '#F97316',
            },
            typography: {
              primary: 'Poppins',
              secondary: 'Inter',
            },
            address: {
              street: '654 Culinary Way',
              city: 'Austin',
              state: 'TX',
              country: 'US',
              zipCode: '78701',
            },
            products: ['Corporate Catering', 'Wedding Catering', 'Private Events', 'Meal Prep Services', 'Cooking Classes'],
            createdAt: new Date('2024-01-03'),
            updatedAt: new Date('2024-01-18'),
          },
        ];

        // Apply filters
        let filteredProfiles = mockProfiles;
        if (filters?.search) {
          const searchLower = filters.search.toLowerCase();
          filteredProfiles = mockProfiles.filter(profile =>
            profile.name.toLowerCase().includes(searchLower) ||
            profile.tagline.toLowerCase().includes(searchLower) ||
            profile.description.toLowerCase().includes(searchLower)
          );
        }

        // Apply sorting
        if (filters?.sortBy) {
          filteredProfiles.sort((a, b) => {
            const aValue = a[filters.sortBy!];
            const bValue = b[filters.sortBy!];
            const order = filters.sortOrder === 'desc' ? -1 : 1;
            
            if (aValue < bValue) return -1 * order;
            if (aValue > bValue) return 1 * order;
            return 0;
          });
        }

        resolve(filteredProfiles);
      }, 300);
    });
  }

  async getProfile(id: string): Promise<BusinessProfile> {
    // Mock implementation
    return new Promise(async (resolve, reject) => {
      setTimeout(async () => {
        // Get all profiles and find the one with matching ID
        const allProfiles = await this.getProfiles();
        const profile = allProfiles.find(p => p.id === id);
        
        if (profile) {
          resolve(profile);
        } else {
          reject(new Error('Profile not found'));
        }
      }, 300);
    });
  }

  async createProfile(data: CreateProfileData): Promise<BusinessProfile> {
    // Mock implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        const newProfile: BusinessProfile = {
          id: Math.random().toString(36).substring(2, 11),
          userId: 'current-user-id',
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        resolve(newProfile);
      }, 800);
    });
  }

  async updateProfile(id: string, data: UpdateProfileData): Promise<BusinessProfile> {
    // Mock implementation
    return new Promise(async (resolve, reject) => {
      setTimeout(async () => {
        try {
          const existingProfile = await this.getProfile(id);
          const updatedProfile: BusinessProfile = {
            ...existingProfile,
            ...data,
            id, // Ensure ID doesn't change
            userId: existingProfile.userId, // Preserve userId
            createdAt: existingProfile.createdAt, // Preserve creation date
            updatedAt: new Date(), // Update the modification date
          };
          resolve(updatedProfile);
        } catch (error) {
          reject(error);
        }
      }, 600);
    });
  }

  async deleteProfile(id: string): Promise<void> {
    // Mock implementation
    return new Promise(async (resolve, reject) => {
      setTimeout(async () => {
        try {
          // Check if profile exists
          await this.getProfile(id);
          // If we get here, profile exists and can be "deleted"
          resolve();
        } catch (error) {
          reject(error);
        }
      }, 300);
    });
  }

  // Image upload functionality
  async uploadImage(file: File, options?: ImageUploadOptions): Promise<ImageUploadResult> {
    return new Promise((resolve, reject) => {
      // Validate file size
      const maxSize = options?.maxSize || 5 * 1024 * 1024; // 5MB default
      if (file.size > maxSize) {
        reject(new Error(`File size must be less than ${maxSize / 1024 / 1024}MB`));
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
          (blob) => {
            if (blob) {
              // Mock upload - in real implementation, upload to cloud storage
              const url = URL.createObjectURL(blob);
              resolve({
                url,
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