import { useCallback } from 'react';
import { useApiService } from '../services/apiService';
import type { Template, TemplateFilters } from '../types/template';

// API Response Types
interface ApiTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  images: {
    thumbnail: string;
    preview: string;
    fullSize: string;
  };
  aspectRatio: {
    width: number;
    height: number;
    ratio: string;
  };
  type: string;
  difficulty: string;
  metrics: {
    usageCount: number;
    rating: number;
  };
  isFeatured: boolean;
}

interface TemplatesResponse {
  success: boolean;
  templates: ApiTemplate[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: {
    category?: string;
    type?: string;
    tags: string[];
    difficulty?: string;
    aspectRatio?: string;
    isFeatured?: boolean;
    search?: string;
  };
}

export function useTemplateService() {
  const { callApi } = useApiService();

  // Convert API template to internal format
  const convertApiTemplate = useCallback(
    (apiTemplate: ApiTemplate): Template => {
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
        createdAt: new Date(), // API doesn't provide this yet
        updatedAt: new Date(), // API doesn't provide this yet
      };
    },
    []
  );

  // Get templates with filters
  const getTemplates = useCallback(
    async (
      filters: TemplateFilters = {},
      page: number = 1,
      limit: number = 20
    ): Promise<{
      data: Template[];
      total: number;
      page: number;
      limit: number;
      hasMore: boolean;
    }> => {
      try {
        // Build query parameters
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());

        // Add filters to params
        if (filters.category) {
          params.append('category', filters.category);
        }

        if (filters.search) {
          params.append('search', filters.search);
        }

        // Map internal complexity to API difficulty
        if (filters.complexity) {
          params.append('difficulty', filters.complexity);
        }

        // Map internal sortBy to API sortBy
        if (filters.sortBy) {
          let apiSortBy = 'usageCount'; // default
          switch (filters.sortBy) {
            case 'popularity':
              apiSortBy = 'usageCount';
              break;
            case 'newest':
              apiSortBy = 'createdAt';
              break;
            case 'name':
              apiSortBy = 'name';
              break;
          }
          params.append('sortBy', apiSortBy);
        }

        if (filters.sortOrder) {
          params.append('sortOrder', filters.sortOrder);
        }

        // Add aspect ratio filter if provided
        if (filters.aspectRatio) {
          params.append('aspectRatio', filters.aspectRatio);
        }

        // Add tags filter if provided
        if (filters.tags && filters.tags.length > 0) {
          filters.tags.forEach(tag => {
            params.append('tags', tag);
          });
        }

        const url = `${import.meta.env.VITE_API_BASE_URL}/api/templates?${params.toString()}`;
        const response = await callApi<TemplatesResponse>(url, {
          method: 'GET', // API uses POST method
        });

        if (!response.success) {
          throw new Error('Failed to fetch templates');
        }

        // Convert API templates to internal format
        const templates = response.templates.map(template =>
          convertApiTemplate(template)
        );

        return {
          data: templates,
          total: response.pagination.total,
          page: response.pagination.page,
          limit: response.pagination.limit,
          hasMore: response.pagination.hasNext,
        };
      } catch (error) {
        console.error('Failed to fetch templates:', error);
        throw error;
      }
    },
    [callApi, convertApiTemplate]
  );

  // Get single template
  const getTemplate = useCallback(
    async (id: string): Promise<Template | null> => {
      try {
        // For now, get all templates and find the one with matching ID
        // In the future, implement a dedicated GET /api/templates/:id endpoint
        const result = await getTemplates({}, 1, 100); // Get more templates to find the one
        const template = result.data.find(t => t.id === id);
        return template || null;
      } catch (error) {
        console.error('Failed to fetch template:', error);
        return null;
      }
    },
    [getTemplates]
  );

  // Get search suggestions (mock implementation for now)
  const getSearchSuggestions = useCallback(
    async (
      query: string
    ): Promise<
      Array<{
        id: string;
        text: string;
        type: 'template' | 'category' | 'tag';
      }>
    > => {
      try {
        if (!query || query.length < 2) {
          return [];
        }

        // For now, return mock suggestions
        // In the future, implement a dedicated search suggestions API
        const suggestions = [
          { id: 'business', text: 'Business', type: 'category' as const },
          { id: 'festival', text: 'Festival', type: 'category' as const },
          { id: 'social', text: 'Social Media', type: 'category' as const },
        ].filter(s => s.text.toLowerCase().includes(query.toLowerCase()));

        return suggestions;
      } catch (error) {
        console.error('Failed to get search suggestions:', error);
        return [];
      }
    },
    []
  );

  // Get similar templates (mock implementation for now)
  const getSimilarTemplates = useCallback(
    async (templateId: string): Promise<Template[]> => {
      try {
        // For now, get templates from the same category
        const template = await getTemplate(templateId);
        if (!template) return [];

        const result = await getTemplates(
          { category: template.category },
          1,
          6
        );
        return result.data.filter(t => t.id !== templateId);
      } catch (error) {
        console.error('Failed to get similar templates:', error);
        return [];
      }
    },
    [getTemplate, getTemplates]
  );

  // Static data methods (these could be fetched from API in the future)
  const getCategories = useCallback((): string[] => {
    return [
      'business',
      'festival',
      'social',
      'marketing',
      'events',
      'food',
      'fashion',
      'technology',
      'travel',
      'sports',
    ];
  }, []);

  const getAspectRatios = useCallback((): string[] => {
    return ['1:1', '3:4', '4:5', '2:3', '9:16', '16:9'];
  }, []);

  const getAllTags = useCallback((): string[] => {
    return [
      'business',
      'professional',
      'modern',
      'minimal',
      'elegant',
      'festival',
      'celebration',
      'traditional',
      'colorful',
      'social',
      'instagram',
      'facebook',
      'twitter',
      'marketing',
      'promotion',
      'sale',
      'offer',
      'food',
      'restaurant',
      'cafe',
      'bakery',
      'fashion',
      'style',
      'trendy',
      'chic',
    ];
  }, []);

  return {
    getTemplates,
    getTemplate,
    getSearchSuggestions,
    getSimilarTemplates,
    getCategories,
    getAspectRatios,
    getAllTags,
  };
}
