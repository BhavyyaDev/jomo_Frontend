import React from 'react';
import { Skeleton } from '../Skeleton';
import { Card, CardContent, CardHeader } from '../Card';

export interface DashboardSkeletonProps {
  className?: string;
}

const DashboardSkeleton: React.FC<DashboardSkeletonProps> = ({
  className = '',
}) => {
  return (
    <div className={`space-y-6 ${className}`} data-testid='dashboard-skeleton'>
      {/* Header Stats Row */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className='pb-2'>
              <Skeleton height={16} width='60%' />
            </CardHeader>
            <CardContent>
              <Skeleton height={32} width='40%' className='mb-2' />
              <Skeleton height={12} width='80%' />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {/* Left Column - Recent Activity */}
        <div className='lg:col-span-2'>
          <Card>
            <CardHeader>
              <Skeleton height={20} width='40%' />
              <Skeleton height={14} width='60%' />
            </CardHeader>
            <CardContent className='space-y-4'>
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className='flex items-center space-x-4'>
                  <Skeleton width={48} height={48} rounded />
                  <div className='flex-1 space-y-2'>
                    <Skeleton height={16} width='70%' />
                    <Skeleton height={12} width='50%' />
                  </div>
                  <Skeleton height={12} width='20%' />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Quick Actions & Stats */}
        <div className='space-y-6'>
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <Skeleton height={20} width='60%' />
            </CardHeader>
            <CardContent className='space-y-3'>
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} height={40} className='rounded-lg' />
              ))}
            </CardContent>
          </Card>

          {/* Usage Chart */}
          <Card>
            <CardHeader>
              <Skeleton height={20} width='50%' />
            </CardHeader>
            <CardContent>
              <Skeleton height={200} className='rounded-lg' />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export { DashboardSkeleton };
