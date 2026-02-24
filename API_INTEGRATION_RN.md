# API Integration for React Native

## Overview

This document details how to implement the API layer for the React Native version of Jomobit, maintaining compatibility with the existing backend while adapting to mobile-specific requirements.

---

## API Service Architecture

### Base API Service

```typescript
// src/services/apiService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth0 } from 'react-native-auth0';

const API_BASE_URL = 'https://api.jomobit.com'; // or your API URL

interface ApiServiceConfig {
  baseURL: string;
  timeout: number;
}

class ApiService {
  private baseURL: string;
  private timeout: number;

  constructor(config: ApiServiceConfig) {
    this.baseURL = config.baseURL;
    this.timeout = config.timeout;
  }

  async getToken(): Promise<string | null> {
    try {
      // Check cache first
      const cachedToken = await AsyncStorage.getItem('auth_token');
      const tokenExpiry = await AsyncStorage.getItem('token_expiry');

      if (cachedToken && tokenExpiry) {
        const expiryTime = parseInt(tokenExpiry, 10);
        if (Date.now() < expiryTime) {
          return cachedToken;
        }
      }

      // Token expired or not found, get new token
      // This will be handled by Auth0 hook in components
      return null;
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  async cacheToken(token: string, expiresIn: number): Promise<void> {
    try {
      const expiryTime = Date.now() + expiresIn * 1000;
      await AsyncStorage.multiSet([
        ['auth_token', token],
        ['token_expiry', expiryTime.toString()],
      ]);
    } catch (error) {
      console.error('Error caching token:', error);
    }
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await this.getToken();

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          response.status,
          errorData.message || response.statusText,
          errorData
        );
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(0, 'Network error', error);
    }
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const queryString = params
      ? '?' + new URLSearchParams(params).toString()
      : '';
    return this.request<T>(`${endpoint}${queryString}`, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  async uploadFile<T>(
    endpoint: string,
    file: {
      uri: string;
      type: string;
      name: string;
    },
    additionalData?: Record<string, any>
  ): Promise<T> {
    const token = await this.getToken();
    const formData = new FormData();

    formData.append('file', {
      uri: file.uri,
      type: file.type,
      name: file.name,
    } as any);

    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        errorData.message || response.statusText,
        errorData
      );
    }

    return await response.json();
  }
}

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiService = new ApiService({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
});

export { ApiError };
```

### Custom Hook for API Calls

```typescript
// src/hooks/useApi.ts
import { useState, useCallback } from 'react';
import { useAuth0 } from 'react-native-auth0';
import { apiService } from '../services/apiService';

export function useApi() {
  const { getCredentials } = useAuth0();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const callApi = useCallback(
    async <T>(
      apiCall: () => Promise<T>,
      options?: {
        onSuccess?: (data: T) => void;
        onError?: (error: Error) => void;
        showLoading?: boolean;
      }
    ): Promise<T | null> => {
      try {
        if (options?.showLoading !== false) {
          setLoading(true);
        }
        setError(null);

        // Ensure we have a valid token
        const credentials = await getCredentials();
        if (credentials?.accessToken) {
          await apiService.cacheToken(
            credentials.accessToken,
            credentials.expiresIn || 3600
          );
        }

        const data = await apiCall();
        options?.onSuccess?.(data);
        return data;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        options?.onError?.(error);
        return null;
      } finally {
        if (options?.showLoading !== false) {
          setLoading(false);
        }
      }
    },
    [getCredentials]
  );

  return { callApi, loading, error };
}
```

---

## Service Implementations

### 1. Profile Service

