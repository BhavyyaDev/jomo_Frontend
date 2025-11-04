import React from 'react';
import { Card, CardContent } from '../Card';
import { Skeleton } from '../Skeleton';

interface BrandGridSkeletonProps {
  count?: number;
  showActiveCard?: boolean;
}

export const BrandGridSkeleton: React.FC<BrandGridSkeletonProps> = ({ 
  count = 6,
  showActiveCard = false 
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 lg:px-8">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <Skeleton className="h-9 w-48 mb-2" />
          <Skeleton className="h-5 w-64" />
        </div>
        <Skeleton className="h-11 w-48" />
      </div>

      {/* Active Brand Card Skeleton */}
      {showActiveCard && (
        <Card className="mb-6 border-2 border-border">
          <CardContent className="py-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-lg" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-6 w-48 mb-1" />
                <Skeleton className="h-4 w-64" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Brand Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, index) => (
          <Card key={index} className="relative">
            <CardContent className="pt-6">
              {/* Logo Skeleton */}
              <div className="flex items-center justify-center mb-4">
                <Skeleton className="w-20 h-20 rounded-lg" />
              </div>

              {/* Brand Info Skeleton */}
              <div className="text-center mb-4">
                <Skeleton className="h-6 w-32 mx-auto mb-2" />
                <Skeleton className="h-4 w-48 mx-auto" />
              </div>

              {/* Color Palette Skeleton */}
              <div className="flex gap-2 mb-4">
                <Skeleton className="flex-1 h-8 rounded" />
                <Skeleton className="flex-1 h-8 rounded" />
                <Skeleton className="flex-1 h-8 rounded" />
              </div>

              {/* Action Buttons Skeleton */}
              <div className="flex gap-2">
                <Skeleton className="flex-1 h-9 rounded" />
                <Skeleton className="h-9 w-20 rounded" />
                <Skeleton className="h-9 w-20 rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
