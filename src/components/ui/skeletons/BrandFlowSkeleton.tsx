import React from 'react';
import { Card, CardContent } from '../Card';
import { Skeleton } from '../Skeleton';

export const BrandFlowSkeleton: React.FC = () => {
  return (
    <div className='min-h-screen bg-background'>
      <div className='mx-auto max-w-5xl px-4 py-8 lg:px-8'>
        {/* Progress Indicator Skeleton */}
        <div className='mb-8'>
          <div className='mb-4 flex items-center justify-between'>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className='flex flex-col items-center'>
                <Skeleton className='mb-2 h-8 w-8 rounded-full' />
                <Skeleton className='h-3 w-12' />
              </div>
            ))}
          </div>
          <Skeleton className='h-2 w-full rounded-full' />
        </div>

        {/* Step Content Skeleton */}
        <Card>
          <CardContent className='p-6 sm:p-8'>
            {/* Step Header */}
            <div className='mb-6'>
              <Skeleton className='mb-2 h-8 w-64' />
              <Skeleton className='h-4 w-96' />
            </div>

            {/* Form Content */}
            <div className='space-y-6'>
              {/* Input Field 1 */}
              <div>
                <Skeleton className='mb-2 h-4 w-32' />
                <Skeleton className='h-12 w-full rounded-lg' />
              </div>

              {/* Input Field 2 */}
              <div>
                <Skeleton className='mb-2 h-4 w-40' />
                <Skeleton className='h-12 w-full rounded-lg' />
              </div>

              {/* Suggestion Cards */}
              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                {[1, 2, 3, 4].map(i => (
                  <Skeleton key={i} className='h-16 rounded-lg' />
                ))}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className='mt-8 flex justify-between border-t border-border pt-6'>
              <Skeleton className='h-11 w-32 rounded-lg' />
              <Skeleton className='h-11 w-32 rounded-lg' />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