```typescript
// src/services/profileService.ts
import { apiService } from './apiService';
import type {
  BusinessProfile,
  CreateProfileData,
  UpdateProfileData,
} from '../types';

class ProfileService {
  async getProfiles(filters?: {
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<BusinessProfile[]> {
    const response = await apiService.get<{
      success: boolean;
      profiles: any[];
    }>('/api/profiles', {
      page: 1,
      limit: 50,
      active: true,
      ...filters,
    });

    return response.profiles.map(this.transformProfile);
  }

  async getProfile(id: string): Promise<BusinessProfile> {
    const profiles = await this.getProfiles();
    const profile = profiles.find(p => p.id === id);
    if (!profile) {
      throw new Error('Profile not found');
    }
    return profile;
  }

  async createProfile(data: CreateProfileData): Promise<BusinessProfile> {
    const response = await apiService.post<{
      success: boolean;
      profile: any;
    }>('/api/profiles', this.transformToApiFormat(data));

    return this.transformProfile(response.profile);
  }

  async updateProfile(
    id: string,
    data: UpdateProfileData
  ): Promise<BusinessProfile> {
    const response = await apiService.put<{
      success: boolean;
      profile: any;
    }>(`/api/profiles/${id}`, this.transformToApiFormat(data));

    return this.transformProfile(response.profile);
  }

  async deleteProfile(id: string): Promise<void> {
    await apiService.delete(`/api/profiles/${id}`);
  }

  async uploadLogo(file: {
    uri: string;
    type: string;
    name: string;
  }): Promise<string> {
    const response = await apiService.uploadFile<{
      success: boolean;
      url: string;
    }>('/api/upload/logo', file);

    return response.url;
  }

  private transformProfile(apiProfile: any): BusinessProfile {
    return {
      id: apiProfile._id,
      userId: apiProfile.userId,
      name: apiProfile.name,
      tagline: apiProfile.tagline,
      description: apiProfile.description,
      logo: apiProfile.logo,
      colorPalette: {
        primary: apiProfile.colorPalette[0]?.hex || '#3B82F6',
        secondary: apiProfile.colorPalette[1]?.hex || '#64748b',
        accent: apiProfile.colorPalette[2]?.hex || '#f59e0b',
      },
      typography: apiProfile.typography,
      address: apiProfile.address,
      products: apiProfile.products,
      createdAt: new Date(apiProfile.createdAt),
      updatedAt: new Date(apiProfile.updatedAt),
    };
  }

  private transformToApiFormat(data: any): any {
    const colorPalette = [];
    if (data.colorPalette) {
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
}

export const profileService = new ProfileService();
```

### 2. Generation Service

```typescript
// src/services/generationService.ts
import { apiService } from './apiService';
import type { GenerationJob, GenerationRequest } from '../types';

class GenerationService {
  async generatePoster(request: GenerationRequest): Promise<GenerationJob> {
    const response = await apiService.post<{
      success: boolean;
      job: any;
    }>('/api/posters/generate', request);

    return this.transformJob(response.job);
  }

  async enhanceImage(jobId: string, imageUrl: string): Promise<GenerationJob> {
    const response = await apiService.post<{
      success: boolean;
      job: any;
    }>('/api/posters/enhance', { jobId, imageUrl });

    return this.transformJob(response.job);
  }

  async getJobStatus(jobId: string): Promise<GenerationJob> {
    const response = await apiService.get<{
      success: boolean;
      job: any;
    }>(`/api/posters/${jobId}`);

    return this.transformJob(response.job);
  }

  async getGenerationHistory(
    profileId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{
    jobs: GenerationJob[];
    total: number;
    hasMore: boolean;
  }> {
    const response = await apiService.get<{
      success: boolean;
      jobs: any[];
      pagination: any;
    }>('/api/jobs/history', { profileId, page, limit });

    return {
      jobs: response.jobs.map(this.transformJob),
      total: response.pagination.total,
      hasMore: response.pagination.hasNext,
    };
  }

  async retryJob(jobId: string): Promise<GenerationJob> {
    const response = await apiService.post<{
      success: boolean;
      job: any;
    }>(`/api/jobs/${jobId}/retry`);

    return this.transformJob(response.job);
  }

  async cancelJob(jobId: string): Promise<void> {
    await apiService.post(`/api/jobs/${jobId}/cancel`);
  }

  async downloadPoster(jobId: string): Promise<string> {
    // Return the download URL for the native download manager
    return `${apiService['baseURL']}/api/jobs/${jobId}/download`;
  }

  private transformJob(apiJob: any): GenerationJob {
    return {
      _id: apiJob._id,
      id: apiJob._id,
      userId: apiJob.userId,
      profileId: apiJob.profileId,
      templateId: apiJob.templateId,
      priority: apiJob.priority,
      status: apiJob.status,
      creditsReserved: apiJob.creditsReserved,
      retryCount: apiJob.retryCount,
      generationContext: apiJob.generationContext,
      result: apiJob.result,
      error: apiJob.error,
      createdAt: apiJob.createdAt,
      updatedAt: apiJob.updatedAt,
      completedAt: apiJob.completedAt,
      startedAt: apiJob.startedAt,
    };
  }
}

export const generationService = new GenerationService();
```

### 3. Subscription Service

