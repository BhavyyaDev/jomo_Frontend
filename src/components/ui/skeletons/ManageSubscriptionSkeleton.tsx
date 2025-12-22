import React from 'react';

export const ManageSubscriptionSkeleton: React.FC = () => {
  return (
    <div className='mx-auto w-full max-w-4xl animate-pulse space-y-6'>
      {/* Current plan card skeleton */}
      <div className='space-y-4 rounded-2xl border border-border bg-card p-6'>
        <div className='h-6 w-40 rounded bg-muted-foreground/20' />

        <div className='flex items-center justify-between'>
          <div className='space-y-2'>
            <div className='h-8 w-32 rounded bg-muted-foreground/20' />
            <div className='h-4 w-48 rounded bg-muted-foreground/20' />
          </div>
          <div className='h-12 w-12 rounded-full bg-muted-foreground/20' />
        </div>

        <div className='grid grid-cols-2 gap-4 pt-4'>
          <div className='space-y-2'>
            <div className='h-4 w-24 rounded bg-muted-foreground/20' />
            <div className='h-6 w-32 rounded bg-muted-foreground/20' />
          </div>
          <div className='space-y-2'>
            <div className='h-4 w-24 rounded bg-muted-foreground/20' />
            <div className='h-6 w-32 rounded bg-muted-foreground/20' />
          </div>
        </div>
      </div>

      {/* Billing information skeleton */}
      <div className='space-y-4 rounded-2xl border border-border bg-card p-6'>
        <div className='h-6 w-48 rounded bg-muted-foreground/20' />

        <div className='space-y-3'>
          <div className='flex justify-between'>
            <div className='h-4 w-32 rounded bg-muted-foreground/20' />
            <div className='h-4 w-24 rounded bg-muted-foreground/20' />
          </div>
          <div className='flex justify-between'>
            <div className='h-4 w-40 rounded bg-muted-foreground/20' />
            <div className='h-4 w-32 rounded bg-muted-foreground/20' />
          </div>
          <div className='flex justify-between'>
            <div className='h-4 w-36 rounded bg-muted-foreground/20' />
            <div className='h-4 w-28 rounded bg-muted-foreground/20' />
          </div>
        </div>
      </div>

      {/* Usage statistics skeleton */}
      <div className='space-y-4 rounded-2xl border border-border bg-card p-6'>
        <div className='h-6 w-36 rounded bg-muted-foreground/20' />

        <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
          {[1, 2, 3].map(i => (
            <div key={i} className='space-y-2'>
              <div className='h-4 w-24 rounded bg-muted-foreground/20' />
              <div className='h-8 w-20 rounded bg-muted-foreground/20' />
              <div className='h-2 w-full rounded-full bg-muted-foreground/20' />
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons skeleton */}
      <div className='flex gap-4'>
        <div className='h-10 w-32 rounded-lg bg-muted-foreground/20' />
        <div className='h-10 w-40 rounded-lg bg-muted-foreground/20' />
      </div>
    </div>
  );
};
