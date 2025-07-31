import React from 'react';

export const PageLoader: React.FC = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-theme">
      <div className="flex flex-col items-center space-y-6">
        {/* Animated spinner */}
        <div className="relative">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-muted border-t-primary"></div>
          <div className="absolute inset-0 h-16 w-16 animate-ping rounded-full border-4 border-primary/20 opacity-20"></div>
        </div>
        
        {/* Loading text with animation */}
        <div className="text-center space-y-2">
          <p className="text-lg font-medium text-foreground animate-pulse">
            Loading...
          </p>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};