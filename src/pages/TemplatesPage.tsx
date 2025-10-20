import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRecoilState } from 'recoil';
import { Layout } from '../components/layout';
import { TemplateSearch } from '../components/TemplateSearch';

import { TemplateCard } from '../components/TemplateCard';
import { TemplateDetailModal } from '../components/TemplateDetailModal';

import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import {
  templatesState,
  templateFiltersState,
  templateLoadingState,
  selectedTemplateState
} from '../state/atoms';
import type { Template, TemplateFilters, TemplateSearchSuggestion } from '../types/template';
import { useTemplateService } from '../hooks/useTemplateService';

export const TemplatesPage: React.FC = () => {
  const [templates, setTemplates] = useRecoilState(templatesState);
  const [filters, setFilters] = useRecoilState(templateFiltersState);
  const [loading, setLoading] = useRecoilState(templateLoadingState);
  const [selectedTemplate, setSelectedTemplate] = useRecoilState(selectedTemplateState);

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'holi', 'diwali', 'business card', 'restaurant menu', 'wedding invitation'
  ]);

  const observerRef = useRef<IntersectionObserver>();
  const templateService = useTemplateService();


  // Load templates
  const loadTemplates = useCallback(async (page: number = 1, reset: boolean = false) => {
    if (page === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const searchFilters: TemplateFilters = {
        ...filters,
        search: searchQuery || undefined,
      };

      const response = await templateService.getTemplates(searchFilters, page, 12);

      if (reset || page === 1) {
        setTemplates(response.data);
      } else {
        setTemplates(prev => [...prev, ...response.data]);
      }

      setHasMore(response.hasMore);
      setCurrentPage(page);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters, searchQuery, setTemplates, setLoading]);

  // Initial load and filter changes
  useEffect(() => {
    loadTemplates(1, true);
  }, [filters, searchQuery]);

  // Infinite scroll observer
  const lastTemplateElementRefCallback = useCallback((node: HTMLDivElement) => {
    if (loading || loadingMore) return;
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadTemplates(currentPage + 1, false);
      }
    });

    if (node) observerRef.current.observe(node);
  }, [loading, loadingMore, hasMore, currentPage, loadTemplates]);

  const handleFiltersChange = (newFilters: TemplateFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);

    // Collapse search when user starts typing
    if (query.length > 0) {
      setIsSearchExpanded(false);
    }

    // Add to recent searches when search is performed
    if (query.length > 2 && !recentSearches.includes(query.toLowerCase())) {
      setRecentSearches(prev => [query.toLowerCase(), ...prev.slice(0, 4)]);
    }
  };

  const handleSearchFocus = () => {
    setIsSearchExpanded(true);
  };

  const handleSearchBlur = () => {
    // Delay collapse to allow for interactions
    setTimeout(() => {
      if (!searchQuery) {
        setIsSearchExpanded(false);
      }
    }, 200);
  };

  const handleRecentSearchClick = (search: string) => {
    setSearchQuery(search);
    setIsSearchExpanded(false);
    setCurrentPage(1);
  };

  const removeRecentSearch = (search: string) => {
    setRecentSearches(prev => prev.filter(s => s !== search));
  };

  const handleSearchSuggestionSelect = (suggestion: TemplateSearchSuggestion) => {
    if (suggestion.type === 'category') {
      setFilters(prev => ({ ...prev, category: suggestion.text }));
    } else if (suggestion.type === 'tag') {
      setFilters(prev => ({
        ...prev,
        tags: [...(prev.tags || []), suggestion.text]
      }));
    }
  };

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    setIsDetailModalOpen(true);
  };

  const handleUseTemplate = (template: Template) => {
    // Navigate to generation page with selected template
    window.location.href = `/generate?template=${template.id}`;
  };

  const handleModalTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    // Modal will update automatically due to state change
  };

  const handleTagToggle = (tag: string) => {
    const currentTags = filters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];

    handleFiltersChange({
      ...filters,
      tags: newTags.length > 0 ? newTags : undefined
    });
  };



  return (
    <Layout>
      {/* Pinterest-style Expandable Search Header */}
      <div className="bg-white dark:bg-teal-950  rounded-xl sticky top-0 z-10 shadow-sm border-b border-border/50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          {/* Compact Search Bar */}
          <div className="py-3 sm:py-4">
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Search Bar */}
              <div className="flex-1 max-w-2xl">
                <TemplateSearch
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onSuggestionSelect={handleSearchSuggestionSelect}
                  onFocus={handleSearchFocus}
                  onBlur={handleSearchBlur}
                  placeholder="Search festivals, occasions, colors..."
                  className="w-full"
                />
              </div>

              {/* Results and Sort - Always visible */}
              <div className="flex items-center gap-2 sm:gap-4">
                {/* Results Count */}
                {!loading && templates.length > 0 && (
                  <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground whitespace-nowrap">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <span className="font-medium">{templates.length}</span>
                  </div>
                )}

                {/* Sort Dropdown */}
                <div className="flex items-center gap-1 sm:gap-2">
                  <svg className="w-4 h-4 text-muted-foreground hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                  </svg>
                  <select
                    value={`${filters.sortBy}-${filters.sortOrder}`}
                    onChange={(e) => {
                      const [sortBy, sortOrder] = e.target.value.split('-');
                      handleFiltersChange({ ...filters, sortBy: sortBy as any, sortOrder: sortOrder as any });
                    }}
                    className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-border rounded-md sm:rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors"
                  >
                    <option value="popularity-desc">Popular</option>
                    <option value="newest-desc">Newest</option>
                    <option value="name-asc">A-Z</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Expandable Filter Section with Scrollbar */}
          <div className={`transition-all duration-300 ease-in-out ${isSearchExpanded ? 'max-h-96 pb-6 overflow-y-auto' : 'max-h-0 overflow-hidden'
            }`}>
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div className="mb-4 sm:mb-6">
                <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2 sm:mb-3">Recent searches</h3>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {recentSearches.map((search, index) => (
                    <div key={index} className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-muted rounded-full text-xs sm:text-sm">
                      <button
                        onClick={() => handleRecentSearchClick(search)}
                        className="text-foreground hover:text-teal-600 transition-colors"
                      >
                        {search}
                      </button>
                      <button
                        onClick={() => removeRecentSearch(search)}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Popular Categories with Real Images */}
            <div className="mb-4 sm:mb-6">
              <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3">Popular on Templates</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
                {[
                  { name: 'Holi', image: 'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png' },
                  { name: 'Diwali', image: 'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png' },
                  { name: 'Eid', image: 'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png' },
                  { name: 'Janmashtami', image: 'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png' },
                  { name: 'Women\'s Day', image: 'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png' },
                  { name: 'Christmas', image: 'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png' }
                ].map((item) => (
                  <div
                    key={item.name}
                    className="relative group cursor-pointer rounded-lg sm:rounded-xl overflow-hidden aspect-square bg-gray-100 dark:bg-gray-800"
                    onClick={() => {
                      handleTagToggle(item.name.toLowerCase());
                      setIsSearchExpanded(false);
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
                    <div className="absolute inset-0 flex items-end p-2 sm:p-3">
                      <span className="text-white font-semibold text-xs sm:text-sm drop-shadow-lg">
                        {item.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Filter Tags */}
            <div className="space-y-3 sm:space-y-4">
              {/* Categories */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Categories</h4>
                <div className="flex gap-1.5 sm:gap-2 flex-wrap">
                  {templateService.getCategories().map(category => (
                    <button
                      key={category}
                      onClick={() => {
                        handleFiltersChange({
                          ...filters,
                          category: filters.category === category ? undefined : category
                        });
                        setIsSearchExpanded(false);
                      }}
                      className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-full transition-all duration-200 ${filters.category === category
                        ? 'bg-teal-500 text-white shadow-md'
                        : 'bg-muted text-muted-foreground hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-900/20'
                        }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Business Types */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Business Types</h4>
                <div className="flex gap-1.5 sm:gap-2 flex-wrap">
                  {['Restaurant', 'Salon', 'Gym', 'Clinic', 'Shop', 'Office', 'Hotel', 'School', 'Hospital', 'Bank'].map(business => {
                    const isSelected = filters.tags?.includes(business.toLowerCase()) || false;
                    return (
                      <button
                        key={business}
                        onClick={() => {
                          handleTagToggle(business.toLowerCase());
                          setIsSearchExpanded(false);
                        }}
                        className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-full transition-all duration-200 ${isSelected
                          ? 'bg-teal-500 text-white shadow-md'
                          : 'bg-muted text-muted-foreground hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-900/20'
                          }`}
                      >
                        {business}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Colors</h4>
                <div className="flex gap-1.5 sm:gap-2 flex-wrap">
                  {['Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Purple', 'Pink', 'Black', 'White', 'Gold', 'Silver', 'Teal'].map(color => {
                    const isSelected = filters.tags?.includes(color.toLowerCase()) || false;
                    return (
                      <button
                        key={color}
                        onClick={() => {
                          handleTagToggle(color.toLowerCase());
                          setIsSearchExpanded(false);
                        }}
                        className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-full transition-all duration-200 ${isSelected
                          ? 'bg-teal-500 text-white shadow-md'
                          : 'bg-muted text-muted-foreground hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-900/20'
                          }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Selected Tags - Always visible when there are selections */}
          {filters.tags && filters.tags.length > 0 && !isSearchExpanded && (
            <div className="pb-3 sm:pb-4">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-medium text-muted-foreground">Filters:</span>
                {filters.tags.map(tag => (
                  <div
                    key={tag}
                    className="flex items-center gap-1 px-2 sm:px-3 py-1 bg-teal-500 text-white text-xs sm:text-sm rounded-full"
                  >
                    <span className="capitalize">{tag}</span>
                    <button
                      onClick={() => handleTagToggle(tag)}
                      className="hover:bg-white/20 rounded-full p-0.5 transition-colors"
                    >
                      <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => handleFiltersChange({ ...filters, tags: undefined })}
                  className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-muted-foreground hover:text-foreground border border-border rounded-full hover:bg-muted transition-colors"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Masonry Gallery - Different Heights, No Gaps */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
            {Array.from({ length: 15 }).map((_, index) => (
              <div
                key={index}
                className="break-inside-avoid mb-4 bg-muted rounded-xl animate-pulse"
                style={{ height: `${200 + Math.random() * 200}px` }}
              />
            ))}
          </div>
        ) : templates.length > 0 ? (
          <>
            {/* Masonry Layout - Different Heights */}
            <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
              {templates.map((template, index) => (
                <div
                  key={template.id}
                  ref={index === templates.length - 1 ? lastTemplateElementRefCallback : undefined}
                  className="break-inside-avoid mb-4"
                >
                  <TemplateCard
                    template={template}
                    onSelect={handleTemplateSelect}
                    onUseTemplate={handleUseTemplate}
                    profileId=""
                  />
                </div>
              ))}
            </div>

            {/* Loading More Indicator */}
            {loadingMore && (
              <div className="flex justify-center py-8">
                <Spinner size="md" />
              </div>
            )}

            {/* End of Results */}
            {!hasMore && templates.length > 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">You've seen all templates</p>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="text-muted-foreground mb-6">
              <svg className="w-20 h-20 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.562M15 6.5a7.5 7.5 0 11-6 0 2.5 2.5 0 000-5 7.5 7.5 0 016 5z" />
              </svg>
              <h3 className="text-xl font-medium text-foreground mb-2">
                No templates found
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Try adjusting your search terms or filters to discover more templates.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setFilters({ sortBy: 'popularity', sortOrder: 'desc' });
              }}
            >
              Clear all filters
            </Button>
          </div>
        )}
      </div>

      {/* Template Detail Modal */}
      <TemplateDetailModal
        template={selectedTemplate}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onUseTemplate={handleUseTemplate}
        onTemplateSelect={handleModalTemplateSelect}
      />
    </Layout>
  );
};