```typescript
// src/services/subscriptionService.ts
import { apiService } from './apiService';
import type { SubscriptionPlan, CurrentSubscriptionResponse } from '../types';

class SubscriptionService {
  async getAvailablePlans(): Promise<SubscriptionPlan[]> {
    const response = await apiService.get<{
      success: boolean;
      plans: any[];
    }>('/api/plans');

    return response.plans.map(this.transformPlan);
  }

  async getCurrentSubscription(): Promise<CurrentSubscriptionResponse | null> {
    try {
      const response = await apiService.get<CurrentSubscriptionResponse>(
        '/api/subscriptions/current'
      );
      return response;
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async createSubscription(planId: string): Promise<{
    subscriptionId: string;
    amount: number;
    currency: string;
  }> {
    const response = await apiService.post<{
      success: boolean;
      subscription: any;
    }>('/api/subscriptions/create', { planId });

    return {
      subscriptionId: response.subscription.id,
      amount: response.subscription.amount,
      currency: response.subscription.currency,
    };
  }

  async verifyPayment(paymentData: {
    razorpay_payment_id: string;
    razorpay_subscription_id: string;
    razorpay_signature: string;
  }): Promise<void> {
    await apiService.post('/api/subscriptions/verify', paymentData);
  }

  async upgradeSubscription(
    newPlanId: string,
    immediate: boolean
  ): Promise<void> {
    await apiService.post('/api/subscriptions/upgrade', {
      newPlanId,
      immediate,
    });
  }

  async cancelSubscription(reason?: string): Promise<void> {
    await apiService.post('/api/subscriptions/cancel', { reason });
  }

  private transformPlan(apiPlan: any): SubscriptionPlan {
    return {
      id: apiPlan.planId || apiPlan.id,
      name: apiPlan.name,
      displayName: apiPlan.name,
      price: apiPlan.pricing?.amount || 0,
      currency: apiPlan.pricing?.currency || 'INR',
      interval: apiPlan.pricing?.interval || 'month',
      creditsPerMonth: apiPlan.features?.credits?.monthly || 0,
      maxProfiles: apiPlan.features?.businessProfiles?.limit || 1,
      features: [],
      popular: apiPlan.isFeatured || false,
      description: apiPlan.description || '',
      razorpayPlanId: apiPlan.planId || '',
    };
  }
}

export const subscriptionService = new SubscriptionService();
```

### 4. Template Service

```typescript
// src/services/templateService.ts
import { apiService } from './apiService';
import type { Template, TemplateFilters } from '../types';

class TemplateService {
  async getTemplates(
    filters: TemplateFilters = {},
    page: number = 1,
    limit: number = 20
  ): Promise<{
    data: Template[];
    total: number;
    hasMore: boolean;
  }> {
    const params: any = { page, limit };

    if (filters.category) params.category = filters.category;
    if (filters.search) params.search = filters.search;
    if (filters.complexity) params.difficulty = filters.complexity;
    if (filters.sortBy) params.sortBy = this.mapSortBy(filters.sortBy);
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.aspectRatio) params.aspectRatio = filters.aspectRatio;
    if (filters.tags) params.tags = filters.tags.join(',');

    const response = await apiService.get<{
      success: boolean;
      templates: any[];
      pagination: any;
    }>('/api/templates', params);

    return {
      data: response.templates.map(this.transformTemplate),
      total: response.pagination.total,
      hasMore: response.pagination.hasNext,
    };
  }

  async getTemplate(id: string): Promise<Template | null> {
    const result = await this.getTemplates({}, 1, 100);
    return result.data.find(t => t.id === id) || null;
  }

  async getTagSuggestions(query: string, limit: number = 8): Promise<string[]> {
    const response = await apiService.get<{
      success: boolean;
      tags: string[];
    }>('/api/templates/tags/typeahead', { q: query, limit });

    return response.tags;
  }

  private transformTemplate(apiTemplate: any): Template {
    return {
      id: apiTemplate.id,
      name: apiTemplate.name,
      description: apiTemplate.description,
      thumbnail: apiTemplate.images.thumbnail,
      previewUrl: apiTemplate.images.preview,
      aspectRatio: apiTemplate.aspectRatio.ratio,
      tags: apiTemplate.tags,
      category: apiTemplate.category,
      complexity: apiTemplate.difficulty as 'simple' | 'medium' | 'complex',
      popularity: apiTemplate.metrics.usageCount,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  private mapSortBy(sortBy: string): string {
    const mapping: Record<string, string> = {
      popularity: 'usageCount',
      newest: 'createdAt',
      name: 'name',
    };
    return mapping[sortBy] || 'usageCount';
  }
}

export const templateService = new TemplateService();
```

---

## Offline Support

### Implementing Offline Queue

