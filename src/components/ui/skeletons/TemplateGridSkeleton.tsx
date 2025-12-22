import React from 'react';
import { Skeleton } from '../Skeleton';
import { Card, CardContent } from '../Card';

export interface TemplateGridSkeletonProps {
  className?: string;
  itemCount?: number;
  columns?: 1 | 2 | 3 | 4;
}

const TemplateGridSkeleton: React.FC<TemplateGridSkeletonProps> = ({
  className = '',
  itemCount = 12,
  columns = 3,
}) => {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  return (
    <div
      className={`space-y-6 ${className}`}
      data-testid='template-grid-skeleton'
    >
      {/* Filter Bar */}
      <div className='flex flex-col gap-4 sm:flex-row'>
        <Skeleton height={40} width={200} />
        <Skeleton height={40} width={150} />
        <Skeleton height={40} width={120} />
        <div className='flex-1' />
        <Skeleton height={40} width={100} />
      </div>

      {/* Template Grid */}
      <div className={`grid ${gridCols[columns]} gap-6`}>
        {Array.from({ length: itemCount }).map((_, index) => (
          <Card key={index} className='overflow-hidden'>
            <div className='aspect-square'>
              <Skeleton height='100%' className='rounded-none' />
            </div>
            <CardContent className='space-y-2 p-4'>
              <Skeleton height={16} width='80%' />
              <Skeleton height={12} width='60%' />
              <div className='flex items-center justify-between pt-2'>
                <div className='flex space-x-1'>
                  {Array.from({ length: 3 }).map((_, tagIndex) => (
                    <Skeleton
                      key={tagIndex}
                      height={20}
                      width={50}
                      className='rounded-full'
                    />
                  ))}
                </div>
                <Skeleton height={16} width={40} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Load More Button */}
      <div className='flex justify-center pt-6'>
        <Skeleton height={40} width={120} className='rounded-lg' />
      </div>
    </div>
  );
};

export { TemplateGridSkeleton };
