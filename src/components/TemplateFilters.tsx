import React from 'react';
import { Button } from './ui/Button';

import type { TemplateFilters } from '../types/template';
import { templateService } from '../services/templateService';

interface TemplateFiltersProps {
  filters: TemplateFilters;
  onFiltersChange: (filters: TemplateFilters) => void;
  className?: string;
}

export const TemplateFiltersComponent: React.FC<TemplateFiltersProps> = ({
  filters,
  onFiltersChange,
  className = '',
}) => {
  const categories = templateService.getCategories();
  const aspectRatios = templateService.getAspectRatios();
  const allTags = templateService.getAllTags();

  const handleFilterChange = (key: keyof TemplateFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  const handleTagToggle = (tag: string) => {
    const currentTags = filters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];

    handleFilterChange('tags', newTags.length > 0 ? newTags : undefined);
  };

  const clearFilters = () => {
    onFiltersChange({
      sortBy: 'popularity',
      sortOrder: 'desc',
    });
  };

  const hasActiveFilters = !!(
    filters.category ||
    filters.complexity ||
    filters.aspectRatio ||
    (filters.tags && filters.tags.length > 0)
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <h3 className='font-semibold text-foreground'>Filters</h3>
        {hasActiveFilters && (
          <Button
            variant='ghost'
            size='sm'
            onClick={clearFilters}
            className='p-1 text-xs text-muted-foreground hover:text-foreground'
          >
            Clear
          </Button>
        )}
      </div>

      {/* Category Filter */}
      <div className='space-y-2'>
        <h4 className='text-sm font-medium text-foreground'>Category</h4>
        <div className='grid grid-cols-1 gap-1'>
          {['', ...categories].map(category => (
            <button
              key={category || 'all'}
              onClick={() =>
                handleFilterChange('category', category || undefined)
              }
              className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
                (filters.category || '') === category
                  ? 'bg-accent-medium text-white'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {category || 'All Categories'}
            </button>
          ))}
        </div>
      </div>

      {/* Aspect Ratio Filter */}
      <div className='space-y-2'>
        <h4 className='text-sm font-medium text-foreground'>Format</h4>
        <div className='grid grid-cols-1 gap-1'>
          {['', ...aspectRatios].map(ratio => (
            <button
              key={ratio || 'all'}
              onClick={() =>
                handleFilterChange('aspectRatio', ratio || undefined)
              }
              className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
                (filters.aspectRatio || '') === ratio
                  ? 'bg-accent-medium text-white'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {ratio || 'All Formats'}
            </button>
          ))}
        </div>
      </div>

      {/* Complexity Filter */}
      <div className='space-y-2'>
        <h4 className='text-sm font-medium text-foreground'>License</h4>
        <div className='grid grid-cols-1 gap-1'>
          <button
            onClick={() => handleFilterChange('complexity', undefined)}
            className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
              !filters.complexity
                ? 'bg-accent-medium text-white'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            All
          </button>
          <button
            onClick={() => handleFilterChange('complexity', 'simple')}
            className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
              filters.complexity === 'simple'
                ? 'bg-accent-medium text-white'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            Free
          </button>
          <button
            onClick={() => handleFilterChange('complexity', 'complex')}
            className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
              filters.complexity === 'complex'
                ? 'bg-accent-medium text-white'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            Premium
          </button>
        </div>
      </div>

      {/* Tags Filter */}
      <div className='space-y-2'>
        <h4 className='text-sm font-medium text-foreground'>Popular Tags</h4>
        <div className='flex flex-wrap gap-1'>
          {allTags.slice(0, 8).map(tag => {
            const isSelected = filters.tags?.includes(tag) || false;
            return (
              <button
                key={tag}
                type='button'
                onClick={() => handleTagToggle(tag)}
                className={`rounded-md border px-2 py-1 text-xs transition-colors ${
                  isSelected
                    ? 'bg-accent-medium border-accent-medium text-white'
                    : 'hover:border-accent-medium border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
