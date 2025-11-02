import React from 'react';
import { Card, CardContent } from '../Card';
import { Skeleton } from '../Skeleton';

export const BrandViewSkeleton: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24 lg:px-8 lg:pb-8">
      {/* Header Actions Skeleton */}
      <div className="flex items-center justify-between mb-6">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-32" />
      </div>

      {/* Brand Kit Preview Skeleton */}
      <Card className="mb-6">
        <div className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="border-b border-border pb-4 sm:pb-6">
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>

          {/* Logo & Basic Info */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
              <Skeleton className="w-24 h-24 sm:w-32 sm:h-32 rounded-lg flex-shrink-0" />
              <div className="flex-1 min-w-0 w-full space-y-3">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-6 w-80" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </div>

          {/* Color Palette */}
          <div className="border-t border-border pt-6 sm:pt-8">
            <div className="flex items-center gap-2 mb-4 sm:mb-6">
              <Skeleton className="w-6 h-6 rounded" />
              <Skeleton className="h-6 w-32" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="w-full h-24 sm:h-32 rounded-lg" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div className="border-t border-border pt-6 sm:pt-8">
            <div className="flex items-center gap-2 mb-4 sm:mb-6">
              <Skeleton className="w-6 h-6 rounded" />
              <Skeleton className="h-6 w-32" />
            </div>
            <div className="bg-muted/30 border-2 border-border rounded-lg p-4 sm:p-6">
              <div className="space-y-4">
                <div className="text-center sm:text-left">
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-10 w-64 mb-2" />
                  <Skeleton className="h-5 w-48" />
                </div>
                <div className="border-t border-border pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-40" />
                </div>
              </div>
            </div>
          </div>

          {/* Products & Services */}
          <div className="border-t border-border pt-6 sm:pt-8">
            <div className="flex items-center gap-2 mb-4 sm:mb-6">
              <Skeleton className="w-6 h-6 rounded" />
              <Skeleton className="h-6 w-48" />
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-9 w-24 rounded-full" />
              ))}
            </div>
          </div>

          {/* Address */}
          <div className="border-t border-border pt-6 sm:pt-8">
            <div className="flex items-center gap-2 mb-4 sm:mb-6">
              <Skeleton className="w-6 h-6 rounded" />
              <Skeleton className="h-6 w-40" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-4 w-56" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </div>
      </Card>

      {/* Social Media Preview Skeleton */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <Skeleton className="h-6 w-48 mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="w-full h-48 rounded-lg" />
                <Skeleton className="h-4 w-32" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
