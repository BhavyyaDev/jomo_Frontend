import React from 'react';
import { Card, CardContent } from '../Card';
import { Skeleton } from '../Skeleton';

interface BrandGridSkeletonProps {
  count?: number;
  showActiveCard?: boolean;
}

export const BrandGridSkeleton: React.FC<BrandGridSkeletonProps> = ({
  count = 6,
  showActiveCard = false,
}) => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 lg:px-8'>
      {/* Header Skeleton */}
      <div className='mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <Skeleton className='mb-2 h-9 w-48' />
          <Skeleton className='h-5 w-64' />
        </div>
        <Skeleton className='h-11 w-48' />
      </div>

      {/* Active Brand Card Skeleton */}
      {showActiveCard && (
        <Card className='mb-6 border-2 border-border'>
          <CardContent className='py-4'>
            <div className='flex items-center gap-4'>
              <Skeleton className='h-16 w-16 rounded-lg' />
              <div className='flex-1'>
                <Skeleton className='mb-2 h-4 w-32' />
                <Skeleton className='mb-1 h-6 w-48' />
                <Skeleton className='h-4 w-64' />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Brand Grid Skeleton */}
      <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
        {Array.from({ length: count }).map((_, index) => (
          <Card key={index} className='relative'>
            <CardContent className='pt-6'>
              {/* Logo Skeleton */}
              <div className='mb-4 flex items-center justify-center'>
                <Skeleton className='h-20 w-20 rounded-lg' />
              </div>

              {/* Brand Info Skeleton */}
              <div className='mb-4 text-center'>
                <Skeleton className='mx-auto mb-2 h-6 w-32' />
                <Skeleton className='mx-auto h-4 w-48' />
              </div>

              {/* Color Palette Skeleton */}
              <div className='mb-4 flex gap-2'>
                <Skeleton className='h-8 flex-1 rounded' />
                <Skeleton className='h-8 flex-1 rounded' />
                <Skeleton className='h-8 flex-1 rounded' />
              </div>

              {/* Action Buttons Skeleton */}
              <div className='flex gap-2'>
                <Skeleton className='h-9 flex-1 rounded' />
                <Skeleton className='h-9 w-20 rounded' />
                <Skeleton className='h-9 w-20 rounded' />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
