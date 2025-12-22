import React from 'react';
import { Card, CardContent } from './Card';

export interface ProfileListSkeletonProps {
  count?: number;
}

export const ProfileListSkeleton: React.FC<ProfileListSkeletonProps> = ({
  count = 6,
}) => {
  return (
    <div className='space-y-6'>
      {/* Header Skeleton */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='skeleton-shimmer h-8 w-48 rounded-md'></div>
        <div className='skeleton-shimmer h-10 w-32 rounded-md'></div>
      </div>

      {/* Filters Skeleton */}
      <Card>
        <CardContent className='p-4'>
          <div className='flex flex-col gap-4 md:flex-row md:items-end'>
            <div className='flex-1'>
              <div className='skeleton-shimmer h-10 rounded-md'></div>
            </div>
            <div className='flex gap-2'>
              <div className='skeleton-shimmer h-10 w-24 rounded-md'></div>
              <div className='skeleton-shimmer h-10 w-24 rounded-md'></div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Cards Skeleton */}
      <div className='grid gap-4'>
        {[...Array(count)].map((_, index) => (
          <Card key={index} variant='elevated'>
            <CardContent className='p-4 sm:p-6'>
              <div className='flex flex-col gap-4 sm:flex-row sm:items-start'>
                {/* Logo Skeleton */}
                <div className='mx-auto flex-shrink-0 sm:mx-0'>
                  <div className='skeleton-shimmer h-16 w-16 rounded-lg'></div>
                </div>

                {/* Content Skeleton */}
                <div className='min-w-0 flex-1 space-y-3'>
                  {/* Header */}
                  <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
                    <div className='flex-1 space-y-2'>
                      <div className='skeleton-shimmer h-6 w-3/4 rounded-md'></div>
                      <div className='skeleton-shimmer h-4 w-1/2 rounded-md'></div>
                    </div>

                    {/* Actions Skeleton */}
                    <div className='flex justify-center gap-1 sm:justify-start'>
                      <div className='skeleton-shimmer h-8 w-8 rounded-md'></div>
                      <div className='skeleton-shimmer h-8 w-8 rounded-md'></div>
                      <div className='skeleton-shimmer h-8 w-8 rounded-md'></div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className='space-y-2'>
                    <div className='skeleton-shimmer h-4 w-full rounded-md'></div>
                    <div className='skeleton-shimmer h-4 w-4/5 rounded-md'></div>
                  </div>

                  {/* Color Palette */}
                  <div className='flex items-center gap-2'>
                    <div className='skeleton-shimmer h-3 w-12 rounded-md'></div>
                    <div className='flex gap-1'>
                      <div className='skeleton-shimmer h-4 w-4 rounded'></div>
                      <div className='skeleton-shimmer h-4 w-4 rounded'></div>
                      <div className='skeleton-shimmer h-4 w-4 rounded'></div>
                    </div>
                  </div>

                  {/* Products */}
                  <div className='flex flex-wrap justify-center gap-1 sm:justify-start'>
                    <div className='skeleton-shimmer h-6 w-20 rounded-full'></div>
                    <div className='skeleton-shimmer h-6 w-16 rounded-full'></div>
                    <div className='skeleton-shimmer h-6 w-24 rounded-full'></div>
                  </div>

                  {/* Metadata */}
                  <div className='flex flex-col gap-2 text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left'>
                    <div className='skeleton-shimmer h-3 w-24 rounded-md'></div>
                    <div className='skeleton-shimmer h-3 w-24 rounded-md'></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
