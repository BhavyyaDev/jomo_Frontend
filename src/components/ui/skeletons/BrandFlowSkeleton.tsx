import React from 'react';
import { Card, CardContent } from '../Card';
import { Skeleton } from '../Skeleton';

export const BrandFlowSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-8 lg:px-8">
        {/* Progress Indicator Skeleton */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="flex flex-col items-center">
                <Skeleton className="w-8 h-8 rounded-full mb-2" />
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>

        {/* Step Content Skeleton */}
        <Card>
          <CardContent className="p-6 sm:p-8">
            {/* Step Header */}
            <div className="mb-6">
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-4 w-96" />
            </div>

            {/* Form Content */}
            <div className="space-y-6">
              {/* Input Field 1 */}
              <div>
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>

              {/* Input Field 2 */}
              <div>
                <Skeleton className="h-4 w-40 mb-2" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>

              {/* Suggestion Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-16 rounded-lg" />
                ))}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-border">
              <Skeleton className="h-11 w-32 rounded-lg" />
              <Skeleton className="h-11 w-32 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
