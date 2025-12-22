import React from 'react';

export interface SkeletonSuggestionsProps {
  count?: number;
}

const SkeletonSuggestions: React.FC<SkeletonSuggestionsProps> = ({
  count = 5,
}) => {
  return (
    <div
      className='flex flex-wrap gap-3'
      role='status'
      aria-label='Loading suggestions'
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className='h-10 w-32 animate-pulse rounded-full bg-muted'
          aria-hidden='true'
        />
      ))}
      <span className='sr-only'>Loading suggestions...</span>
    </div>
  );
};

export { SkeletonSuggestions };
