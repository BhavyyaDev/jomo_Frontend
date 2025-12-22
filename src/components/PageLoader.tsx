import React from 'react';
import { Mascot } from './ui/Mascot';

export const PageLoader: React.FC = () => {
  return (
    <div className='bg-gradient-theme flex min-h-screen items-center justify-center'>
      <div className='flex flex-col items-center space-y-6'>
        {/* Mascot with bounce animation only */}
        <Mascot size='2xl' animate={true} />

        {/* Loading text with animation */}
        <div className='space-y-2 text-center'>
          <p className='animate-pulse text-lg font-medium text-foreground'>
            Loading...
          </p>
          <div className='flex items-center justify-center space-x-1'>
            <div className='h-2 w-2 animate-bounce rounded-full bg-primary'></div>
            <div
              className='h-2 w-2 animate-bounce rounded-full bg-primary'
              style={{ animationDelay: '0.1s' }}
            ></div>
            <div
              className='h-2 w-2 animate-bounce rounded-full bg-primary'
              style={{ animationDelay: '0.2s' }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};
