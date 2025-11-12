import React from 'react';
import { Mascot } from './ui/Mascot';

export const PageLoader: React.FC = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-theme">
      <div className="flex flex-col items-center space-y-6">
        {/* Mascot with bounce animation only */}
        <Mascot size="2xl" animate={true} />
        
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