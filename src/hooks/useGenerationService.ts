import { useCallback } from 'react';
import { useApiService } from '../services/apiService';
import { success } from 'zod';

// Poster Type
export type PosterType = 'wish' | 'cta' | 'awareness';

// Aspect Ratio Types
export type AspectRatio = '1:1' | '9:16' | '16:9' | '4:3';

// Quality Types
export type Quality = 0.5 | 1 | 2;

// Generation Parameters
export interface GenerationParameters {
  aspectRatio: AspectRatio;
  quality: Quality;
}

// Priority Types
export type GenerationPriority = 'low' | 'normal' | 'high';

// Generation Request
export interface GenerationRequest {
  profileId: string;
  templateId: string;
  priority: GenerationPriority;
  creditsRequired: number;
  posterType: PosterType;
  generationParameters: GenerationParameters;
}

// Enhancement Request
export interface EnhancementRequest {
  jobId: string;
  imageUrl: string;
}

// Job Status Types
export type JobStatus =
  | 'queued'
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed';

// Base Image Structure
export interface BaseImage {
  url: string;
  thumbnailUrl: string;
}

// API Response Types
export interface GenerationJob {
  _id: string;
  id?: string; // Alias for _id
  userId: string;
  profileId: string;
  templateId: string;
  priority: GenerationPriority;
  status: JobStatus;
  externalJobId?: string;
  creditsReserved: number;
  retryCount: number;

  // Full Generation Context
  generationContext: {
    posterType: PosterType;
    diffusionModel:
      | 'nano_banana'
      | 'nano_banana_pro'
      | 'seeddream_4_5'
      | 'gpt_1_5_image'
      | 'midjourney';
    diffusionProvider: 'fal-ai' | 'legnext';
    posterSpecs: {
      aspectRatio?: AspectRatio;
      quality?: Quality;
      [key: string]: any;
    };
    template?: {
      templateId?: string;
      festivalName?: string;
      templateMeta?: any;
    };
    concept?: any;
    creativeBlueprint?: any;
    copywriting?: any;
    prompt?: string;
    enahancementMeta?: any;
  };

  // Generation result
  result: {
    imageUrl?: string; // Final ImageKit URL
    imagekitFileId?: string; // ImageKit file ID
    thumbnailUrl?: string; // Thumbnail URL
    metadata: {
      baseImages?: BaseImage[];
      [key: string]: any;
    };
  };

  // Webhook data (not exposed in API)
  webhookData?: any;

  // Processing timing
  timing?: {
    promptGenerationTime?: number; // milliseconds
    imageGenerationTime?: number; // milliseconds
    totalProcessingTime?: number; // milliseconds
  };

  // Error information
  error?: {
    message?: string;
    code?: string;
    provider?: string;
    details?: any;
    occurredAt?: string;
  };

  // Timestamps
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  updatedAt?: string;
}

export interface CreditReservation {
  reserved: number;
  availableAfter: number;
}

export interface GenerationResponse {
  success: boolean;
  message: string;
  job: GenerationJob;
  creditReservation: CreditReservation;
}

// Job Status Response
export interface JobStatusResponse {
  success: boolean;
  job: GenerationJob;
}

