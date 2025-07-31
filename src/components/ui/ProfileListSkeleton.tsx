import React from 'react';
import { Card, CardContent } from './Card';

export interface ProfileListSkeletonProps {
  count?: number;
}

export const ProfileListSkeleton: React.FC<ProfileListSkeletonProps> = ({ count = 6 }) => {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="h-8 rounded-md w-48 skeleton-shimmer"></div>
        <div className="h-10 rounded-md w-32 skeleton-shimmer"></div>
      </div>

      {/* Filters Skeleton */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            <div className="flex-1">
              <div className="h-10 rounded-md skeleton-shimmer"></div>
            </div>
            <div className="flex gap-2">
              <div className="h-10 rounded-md w-24 skeleton-shimmer"></div>
              <div className="h-10 rounded-md w-24 skeleton-shimmer"></div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Cards Skeleton */}
      <div className="grid gap-4">
        {[...Array(count)].map((_, index) => (
          <Card key={index} variant="elevated">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Logo Skeleton */}
                <div className="flex-shrink-0 mx-auto sm:mx-0">
                  <div className="w-16 h-16 rounded-lg skeleton-shimmer"></div>
                </div>

                {/* Content Skeleton */}
                <div className="flex-1 min-w-0 space-y-3">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div className="space-y-2 flex-1">
                      <div className="h-6 rounded-md w-3/4 skeleton-shimmer"></div>
                      <div className="h-4 rounded-md w-1/2 skeleton-shimmer"></div>
                    </div>
                    
                    {/* Actions Skeleton */}
                    <div className="flex gap-1 justify-center sm:justify-start">
                      <div className="w-8 h-8 rounded-md skeleton-shimmer"></div>
                      <div className="w-8 h-8 rounded-md skeleton-shimmer"></div>
                      <div className="w-8 h-8 rounded-md skeleton-shimmer"></div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <div className="h-4 rounded-md w-full skeleton-shimmer"></div>
                    <div className="h-4 rounded-md w-4/5 skeleton-shimmer"></div>
                  </div>

                  {/* Color Palette */}
                  <div className="flex items-center gap-2">
                    <div className="h-3 rounded-md w-12 skeleton-shimmer"></div>
                    <div className="flex gap-1">
                      <div className="w-4 h-4 rounded skeleton-shimmer"></div>
                      <div className="w-4 h-4 rounded skeleton-shimmer"></div>
                      <div className="w-4 h-4 rounded skeleton-shimmer"></div>
                    </div>
                  </div>

                  {/* Products */}
                  <div className="flex flex-wrap gap-1 justify-center sm:justify-start">
                    <div className="h-6 rounded-full w-20 skeleton-shimmer"></div>
                    <div className="h-6 rounded-full w-16 skeleton-shimmer"></div>
                    <div className="h-6 rounded-full w-24 skeleton-shimmer"></div>
                  </div>

                  {/* Metadata */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-center sm:text-left">
                    <div className="h-3 rounded-md w-24 skeleton-shimmer"></div>
                    <div className="h-3 rounded-md w-24 skeleton-shimmer"></div>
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