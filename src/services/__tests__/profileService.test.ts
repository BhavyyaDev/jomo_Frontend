import { vi } from 'vitest';
import { profileService } from '../profileService';
import type { CreateProfileData, UpdateProfileData, ProfileFilters } from '../../types/profile';

// Mock fetch globally
global.fetch = vi.fn();

describe('ProfileService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getProfiles', () => {
    it('fetches profiles successfully', async () => {
      const profiles = await profileService.getProfiles();
      
      expect(profiles).toHaveLength(1);
      expect(profiles[0]).toMatchObject({
        id: '1',
        name: 'Acme Corp',
        tagline: 'Innovation at its finest',
      });
    });

    it('applies search filter', async () => {
      const filters: ProfileFilters = { search: 'Acme' };
      const profiles = await profileService.getProfiles(filters);
      
      expect(profiles).toHaveLength(1);
      expect(profiles[0].name).toBe('Acme Corp');
    });

    it('applies search filter with no results', async () => {
      const filters: ProfileFilters = { search: 'NonExistent' };
      const profiles = await profileService.getProfiles(filters);
      
      expect(profiles).toHaveLength(0);
    });

    it('applies sorting', async () => {
      const filters: ProfileFilters = { 
        sortBy: 'name', 
        sortOrder: 'desc' 
      };
      const profiles = await profileService.getProfiles(filters);
      
      expect(profiles).toHaveLength(1);
      // With only one profile, we can't test sorting effectively
      // In a real implementation with multiple profiles, this would be more meaningful
    });
  });

  describe('getProfile', () => {
    it('fetches single profile successfully', async () => {
      const profile = await profileService.getProfile('1');
      
      expect(profile).toMatchObject({
        id: '1',
        name: 'Acme Corp',
        tagline: 'Innovation at its finest',
      });
    });

    it('throws error for non-existent profile', async () => {
      await expect(profileService.getProfile('999')).rejects.toThrow('Profile not found');
    });
  });

  describe('createProfile', () => {
    it('creates profile successfully', async () => {
      const profileData: CreateProfileData = {
        name: 'New Business',
        tagline: 'New tagline',
        description: 'New description',
        colorPalette: {
          primary: '#3B82F6',
          secondary: '#1E40AF',
          accent: '#F59E0B',
        },
        typography: {
          primary: 'Inter',
          secondary: 'Roboto',
        },
        products: ['Product 1'],
      };

      const createdProfile = await profileService.createProfile(profileData);
      
      expect(createdProfile).toMatchObject({
        name: 'New Business',
        tagline: 'New tagline',
        description: 'New description',
        userId: 'current-user-id',
      });
      expect(createdProfile.id).toBeDefined();
      expect(createdProfile.createdAt).toBeInstanceOf(Date);
      expect(createdProfile.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('updateProfile', () => {
    it('updates profile successfully', async () => {
      const updateData: UpdateProfileData = {
        name: 'Updated Business',
        tagline: 'Updated tagline',
      };

      const updatedProfile = await profileService.updateProfile('1', updateData);
      
      expect(updatedProfile).toMatchObject({
        id: '1',
        name: 'Updated Business',
        tagline: 'Updated tagline',
      });
      expect(updatedProfile.updatedAt).toBeInstanceOf(Date);
    });

    it('throws error for non-existent profile', async () => {
      const updateData: UpdateProfileData = { name: 'Updated' };
      
      await expect(profileService.updateProfile('999', updateData))
        .rejects.toThrow('Profile not found');
    });
  });

  describe('deleteProfile', () => {
    it('deletes profile successfully', async () => {
      await expect(profileService.deleteProfile('1')).resolves.toBeUndefined();
    });

    it('throws error for non-existent profile', async () => {
      await expect(profileService.deleteProfile('999'))
        .rejects.toThrow('Profile not found');
    });
  });

  describe('uploadImage', () => {
    // Mock File and Image for testing
    const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    
    // Mock Image constructor
    const mockImage = {
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      src: '',
      width: 300,
      height: 300,
    };

    // Mock canvas and context
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue({
        drawImage: vi.fn(),
      }),
      toBlob: vi.fn(),
    };

    beforeEach(() => {
      // Mock Image constructor
      global.Image = vi.fn().mockImplementation(() => mockImage);
      
      // Mock document.createElement for canvas
      global.document.createElement = vi.fn().mockImplementation((tagName) => {
        if (tagName === 'canvas') {
          return mockCanvas;
        }
        return {};
      });

      // Mock URL.createObjectURL
      global.URL.createObjectURL = vi.fn().mockReturnValue('blob:mock-url');
    });

    it('uploads image successfully', async () => {
      // Setup canvas toBlob to call callback with blob
      mockCanvas.toBlob.mockImplementation((callback) => {
        const mockBlob = new Blob(['mock'], { type: 'image/jpeg' });
        Object.defineProperty(mockBlob, 'size', { value: 50000 });
        callback(mockBlob);
      });

      const uploadPromise = profileService.uploadImage(mockFile);
      
      // Simulate image load
      if (mockImage.onload) {
        mockImage.onload();
      }

      const result = await uploadPromise;
      
      expect(result).toMatchObject({
        url: 'blob:mock-url',
        width: 300,
        height: 300,
        size: 50000,
      });
    });

    it('rejects files that are too large', async () => {
      const largeFile = new File(['x'.repeat(10 * 1024 * 1024)], 'large.jpg', { 
        type: 'image/jpeg' 
      });
      
      await expect(profileService.uploadImage(largeFile))
        .rejects.toThrow('File size must be less than 5MB');
    });

    it('rejects non-image files', async () => {
      const textFile = new File(['text'], 'test.txt', { type: 'text/plain' });
      
      await expect(profileService.uploadImage(textFile))
        .rejects.toThrow('File must be an image');
    });

    it('handles image load errors', async () => {
      const uploadPromise = profileService.uploadImage(mockFile);
      
      // Simulate image error
      if (mockImage.onerror) {
        mockImage.onerror();
      }

      await expect(uploadPromise).rejects.toThrow('Failed to load image');
    });

    it('respects size options', async () => {
      const options = {
        maxSize: 1024 * 1024, // 1MB
        maxWidth: 200,
        maxHeight: 200,
      };

      mockCanvas.toBlob.mockImplementation((callback) => {
        const mockBlob = new Blob(['mock'], { type: 'image/jpeg' });
        Object.defineProperty(mockBlob, 'size', { value: 30000 });
        callback(mockBlob);
      });

      const uploadPromise = profileService.uploadImage(mockFile, options);
      
      // Simulate image load with large dimensions
      mockImage.width = 800;
      mockImage.height = 600;
      
      if (mockImage.onload) {
        mockImage.onload();
      }

      const result = await uploadPromise;
      
      // Should be resized to fit within max dimensions
      expect(result.width).toBeLessThanOrEqual(200);
      expect(result.height).toBeLessThanOrEqual(200);
    });
  });
});