// Generation History Response
export interface GenerationHistoryResponse {
  success: boolean;
  jobs: GenerationJob[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export function useGenerationService() {
  const { callApi } = useApiService();

  // Generate poster
  const generatePoster = useCallback(
    async (
      profileId: string,
      templateId: string,
      posterType: PosterType = 'wish',
      aspectRatio: AspectRatio = '1:1',
      quality: Quality = 1,
      priority: GenerationPriority = 'normal',
      creditsRequired: number = 1
    ): Promise<GenerationResponse> => {
      try {
        const requestBody: GenerationRequest = {
          profileId,
          templateId,
          priority,
          creditsRequired,
          posterType,
          generationParameters: {
            aspectRatio,
            quality,
          },
        };

        console.log(requestBody);

        const url = `${import.meta.env.VITE_API_BASE_URL}/api/posters/generate`;
        const response = await callApi<GenerationResponse>(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        if (!response.success) {
          throw new Error(response.message || 'Failed to generate poster');
        }

        return response;
      } catch (error) {
        console.error('Failed to generate poster:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Enhance image
  const enhanceImage = useCallback(
    async (jobId: string, imageUrl: string): Promise<GenerationResponse> => {
      try {
        const requestBody: EnhancementRequest = {
          jobId,
          imageUrl,
        };

        const url = `${import.meta.env.VITE_API_BASE_URL}/api/posters/enhance`;
        const response = await callApi<GenerationResponse>(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        if (!response.success) {
          throw new Error(response.message || 'Failed to enhance image');
        }

        return response;
      } catch (error) {
        console.error('Failed to enhance image:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Generate multiple posters in parallel
  const generateMultiplePosters = useCallback(
    async (
      profileId: string,
      templateId: string,
      posterTypes: PosterType[],
      aspectRatio: AspectRatio = '1:1',
      quality: Quality = 1,
      priority: GenerationPriority = 'normal'
    ): Promise<{
      successful: number;
      failed: number;
      results: Array<{ type: string; success: boolean; error?: string }>;
    }> => {
      try {
        const promises = posterTypes.map(type =>
          generatePoster(
            profileId,
            templateId,
            type,
            aspectRatio,
            quality,
            priority,
            1
          )
            .then(() => ({ type, success: true }))
            .catch(error => ({
              type,
              success: false,
              error: error.message,
            }))
        );

        const results = await Promise.all(promises);
        const successful = results.filter(r => r.success).length;
        const failed = results.filter(r => !r.success).length;

        return { successful, failed, results };
      } catch (error) {
        console.error('Failed to generate multiple posters:', error);
        throw error;
      }
    },
    [generatePoster]
  );

  // Get job status
  const getJobStatus = useCallback(
    async (jobId: string): Promise<GenerationJob> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/posters/${jobId}`;
        const response = await callApi<JobStatusResponse>(url, {
          method: 'GET',
        });

        if (!response.success) {
          throw new Error('Failed to fetch job status');
        }

        return response.job;
      } catch (error) {
        console.error('Failed to fetch job status:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Get generation history
  const getGenerationHistory = useCallback(
    async (
      profileId: string,
      page: number = 1,
      limit: number = 20,
      status?: JobStatus
    ): Promise<{
      jobs: GenerationJob[];
      total: number;
      page: number;
      limit: number;
      hasMore: boolean;
    }> => {
      try {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());
        params.append('profileId', profileId);

        if (status) {
          params.append('status', status);
        }

        const url = `${import.meta.env.VITE_API_BASE_URL}/api/jobs/history?${params.toString()}`;
        const response = await callApi<GenerationHistoryResponse>(url, {
          method: 'GET',
        });

        if (!response.success) {
          throw new Error('Failed to fetch generation history');
        }
        //done
        return {
          jobs: response.jobs,
          total: response.pagination.total,
          page: response.pagination.page,
          limit: response.pagination.limit,
          hasMore: response.pagination.hasNext,
        };
      } catch (error) {
        console.error('Failed to fetch generation history:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Cancel job
  const cancelJob = useCallback(
    async (jobId: string): Promise<boolean> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/jobs/${jobId}/cancel`;
        const response = await callApi<{ success: boolean; message: string }>(
          url,
          {
            method: 'POST',
          }
        );

        if (!response.success) {
          throw new Error(response.message || 'Failed to cancel job');
        }

        return true;
      } catch (error) {
        console.error('Failed to cancel job:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Retry failed job
  const retryJob = useCallback(
    async (jobId: string): Promise<GenerationJob> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/jobs/${jobId}/retry`;
        const response = await callApi<JobStatusResponse>(url, {
          method: 'POST',
        });

        if (!response.success) {
          throw new Error('Failed to retry job');
        }

        return response.job;
      } catch (error) {
        console.error('Failed to retry job:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Download generated poster
  const downloadPoster = useCallback(async (jobId: string): Promise<Blob> => {
    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/api/jobs/${jobId}/download`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`, // Adjust based on your auth implementation
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download poster');
      }

      return await response.blob();
    } catch (error) {
      console.error('Failed to download poster:', error);
      throw error;
    }
  }, []);

  // Poll job status until completion
  const pollJobStatus = useCallback(
    async (
      jobId: string,
      onStatusUpdate?: (job: GenerationJob) => void,
      pollInterval: number = 2000,
      maxAttempts: number = 150 // 5 minutes with 2-second intervals
    ): Promise<GenerationJob> => {
      let attempts = 0;

      return new Promise((resolve, reject) => {
        const poll = async () => {
          try {
            attempts++;
            const job = await getJobStatus(jobId);

            onStatusUpdate?.(job);

            if (job.status === 'completed' || job.status === 'failed') {
              resolve(job);
              return;
            }

            if (attempts >= maxAttempts) {
              reject(
                new Error(
                  'Polling timeout: Job did not complete within the expected time'
                )
              );
              return;
            }

            setTimeout(poll, pollInterval);
          } catch (error) {
            reject(error);
          }
        };

        poll();
      });
    },
    [getJobStatus]
  );

  // Utility functions for generation parameters
  const getAvailableAspectRatios = useCallback((): AspectRatio[] => {
    return ['1:1', '9:16', '16:9', '4:3'];
  }, []);

  const getAvailableQualities = useCallback((): Quality[] => {
    return [0.5, 1, 2];
  }, []);

  const getAvailablePosterTypes = useCallback((): PosterType[] => {
    return ['wish', 'cta', 'awareness'];
  }, []);

  const getGenerationPriorities = useCallback((): GenerationPriority[] => {
    return ['low', 'normal', 'high'];
  }, []);

  // Helper to check if job is in progress
  const isJobInProgress = useCallback((status: JobStatus): boolean => {
    return status === 'queued' || status === 'processing';
  }, []);

  // Helper to check if job is waiting for selection
  const isJobPending = useCallback((status: JobStatus): boolean => {
    return status === 'pending';
  }, []);

  // Helper to check if job is completed successfully
  const isJobCompleted = useCallback((status: JobStatus): boolean => {
    return status === 'completed';
  }, []);

  // Helper to check if job failed
  const isJobFailed = useCallback((status: JobStatus): boolean => {
    return status === 'failed';
  }, []);

  return {
    // Core generation functions
    generatePoster,
    enhanceImage,
    generateMultiplePosters,
    getJobStatus,
    getGenerationHistory,
    cancelJob,
    retryJob,
    downloadPoster,
    pollJobStatus,

    // Utility functions
    getAvailableAspectRatios,
    getAvailableQualities,
    getAvailablePosterTypes,
    getGenerationPriorities,

    // Helper functions
    isJobInProgress,
    isJobPending,
    isJobCompleted,
    isJobFailed,
  };
}