```typescript
// src/services/offlineQueue.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

interface QueuedRequest {
  id: string;
  endpoint: string;
  method: string;
  data?: any;
  timestamp: number;
}

class OfflineQueue {
  private queue: QueuedRequest[] = [];
  private isProcessing = false;

  async init() {
    // Load queue from storage
    const stored = await AsyncStorage.getItem('api_queue');
    if (stored) {
      this.queue = JSON.parse(stored);
    }

    // Listen for network changes
    NetInfo.addEventListener(state => {
      if (state.isConnected) {
        this.processQueue();
      }
    });
  }

  async addToQueue(request: Omit<QueuedRequest, 'id' | 'timestamp'>) {
    const queuedRequest: QueuedRequest = {
      ...request,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };

    this.queue.push(queuedRequest);
    await this.saveQueue();

    // Try to process immediately if online
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected) {
      this.processQueue();
    }
  }

  private async processQueue() {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.queue.length > 0) {
      const request = this.queue[0];

      try {
        await apiService.request(request.endpoint, {
          method: request.method,
          body: request.data ? JSON.stringify(request.data) : undefined,
        });

        // Success - remove from queue
        this.queue.shift();
        await this.saveQueue();
      } catch (error) {
        // Failed - stop processing
        console.error('Failed to process queued request:', error);
        break;
      }
    }

    this.isProcessing = false;
  }

  private async saveQueue() {
    await AsyncStorage.setItem('api_queue', JSON.stringify(this.queue));
  }

  async clearQueue() {
    this.queue = [];
    await AsyncStorage.removeItem('api_queue');
  }
}

export const offlineQueue = new OfflineQueue();
```

---

## Error Handling

### Global Error Handler

```typescript
// src/utils/errorHandler.ts
import { Alert } from 'react-native';
import { ApiError } from '../services/apiService';

export function handleApiError(error: unknown, context?: string) {
  console.error(`API Error${context ? ` in ${context}` : ''}:`, error);

  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        // Unauthorized - redirect to login
        Alert.alert('Session Expired', 'Please log in again to continue.', [
          {
            text: 'OK',
            onPress: () => {
              /* Navigate to login */
            },
          },
        ]);
        break;

      case 403:
        // Forbidden
        Alert.alert(
          'Access Denied',
          "You don't have permission to perform this action."
        );
        break;

      case 404:
        // Not found
        Alert.alert('Not Found', 'The requested resource was not found.');
        break;

      case 429:
        // Rate limit
        Alert.alert(
          'Too Many Requests',
          'Please wait a moment before trying again.'
        );
        break;

      case 500:
      case 502:
      case 503:
        // Server error
        Alert.alert(
          'Server Error',
          'Something went wrong on our end. Please try again later.'
        );
        break;

      default:
        Alert.alert('Error', error.message || 'An unexpected error occurred.');
    }
  } else if (error instanceof Error) {
    if (error.message.includes('Network')) {
      Alert.alert(
        'Network Error',
        'Please check your internet connection and try again.'
      );
    } else {
      Alert.alert('Error', error.message);
    }
  } else {
    Alert.alert('Error', 'An unexpected error occurred.');
  }
}
```

---

## Polling Implementation

### Job Status Polling

```typescript
// src/hooks/useJobPolling.ts
import { useEffect, useRef, useState } from 'react';
import { generationService } from '../services/generationService';
import type { GenerationJob } from '../types';

export function useJobPolling(
  jobId: string | null,
  onComplete?: (job: GenerationJob) => void,
  onFailed?: (job: GenerationJob) => void
) {
  const [job, setJob] = useState<GenerationJob | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!jobId) {
      return;
    }

    setIsPolling(true);

    const poll = async () => {
      try {
        const updatedJob = await generationService.getJobStatus(jobId);
        setJob(updatedJob);

        if (updatedJob.status === 'completed') {
          setIsPolling(false);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          onComplete?.(updatedJob);
        } else if (updatedJob.status === 'failed') {
          setIsPolling(false);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          onFailed?.(updatedJob);
        }
      } catch (error) {
        console.error('Error polling job status:', error);
      }
    };

    // Initial poll
    poll();

    // Set up interval
    intervalRef.current = setInterval(poll, 5000); // Poll every 5 seconds

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [jobId, onComplete, onFailed]);

  return { job, isPolling };
}
```

---

## File Download Implementation

```typescript
// src/utils/downloadFile.ts
import RNFetchBlob from 'rn-fetch-blob';
import { Platform, PermissionsAndroid, Alert } from 'react-native';

export async function downloadFile(
  url: string,
  filename: string
): Promise<void> {
  try {
    // Request storage permission on Android
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert(
          'Permission Denied',
          'Storage permission is required to download files.'
        );
        return;
      }
    }

    const { config, fs } = RNFetchBlob;
    const downloads = fs.dirs.DownloadDir;
    const path = `${downloads}/${filename}`;

    const res = await config({
      fileCache: true,
      path,
      addAndroidDownloads: {
        useDownloadManager: true,
        notification: true,
        path,
        description: 'Downloading poster',
      },
    }).fetch('GET', url);

    Alert.alert('Download Complete', `File saved to ${path}`, [{ text: 'OK' }]);
  } catch (error) {
    console.error('Download error:', error);
    Alert.alert('Download Failed', 'Could not download the file.');
  }
}
```

---

**Document Version:** 1.0
**Last Updated:** January 2026
