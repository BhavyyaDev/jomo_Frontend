import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRecoilState } from 'recoil';
import { Layout } from '../components/layout';
import { TemplateSearch } from '../components/TemplateSearch';

import { TemplateCard } from '../components/TemplateCard';
// import { TemplateDetailModal } from '../components/TemplateDetailModal';
import { TemplateDetailModal } from '../components/TemplateModal';

import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { Mascot } from '../components/ui/Mascot';
import {
  templatesState,
  templateFiltersState,
  templateLoadingState,
  selectedTemplateState,
} from '../state/atoms';
import type {
  Template,
  TemplateFilters,
} from '../types/template';
import { useTemplateService } from '../hooks/useTemplateService';
import Masonry from 'react-masonry-css';

// Props for the MasonryGrid
interface MasonryGridProps {
  templates: Template[];
  onSelect?: (template: Template) => void;
  profileId?: string;
  className?: string;
  lastItemRefCallback?: (node: HTMLDivElement) => void;
}

const breakpointColumnsObj: Record<string, number> = {
  default: 3,
  1024: 3,
  768: 2,
  500: 2,
};

const MasonryGrid: React.FC<MasonryGridProps> = ({
  templates,
  onSelect,
  profileId,
  className = '',
  lastItemRefCallback,
}) => {
  return (
    <Masonry
      breakpointCols={breakpointColumnsObj}
      className={`flex w-auto gap-4 ${className}`}
      columnClassName='space-y-4'
    >
      {templates.map((template, index) => (
        <div
          key={template.id}
          className='overflow-hidden rounded-xl'
          ref={index === templates.length - 1 ? lastItemRefCallback : undefined}
        >
          <TemplateCard
            template={template}
            onSelect={onSelect ?? (() => {})}
            profileId={profileId ?? ''}
          />
        </div>
      ))}
    </Masonry>
  );
};

