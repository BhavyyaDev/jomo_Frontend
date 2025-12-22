import React from 'react';

export const PricingPlansSkeleton: React.FC = () => {
  return (
    <div className='w-full animate-pulse'>
      {/* Billing cycle toggle skeleton */}
      <div className='mb-8 flex justify-center'>
        <div className='flex gap-2 rounded-full bg-muted p-1'>
          <div className='h-10 w-24 rounded-full bg-muted-foreground/20' />
          <div className='h-10 w-24 rounded-full bg-muted-foreground/20' />
        </div>
      </div>

      {/* Plans grid skeleton */}
      <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className='space-y-4 rounded-2xl border border-border bg-card p-6'
          >
            {/* Plan name */}
            <div className='h-6 w-24 rounded bg-muted-foreground/20' />

            {/* Price */}
            <div className='space-y-2'>
              <div className='h-10 w-32 rounded bg-muted-foreground/20' />
              <div className='h-4 w-20 rounded bg-muted-foreground/20' />
            </div>

            {/* Button */}
            <div className='h-10 w-full rounded-lg bg-muted-foreground/20' />

            {/* Features list */}
            <div className='space-y-3 pt-4'>
              {[1, 2, 3, 4, 5].map(j => (
                <div key={j} className='flex items-center gap-2'>
                  <div className='h-4 w-4 rounded-full bg-muted-foreground/20' />
                  <div className='h-4 flex-1 rounded bg-muted-foreground/20' />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
