export interface Template {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  previewUrl: string;
  aspectRatio: string;
  tags: string[];
  category: string;
  complexity: 'simple' | 'medium' | 'complex';
  popularity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplateFilters {
  search?: string;
  category?: string;
  tags?: string[];
  complexity?: 'simple' | 'medium' | 'complex';
  aspectRatio?: string;
  sortBy?: 'popularity' | 'newest' | 'name';
  sortOrder?: 'asc' | 'desc';
  festivals?: string[];
  businessTypes?: string[];
  colors?: string[];
  selectedTags?: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface TemplateSearchSuggestion {
  id: string;
  text: string;
  type: 'template' | 'category' | 'tag';
}

// Tag Typeahead API types
export interface TagSuggestion {
  tag: string;
  count: number;
}

export interface TagTypeaheadResponse {
  success: boolean;
  tags: TagSuggestion[];
  query: string;
  total: number;
}
