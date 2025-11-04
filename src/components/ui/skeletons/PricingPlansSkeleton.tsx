import React from 'react';

export const PricingPlansSkeleton: React.FC = () => {
  return (
    <div className="w-full animate-pulse">
      {/* Billing cycle toggle skeleton */}
      <div className="flex justify-center mb-8">
        <div className="bg-muted rounded-full p-1 flex gap-2">
          <div className="h-10 w-24 bg-muted-foreground/20 rounded-full" />
          <div className="h-10 w-24 bg-muted-foreground/20 rounded-full" />
        </div>
      </div>

      {/* Plans grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-2xl p-6 space-y-4"
          >
            {/* Plan name */}
            <div className="h-6 w-24 bg-muted-foreground/20 rounded" />
            
            {/* Price */}
            <div className="space-y-2">
              <div className="h-10 w-32 bg-muted-foreground/20 rounded" />
              <div className="h-4 w-20 bg-muted-foreground/20 rounded" />
            </div>

            {/* Button */}
            <div className="h-10 w-full bg-muted-foreground/20 rounded-lg" />

            {/* Features list */}
            <div className="space-y-3 pt-4">
              {[1, 2, 3, 4, 5].map((j) => (
                <div key={j} className="flex items-center gap-2">
                  <div className="h-4 w-4 bg-muted-foreground/20 rounded-full" />
                  <div className="h-4 flex-1 bg-muted-foreground/20 rounded" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