export const TemplatesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [templates, setTemplates] = useRecoilState(templatesState);
  const [filters, setFilters] = useRecoilState(templateFiltersState);
  const [loading, setLoading] = useRecoilState(templateLoadingState);
  const [selectedTemplate, setSelectedTemplate] = useRecoilState(
    selectedTemplateState
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'holi',
    'diwali',
    'business card',
    'restaurant menu',
    'wedding invitation',
  ]);

  const observerRef = useRef<IntersectionObserver>();
  const templateService = useTemplateService();

  // Handle URL tags parameter - clear existing filters and apply URL tags
  useEffect(() => {
    const tagsParam = searchParams.get('tags');
    console.log('[TemplatesPage] URL tags effect triggered');
    console.log('[TemplatesPage] searchParams:', searchParams.toString());
    console.log('[TemplatesPage] tagsParam:', tagsParam);
    
    if (tagsParam) {
      const tags = tagsParam.split(',').map(t => t.trim().toLowerCase());
      console.log('[TemplatesPage] Parsed tags:', tags);
      console.log('[TemplatesPage] Setting filters with tags:', tags);
      
      // Clear existing filters and set only the URL tags
      setFilters({
        sortBy: 'popularity',
        sortOrder: 'desc',
        tags: tags.length > 0 ? tags : undefined,
      });
      setSearchQuery('');
      setCurrentPage(1);
      // Clear the URL param after applying
      setSearchParams({}, { replace: true });
      console.log('[TemplatesPage] Filters set, URL cleared');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load templates
  const loadTemplates = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      console.log('[TemplatesPage] loadTemplates called with page:', page, 'reset:', reset);
      console.log('[TemplatesPage] Current filters:', filters);
      console.log('[TemplatesPage] Current searchQuery:', searchQuery);
      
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
        
        console.log('[TemplatesPage] API call with searchFilters:', searchFilters);

        const response = await templateService.getTemplates(
          searchFilters,
          page,
          12
        );
        
        console.log('[TemplatesPage] API response received, count:', response.data.length);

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
    },
    [filters, searchQuery, setTemplates, setLoading]
  );

  // Initial load and filter changes
  useEffect(() => {
    console.log('[TemplatesPage] Filter/search effect triggered');
    console.log('[TemplatesPage] filters:', filters);
    console.log('[TemplatesPage] searchQuery:', searchQuery);
    loadTemplates(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, searchQuery]);

  // Infinite scroll observer
  const lastTemplateElementRefCallback = useCallback(
    (node: HTMLDivElement) => {
      if (loading || loadingMore) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasMore) {
          loadTemplates(currentPage + 1, false);
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [loading, loadingMore, hasMore, currentPage, loadTemplates]
  );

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

  const handleSearchSuggestionSelect = (tag: string) => {
    // Add the selected tag to filters
    const currentTags = filters.tags || [];
    const normalizedTag = tag.toLowerCase();
    
    if (!currentTags.includes(normalizedTag)) {
      setFilters({
        ...filters,
        tags: [...currentTags, normalizedTag],
      });
      setCurrentPage(1);
    }
    setIsSearchExpanded(false);
  };

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    setIsDetailModalOpen(true);
  };

  const handleTagToggle = (tag: string) => {
    if (tag === "women's day") tag = 'womans day';
    const currentTags = filters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];

    handleFiltersChange({
      ...filters,
      tags: newTags.length > 0 ? newTags : undefined,
    });
  };

  return (
    <Layout>
      {/* Pinterest-style Expandable Search Header */}
      <div className='sticky top-0 z-10 rounded-xl border-b border-border/50 bg-white shadow-sm dark:bg-teal-950'>
        <div className='mx-auto max-w-7xl px-1 sm:px-4 md:px-3 lg:px-8'>
          {/* Compact Search Bar */}
          <div className='py-1 sm:py-4 md:py-3'>
            <div className='flex items-center justify-between gap-2 sm:gap-4'>
              {/* Search Bar */}
              <div className='max-w-2xl flex-1'>
                <TemplateSearch
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onTagSelect={handleSearchSuggestionSelect}
                  onFocus={handleSearchFocus}
                  onBlur={handleSearchBlur}
                  placeholder='Search festivals, occasions, colors...'
                  className='w-full'
                />
              </div>

              {/* Results and Sort - Always visible */}
              <div className='flex items-center gap-2 sm:gap-4'>
                {/* Results Count */}
                {!loading && templates.length > 0 && (
                  <div className='hidden items-center gap-2 whitespace-nowrap text-sm text-muted-foreground sm:flex'>
                    <svg
                      className='h-4 w-4'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
                      />
                    </svg>
                    <span className='font-medium'>{templates.length}</span>
                  </div>
                )}

                {/* Sort Dropdown */}
                <div className='flex items-center gap-1 sm:gap-2'>
                  <svg
                    className='hidden h-4 w-4 text-muted-foreground sm:block'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4'
                    />
                  </svg>
                  <select
                    value={`${filters.sortBy}-${filters.sortOrder}`}
                    onChange={e => {
                      const [sortBy, sortOrder] = e.target.value.split('-');
                      handleFiltersChange({
                        ...filters,
                        sortBy: sortBy as any,
                        sortOrder: sortOrder as any,
                      });
                    }}
                    className='rounded-md border border-border bg-background px-2 py-1.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 sm:rounded-lg sm:px-3 sm:py-2 sm:text-sm'
                  >
                    <option value='popularity-desc'>Popular</option>
                    <option value='newest-desc'>Newest</option>
                    <option value='name-asc'>A-Z</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Expandable Filter Section with Scrollbar */}
          <div
            className={`transition-all duration-300 ease-in-out ${
              isSearchExpanded
                ? 'max-h-96 overflow-y-auto pb-6'
                : 'max-h-0 overflow-hidden'
            }`}
          >
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div className='mb-4 sm:mb-6'>
                <h3 className='mb-2 text-base font-semibold text-foreground sm:mb-3 sm:text-lg'>
                  Recent searches
                </h3>
                <div className='flex flex-wrap gap-1.5 sm:gap-2'>
                  {recentSearches.map((search, index) => (
                    <div
                      key={index}
                      className='flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs sm:gap-2 sm:px-4 sm:py-2 sm:text-sm'
                    >
                      <button
                        onClick={() => handleRecentSearchClick(search)}
                        className='text-foreground transition-colors hover:text-teal-600'
                      >
                        {search}
                      </button>
                      <button
                        onClick={() => removeRecentSearch(search)}
                        className='text-muted-foreground transition-colors hover:text-foreground'
                      >
                        <svg
                          className='h-3 w-3'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M6 18L18 6M6 6l12 12'
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Popular Categories with Real Images */}
            <div className='mb-4 sm:mb-6'>
              <h3 className='mb-3 text-base font-semibold text-foreground sm:text-lg'>
                Popular on Templates
              </h3>
              <div className='grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6'>
                {[
                  {
                    name: 'Holi',
                    image:
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                  },
                  {
                    name: 'Diwali',
                    image:
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                  },
                  {
                    name: 'Eid Ul Fitr',
                    image:
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
                  },
                  {
                    name: 'Janmashtami',
                    image:
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
                  },
                  {
                    name: "women\'s day",
                    image:
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
                  },
                  {
                    name: 'Christmas',
                    image:
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
                  },
                ].map(item => (
                  <div
                    key={item.name}
                    className='group relative aspect-square cursor-pointer overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800 sm:rounded-xl'
                    onClick={() => {
                      handleTagToggle(item.name.toLowerCase());
                      setIsSearchExpanded(false);
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className='h-full w-full object-cover transition-transform duration-300 group-hover:scale-110'
                      loading='lazy'
                    />
                    <div className='absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/20' />
                    <div className='absolute inset-0 flex items-end p-2 sm:p-3'>
                      <span className='text-xs font-semibold text-white drop-shadow-lg sm:text-sm'>
                        {item.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Filter Tags */}
            <div className='space-y-3 sm:space-y-4'>
              {/* Categories */}
              {/* <div>
                <h4 className='mb-2 text-sm font-semibold text-foreground'>
                  Categories
                </h4>
                <div className='flex flex-wrap gap-1.5 sm:gap-2'>
                  {templateService.getCategories().map(category => (
                    <button
                      key={category}
                      onClick={() => {
                        handleFiltersChange({
                          ...filters,
                          category:
                            filters.category === category
                              ? undefined
                              : category,
                        });
                        setIsSearchExpanded(false);
                      }}
                      className={`rounded-full px-3 py-1.5 text-xs transition-all duration-200 sm:px-4 sm:py-2 sm:text-sm ${
                        filters.category === category
                          ? 'bg-teal-500 text-white shadow-md'
                          : 'bg-muted text-muted-foreground hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-900/20'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div> */}

              {/* Business Types */}
              {/* <div>
                <h4 className='mb-2 text-sm font-semibold text-foreground'>
                  Business Types
                </h4>
                <div className='flex flex-wrap gap-1.5 sm:gap-2'>
                  {[
                    'Restaurant',
                    'Salon',
                    'Gym',
                    'Clinic',
                    'Shop',
                    'Office',
                    'Hotel',
                    'School',
                    'Hospital',
                    'Bank',
                  ].map(business => {
                    const isSelected =
                      filters.tags?.includes(business.toLowerCase()) || false;
                    return (
                      <button
                        key={business}
                        onClick={() => {
                          handleTagToggle(business.toLowerCase());
                          setIsSearchExpanded(false);
                        }}
                        className={`rounded-full px-3 py-1.5 text-xs transition-all duration-200 sm:px-4 sm:py-2 sm:text-sm ${
                          isSelected
                            ? 'bg-teal-500 text-white shadow-md'
                            : 'bg-muted text-muted-foreground hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-900/20'
                        }`}
                      >
                        {business}
                      </button>
                    );
                  })}
                </div>
              </div> */}

              {/* Colors */}
              <div>
                <h4 className='mb-2 text-sm font-semibold text-foreground'>
                  Colors
                </h4>
                <div className='flex flex-wrap gap-1.5 sm:gap-2'>
                  {[
                    'Red',
                    'Blue',
                    'Green',
                    'Yellow',
                    'Orange',
                    'Purple',
                    'Pink',
                    'Black',
                    'White',
                    'Gold',
                    'Silver',
                    'Teal',
                  ].map(color => {
                    const isSelected =
                      filters.tags?.includes(color.toLowerCase()) || false;
                    return (
                      <button
                        key={color}
                        onClick={() => {
                          handleTagToggle(color.toLowerCase());
                          setIsSearchExpanded(false);
                        }}
                        className={`rounded-full px-3 py-1.5 text-xs transition-all duration-200 sm:px-4 sm:py-2 sm:text-sm ${
                          isSelected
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
            <div className='pb-3 sm:pb-4'>
              <div className='flex flex-wrap items-center gap-1.5 sm:gap-2'>
                <span className='text-xs font-medium text-muted-foreground sm:text-sm'>
                  Filters:
                </span>
                {filters.tags.map(tag => (
                  <div
                    key={tag}
                    className='flex items-center gap-1 rounded-full bg-teal-500 px-2 py-1 text-xs text-white sm:px-3 sm:text-sm'
                  >
                    <span className='capitalize'>{tag}</span>
                    <button
                      onClick={() => handleTagToggle(tag)}
                      className='rounded-full p-0.5 transition-colors hover:bg-white/20'
                    >
                      <svg
                        className='h-2.5 w-2.5 sm:h-3 sm:w-3'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M6 18L18 6M6 6l12 12'
                        />
                      </svg>
                    </button>
                  </div>
                ))}
                <button
                  onClick={() =>
                    handleFiltersChange({ ...filters, tags: undefined })
                  }
                  className='rounded-full border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:px-3 sm:text-sm'
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Masonry Gallery - Different Heights, No Gaps */}
      <div className='px-0.3 mx-auto py-6 sm:px-1 md:max-w-7xl lg:px-8'>
        {loading ? (
          <div className='columns-1 gap-4 space-y-4 md:columns-2 lg:columns-3'>
            {Array.from({ length: 15 }).map((_, index) => (
              <div
                key={index}
                className='mb-4 animate-pulse break-inside-avoid rounded-xl bg-muted'
                style={{ height: `${200 + Math.random() * 200}px` }}
              />
            ))}
          </div>
        ) : templates.length > 0 ? (
          <>
            {/* Masonry Layout - Different Heights */}
            <MasonryGrid
              templates={templates}
              onSelect={handleTemplateSelect}
              profileId=''
              lastItemRefCallback={lastTemplateElementRefCallback}
            />

            {/* Loading More Indicator */}
            {loadingMore && (
              <div className='flex justify-center py-8'>
                <Spinner size='md' />
              </div>
            )}

            {/* End of Results */}
            {!hasMore && templates.length > 0 && (
              <div className='py-8 text-center text-muted-foreground'>
                <p className='text-sm'>You've seen all templates</p>
              </div>
            )}
          </>
        ) : (
          <div className='py-16 text-center'>
            <div className='mb-6 text-muted-foreground'>
              <div className='mx-auto mb-6 flex justify-center'>
                <Mascot size='xl' animate={false} />
              </div>
              <h3 className='mb-2 text-xl font-medium text-foreground'>
                No templates found
              </h3>
              <p className='mx-auto max-w-md text-muted-foreground'>
                Try adjusting your search terms or filters to discover more
                templates.
              </p>
            </div>
            <Button
              variant='outline'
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
      />
    </Layout>
  );
};
