import { useCallback } from 'react';
import { useApiService } from '../services/apiService';

// API Response Types
export interface GalleryItem {
  _id: string;
  userId: string;
  profileId: {
    _id: string;
    name: string;
  };
  templateId: {
    _id: string;
    name: string;
    images: {
      thumbnail: string;
    };
    aspectRatio: {
      width: number;
      height: number;
      ratio: string;
    };
  };
  status: 'queued' | 'pending' | 'processing' | 'completed' | 'failed';
  aiProvider: {
    llm: string;
    diffusion: string;
  };
  prompt?: {
    generated: string;
    parameters: {
      llmProvider: string;
      generationTime: number;
      profileId: string;
      templateId: string;
    };
    generatedAt: string;
  };
  timing?: {
    promptGenerationTime: number;
  };
  error?: {
    message: string;
    code: string;
    provider: string;
    details: Record<string, unknown>;
    occurredAt: string;
  };
  result?: {
    imageUrl: string;
    imagekitFileId?: string;
    thumbnailUrl?: string;
    metadata?: {
      model: string;
      aspectRatio: string;
      styleType: string;
      seed: number;
      isPublic: boolean;
      resolution: string;
      isImageSafe: boolean;
      baseImages?: Array<{
        url: string;
        thumbnailUrl: string;
      }>;
    };
    generatedAt?: string;
  };
  generationContext?: {
    posterType: 'wish' | 'cta' | 'awareness';
    posterSpecs?: {
      aspectRatio?: string;
      quality?: number;
    };
  };
  creditsReserved: number;
  retryCount: number;
  priority: 'normal' | 'high' | 'low';
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
}

interface GalleryResponse {
  success: boolean;
  history: GalleryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: {
    status?: string;
    templateId?: string;
    profileId?: string;
    dateFrom?: string;
    dateTo?: string;
  };
}

export interface GalleryFilters {
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  templateId?: string;
  profileId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'completedAt';
  sortOrder?: 'asc' | 'desc';
}

interface StatusCounts {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  total: number;
}

export function useGalleryService() {
  const { callApi } = useApiService();

  // Get gallery items with filters and pagination - now includes status counts
  const getGalleryItems = useCallback(
    async (
      filters: GalleryFilters = {},
      page: number = 1,
      limit: number = 20
    ): Promise<{
      data: GalleryItem[];
      total: number;
      page: number;
      limit: number;
      hasMore: boolean;
      statusCounts: StatusCounts;
    }> => {
      try {
        // Build query parameters
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());
        params.append('includeStatusCounts', 'true'); // Request status counts

        // Add filters to params
        if (filters.status) {
          params.append('status', filters.status);
        }

        if (filters.templateId) {
          params.append('templateId', filters.templateId);
        }

        if (filters.profileId) {
          params.append('profileId', filters.profileId);
        }

        if (filters.dateFrom) {
          params.append('dateFrom', filters.dateFrom);
        }

        if (filters.dateTo) {
          params.append('dateTo', filters.dateTo);
        }

        // Add sorting
        if (filters.sortBy) {
          params.append('sortBy', filters.sortBy);
        } else {
          params.append('sortBy', 'createdAt'); // default
        }

        if (filters.sortOrder) {
          params.append('sortOrder', filters.sortOrder);
        } else {
          params.append('sortOrder', 'desc'); // default
        }

        const url = `${import.meta.env.VITE_API_BASE_URL}/api/posters/history?${params.toString()}`;
        const response = await callApi<
          GalleryResponse & { statusCounts?: StatusCounts }
        >(url, {
          method: 'GET',
        });

        if (!response.success) {
          throw new Error('Failed to fetch gallery items');
        }

        // If API doesn't provide status counts, calculate them from all data
        let statusCounts: StatusCounts;
        if (response.statusCounts) {
          statusCounts = response.statusCounts;
        } else {
          // Fallback: get all items to calculate counts (remove this once API supports it)
          const allItemsResponse = await callApi<GalleryResponse>(
            `${import.meta.env.VITE_API_BASE_URL}/api/posters/history?limit=1000`,
            {
              method: 'GET',
            }
          );

          const allItems = allItemsResponse.success
            ? allItemsResponse.history
            : [];

          // 1. Define a "timeout" (e.g., 30 minutes ago), only those pending items created in the last 30 minutes will be counted
          const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);

          statusCounts = {
            // 2. Add a time check ONLY for pending items
            pending: allItems.filter(
              item =>
                item.status === 'pending' &&
                new Date(item.createdAt) >= thirtyMinutesAgo
            ).length,

            // (All other counts remain the same)
            processing: allItems.filter(item => item.status === 'processing')
              .length,
            completed: allItems.filter(item => item.status === 'completed')
              .length,
            failed: allItems.filter(item => item.status === 'failed').length,
            total: allItems.length,
          };
        }

        return {
          data: response.history,
          total: response.pagination.total,
          page: response.pagination.page,
          limit: response.pagination.limit,
          hasMore: response.pagination.hasNext,
          statusCounts,
        };
      } catch (error) {
        console.error('Failed to fetch gallery items:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Get single gallery item
  const getGalleryItem = useCallback(
    async (id: string): Promise<GalleryItem | null> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/posters/${id}`;
        const response = await callApi<{
          success: boolean;
          poster: GalleryItem;
        }>(url, {
          method: 'GET',
        });

        if (!response.success) {
          return null;
        }

        return response.poster;
      } catch (error) {
        console.error('Failed to fetch gallery item:', error);
        return null;
      }
    },
    [callApi]
  );

  // Delete gallery item
  const deleteGalleryItem = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/posters/${id}`;
        await callApi(url, {
          method: 'DELETE',
        });
        return true;
      } catch (error) {
        console.error('Failed to delete gallery item:', error);
        return false;
      }
    },
    [callApi]
  );

  // Retry failed generation
  const retryGeneration = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/posters/${id}/retry`;
        await callApi(url, {
          method: 'POST',
        });
        return true;
      } catch (error) {
        console.error('Failed to retry generation:', error);
        return false;
      }
    },
    [callApi]
  );

  return {
    getGalleryItems,
    getGalleryItem,
    deleteGalleryItem,
    retryGeneration,
  };
}
