import React from 'react';

export const ManageSubscriptionSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto animate-pulse space-y-6">
      {/* Current plan card skeleton */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="h-6 w-40 bg-muted-foreground/20 rounded" />
        
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-32 bg-muted-foreground/20 rounded" />
            <div className="h-4 w-48 bg-muted-foreground/20 rounded" />
          </div>
          <div className="h-12 w-12 bg-muted-foreground/20 rounded-full" />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4">
          <div className="space-y-2">
            <div className="h-4 w-24 bg-muted-foreground/20 rounded" />
            <div className="h-6 w-32 bg-muted-foreground/20 rounded" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-24 bg-muted-foreground/20 rounded" />
            <div className="h-6 w-32 bg-muted-foreground/20 rounded" />
          </div>
        </div>
      </div>

      {/* Billing information skeleton */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="h-6 w-48 bg-muted-foreground/20 rounded" />
        
        <div className="space-y-3">
          <div className="flex justify-between">
            <div className="h-4 w-32 bg-muted-foreground/20 rounded" />
            <div className="h-4 w-24 bg-muted-foreground/20 rounded" />
          </div>
          <div className="flex justify-between">
            <div className="h-4 w-40 bg-muted-foreground/20 rounded" />
            <div className="h-4 w-32 bg-muted-foreground/20 rounded" />
          </div>
          <div className="flex justify-between">
            <div className="h-4 w-36 bg-muted-foreground/20 rounded" />
            <div className="h-4 w-28 bg-muted-foreground/20 rounded" />
          </div>
        </div>
      </div>

      {/* Usage statistics skeleton */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="h-6 w-36 bg-muted-foreground/20 rounded" />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-24 bg-muted-foreground/20 rounded" />
              <div className="h-8 w-20 bg-muted-foreground/20 rounded" />
              <div className="h-2 w-full bg-muted-foreground/20 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons skeleton */}
      <div className="flex gap-4">
        <div className="h-10 w-32 bg-muted-foreground/20 rounded-lg" />
        <div className="h-10 w-40 bg-muted-foreground/20 rounded-lg" />
      </div>
    </div>
  );
};
