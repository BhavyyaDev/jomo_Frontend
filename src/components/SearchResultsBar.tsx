import React from 'react';
import { Spinner } from './ui/Spinner';

export interface SearchResultsBarProps {
  resultsCount: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSortChange: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  loading: boolean;
}

export const SearchResultsBar: React.FC<SearchResultsBarProps> = ({
  resultsCount,
  sortBy,
  sortOrder,
  onSortChange,
  loading,
}) => {
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [newSortBy, newSortOrder] = e.target.value.split('-');
    onSortChange(newSortBy, newSortOrder as 'asc' | 'desc');
  };

  const getSortIcon = () => {
    if (sortOrder === 'asc') {
      return (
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
    }
    return (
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
          d='M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4'
        />
      </svg>
    );
  };

  return (
    <div className='flex flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4'>
      {/* Results Count */}
      <div className='flex min-h-[24px] items-center gap-2'>
        {loading ? (
          <div className='flex items-center gap-2 text-sm text-muted-foreground'>
            <Spinner size='sm' />
            <span>Loading results...</span>
          </div>
        ) : (
          <span className='text-sm font-medium text-muted-foreground'>
            {resultsCount === 0
              ? 'No results found'
              : resultsCount === 1
                ? '1 result'
                : `${resultsCount.toLocaleString()} results`}
          </span>
        )}
      </div>

      {/* Sort Dropdown */}
      <div className='flex items-center gap-2 sm:gap-3'>
        <div className='flex items-center gap-2 text-sm text-muted-foreground'>
          <svg
            className='h-4 w-4 flex-shrink-0'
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
          <span className='hidden whitespace-nowrap sm:inline'>Sort by:</span>
        </div>

        <div className='relative'>
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={handleSortChange}
            disabled={loading}
            className='min-w-[140px] appearance-none rounded-lg border border-border bg-background px-3 py-2 pr-10 text-sm font-medium text-foreground transition-all duration-200 hover:border-teal-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[160px]'
          >
            <option value='popularity-desc'>Most Popular</option>
            <option value='popularity-asc'>Least Popular</option>
            <option value='newest-desc'>Newest First</option>
            <option value='newest-asc'>Oldest First</option>
            <option value='name-asc'>Name A-Z</option>
            <option value='name-desc'>Name Z-A</option>
          </select>

          {/* Custom dropdown arrow with sort direction indicator */}
          <div className='pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 transform items-center gap-1'>
            <span className='text-teal-600 dark:text-teal-400'>
              {getSortIcon()}
            </span>
            <svg
              className='h-3 w-3 text-muted-foreground'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M19 9l-7 7-7-7'
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
