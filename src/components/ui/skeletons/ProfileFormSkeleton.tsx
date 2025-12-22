import React from 'react';
import { Skeleton } from '../Skeleton';
import { Card, CardContent, CardHeader } from '../Card';

export interface ProfileFormSkeletonProps {
  className?: string;
  mode?: 'create' | 'edit';
}

const ProfileFormSkeleton: React.FC<ProfileFormSkeletonProps> = ({
  className = '',
  mode = 'create',
}) => {
  return (
    <div
      className={`mx-auto max-w-2xl space-y-6 ${className}`}
      data-testid='profile-form-skeleton'
    >
      {/* Header */}
      <div className='space-y-2'>
        <Skeleton height={32} width='60%' />
        <Skeleton height={16} width='80%' />
      </div>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <Skeleton height={20} width='40%' />
        </CardHeader>
        <CardContent className='space-y-4'>
          {/* Business Name */}
          <div className='space-y-2'>
            <Skeleton height={16} width='30%' />
            <Skeleton height={40} />
          </div>

          {/* Tagline */}
          <div className='space-y-2'>
            <Skeleton height={16} width='25%' />
            <Skeleton height={40} />
          </div>

          {/* Description */}
          <div className='space-y-2'>
            <Skeleton height={16} width='35%' />
            <Skeleton height={80} />
          </div>
        </CardContent>
      </Card>

      {/* Logo Upload */}
      <Card>
        <CardHeader>
          <Skeleton height={20} width='30%' />
        </CardHeader>
        <CardContent>
          <div className='flex items-center space-x-4'>
            <Skeleton width={80} height={80} rounded />
            <div className='flex-1 space-y-2'>
              <Skeleton height={16} width='60%' />
              <Skeleton height={40} width='40%' />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Brand Colors */}
      <Card>
        <CardHeader>
          <Skeleton height={20} width='35%' />
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className='space-y-2'>
                <Skeleton height={16} width='60%' />
                <div className='flex items-center space-x-2'>
                  <Skeleton width={40} height={40} rounded />
                  <Skeleton height={40} className='flex-1' />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Typography */}
      <Card>
        <CardHeader>
          <Skeleton height={20} width='30%' />
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className='space-y-2'>
                <Skeleton height={16} width='50%' />
                <Skeleton height={40} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Address (Optional) */}
      <Card>
        <CardHeader>
          <Skeleton height={20} width='25%' />
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className='space-y-2'>
                <Skeleton height={16} width='40%' />
                <Skeleton height={40} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Products/Services */}
      <Card>
        <CardHeader>
          <Skeleton height={20} width='40%' />
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Skeleton height={16} width='60%' />
            <Skeleton height={80} />
          </div>
          <div className='flex flex-wrap gap-2'>
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton
                key={index}
                height={24}
                width={60}
                className='rounded-full'
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className='flex justify-end space-x-4 pt-6'>
        <Skeleton height={40} width={80} />
        <Skeleton height={40} width={mode === 'create' ? 120 : 100} />
      </div>
    </div>
  );
};

export { ProfileFormSkeleton };
