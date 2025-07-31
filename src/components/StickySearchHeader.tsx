import React, { useEffect, useRef } from 'react';
import { useRecoilState } from 'recoil';
import { TemplateSearch } from './TemplateSearch';
import { 
  templateFiltersState, 
  stickyHeaderState
} from '../state/atoms';
import type { TemplateFilters, TemplateSearchSuggestion } from '../types/template';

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
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
    </svg>
  );

  return (
    <div
      ref={headerRef}
      className={`
        sticky top-0 z-40 transition-all duration-300 ease-in-out
        ${isSticky 
          ? 'backdrop-blur-xl bg-white/95 dark:bg-gray-900/95 shadow-lg border-b border-gray-200/50 dark:border-gray-700/50' 
          : 'bg-background border-b border-border'
        }
      `}
      style={{
        transform: isSticky ? 'translateY(0)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Search Container */}
        <div className={`transition-all duration-300 ${isSticky ? 'py-3' : 'py-4'}`}>
          {/* Search Bar */}
          <div className="mb-4">
            <div className={`
              transition-all duration-300 mx-auto
              ${isSticky ? 'max-w-xl' : 'max-w-2xl'}
            `}>
              <TemplateSearch
                value={searchQuery}
                onChange={onSearchChange}
                onSuggestionSelect={onSearchSuggestionSelect}
                placeholder="Search for templates..."
                className="w-full"
              />
            </div>
          </div>

          {/* Results Bar and Sort - Same Line */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Results Count */}
            <div className="flex items-center gap-3">
              {loading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-accent-medium"></div>
                  <span>Searching...</span>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  {resultsCount > 0 ? (
                    <>
                      <span className="font-medium text-foreground">{resultsCount.toLocaleString()}</span>
                      {' '}result{resultsCount !== 1 ? 's' : ''}
                    </>
                  ) : (
                    'No results'
                  )}
                </span>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-sm text-muted-foreground whitespace-nowrap">
                Sort by:
              </label>
              <div className="relative">
                <select
                  id="sort-select"
                  value={`${filters.sortBy}-${filters.sortOrder}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split('-');
                    handleFiltersChange({ 
                      ...filters, 
                      sortBy: sortBy as any, 
                      sortOrder: sortOrder as any 
                    });
                  }}
                  className={`
                    appearance-none pl-3 pr-10 py-2 text-sm border border-border rounded-lg 
                    bg-background focus:outline-none focus:ring-2 focus:ring-accent-medium/20 
                    focus:border-accent-medium transition-all cursor-pointer
                    hover:border-accent-medium/50
                    ${isSticky ? 'min-w-[140px]' : 'min-w-[160px]'}
                  `}
                >
                  <option value="popularity-desc">Most Popular</option>
                  <option value="newest-desc">Newest First</option>
                  <option value="name-asc">Name A-Z</option>
                  <option value="name-desc">Name Z-A</option>
                </select>
                
                {/* Custom dropdown arrow with sort icon */}
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-muted-foreground">
                  {getSortIcon()}
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tags Placeholder - Will be implemented in next task */}
          <div className="mt-4">
            {/* Placeholder for HorizontalFilterTags component */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => handleFiltersChange({ ...filters, category: undefined })}
                className={`px-4 py-2 text-sm rounded-full transition-all duration-200 ${
                  !filters.category
                    ? 'bg-accent-medium text-white shadow-md'
                    : 'bg-muted text-muted-foreground hover:bg-accent-medium/10 hover:text-accent-medium hover:shadow-sm'
                }`}
              >
                All
              </button>
              {/* Basic category filters for now - will be enhanced in task 5 */}
              {['Social Media', 'Business', 'Events', 'Marketing', 'Personal'].map(category => (
                <button
                  key={category}
                  onClick={() => handleFiltersChange({ 
                    ...filters, 
                    category: filters.category === category ? undefined : category 
                  })}
                  className={`px-4 py-2 text-sm rounded-full transition-all duration-200 ${
                    filters.category === category
                      ? 'bg-accent-medium text-white shadow-md'
                      : 'bg-muted text-muted-foreground hover:bg-accent-medium/10 hover:text-accent-medium hover:shadow-sm'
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
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-medium/20 to-transparent" />
      )}
    </div>
  );
};