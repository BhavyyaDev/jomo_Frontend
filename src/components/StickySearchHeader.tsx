import React, { useEffect, useRef } from 'react';
import { useRecoilState } from 'recoil';
import { TemplateSearch } from './TemplateSearch';
import { templateFiltersState, stickyHeaderState } from '../state/atoms';
import type {
  TemplateFilters,
  TemplateSearchSuggestion,
} from '../types/template';

interface StickySearchHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearchSuggestionSelect?: (suggestion: TemplateSearchSuggestion) => void;
  resultsCount: number;
  loading: boolean;
}

export const StickySearchHeader: React.FC<StickySearchHeaderProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSuggestionSelect,
  resultsCount,
  loading,
}) => {
  const [filters, setFilters] = useRecoilState(templateFiltersState);
  const [isSticky, setIsSticky] = useRecoilState(stickyHeaderState);
  const headerRef = useRef<HTMLDivElement>(null);

  // Scroll detection for sticky behavior
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;

          // Determine if header should be sticky (after scrolling past initial position)
          const shouldBeSticky = currentScrollY > 100;
          setIsSticky(shouldBeSticky);

          ticking = false;
        });
        ticking = true;
      }
    };

    // Add scroll listener with passive option for better performance
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Initial check
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [setIsSticky]);

  const handleFiltersChange = (newFilters: TemplateFilters) => {
    setFilters(newFilters);
  };

  const getSortIcon = () => (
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
        d='M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12'
      />
    </svg>
  );

  return (
    <div
      ref={headerRef}
      className={`sticky top-0 z-40 transition-all duration-300 ease-in-out ${
        isSticky
          ? 'border-b border-gray-200/50 bg-white/95 shadow-lg backdrop-blur-xl dark:border-gray-700/50 dark:bg-gray-900/95'
          : 'border-b border-border bg-background'
      } `}
      style={{
        transform: isSticky ? 'translateY(0)' : 'none',
      }}
    >
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Main Search Container */}
        <div
          className={`transition-all duration-300 ${isSticky ? 'py-3' : 'py-4'}`}
        >
          {/* Search Bar */}
          <div className='mb-4'>
            <div
              className={`mx-auto transition-all duration-300 ${isSticky ? 'max-w-xl' : 'max-w-2xl'} `}
            >
              <TemplateSearch
                value={searchQuery}
                onChange={onSearchChange}
                onTagSelect={
                  onSearchSuggestionSelect
                    ? (tag: string) =>
                        onSearchSuggestionSelect({
                          id: tag,
                          text: tag,
                          type: 'tag',
                        })
                    : undefined
                }
                placeholder='Search for templates...'
                className='w-full'
              />
            </div>
          </div>

          {/* Results Bar and Sort - Same Line */}
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            {/* Results Count */}
            <div className='flex items-center gap-3'>
              {loading ? (
                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                  <div className='border-accent-medium h-4 w-4 animate-spin rounded-full border-b-2'></div>
                  <span>Searching...</span>
                </div>
              ) : (
                <span className='whitespace-nowrap text-sm text-muted-foreground'>
                  {resultsCount > 0 ? (
                    <>
                      <span className='font-medium text-foreground'>
                        {resultsCount.toLocaleString()}
                      </span>{' '}
                      result{resultsCount !== 1 ? 's' : ''}
                    </>
                  ) : (
                    'No results'
                  )}
                </span>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className='flex items-center gap-2'>
              <label
                htmlFor='sort-select'
                className='whitespace-nowrap text-sm text-muted-foreground'
              >
                Sort by:
              </label>
              <div className='relative'>
                <select
                  id='sort-select'
                  value={`${filters.sortBy}-${filters.sortOrder}`}
                  onChange={e => {
                    const [sortBy, sortOrder] = e.target.value.split('-');
                    handleFiltersChange({
                      ...filters,
                      sortBy: sortBy as any,
                      sortOrder: sortOrder as any,
                    });
                  }}
                  className={`focus:ring-accent-medium/20 focus:border-accent-medium hover:border-accent-medium/50 cursor-pointer appearance-none rounded-lg border border-border bg-background py-2 pl-3 pr-10 text-sm transition-all focus:outline-none focus:ring-2 ${isSticky ? 'min-w-[140px]' : 'min-w-[160px]'} `}
                >
                  <option value='popularity-desc'>Most Popular</option>
                  <option value='newest-desc'>Newest First</option>
                  <option value='name-asc'>Name A-Z</option>
                  <option value='name-desc'>Name Z-A</option>
                </select>

                {/* Custom dropdown arrow with sort icon */}
                <div className='pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground'>
                  {getSortIcon()}
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tags Placeholder - Will be implemented in next task */}
          <div className='mt-4'>
            {/* Placeholder for HorizontalFilterTags component */}
            <div className='flex flex-wrap items-center gap-2'>
              <button
                onClick={() =>
                  handleFiltersChange({ ...filters, category: undefined })
                }
                className={`rounded-full px-4 py-2 text-sm transition-all duration-200 ${
                  !filters.category
                    ? 'bg-accent-medium text-white shadow-md'
                    : 'hover:bg-accent-medium/10 hover:text-accent-medium bg-muted text-muted-foreground hover:shadow-sm'
                }`}
              >
                All
              </button>
              {/* Basic category filters for now - will be enhanced in task 5 */}
              {[
                'Social Media',
                'Business',
                'Events',
                'Marketing',
                'Personal',
              ].map(category => (
                <button
                  key={category}
                  onClick={() =>
                    handleFiltersChange({
                      ...filters,
                      category:
                        filters.category === category ? undefined : category,
                    })
                  }
                  className={`rounded-full px-4 py-2 text-sm transition-all duration-200 ${
                    filters.category === category
                      ? 'bg-accent-medium text-white shadow-md'
                      : 'hover:bg-accent-medium/10 hover:text-accent-medium bg-muted text-muted-foreground hover:shadow-sm'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced visual separator when sticky */}
      {isSticky && (
        <div className='via-accent-medium/20 absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent to-transparent' />
      )}
    </div>
  );
};
