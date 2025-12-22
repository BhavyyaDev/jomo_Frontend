import React from 'react';
import { Spinner } from './Spinner';

export interface PageLoaderProps {
  message?: string;
  className?: string;
  fullScreen?: boolean;
  variant?: 'default' | 'minimal' | 'branded';
}

const PageLoader: React.FC<PageLoaderProps> = ({
  message = 'Loading...',
  className = '',
  fullScreen = true,
  variant = 'default',
}) => {
  const containerClasses = fullScreen
    ? 'fixed inset-0 bg-background/80 backdrop-blur-sm z-50'
    : 'w-full h-64';

  const renderContent = () => {
    switch (variant) {
      case 'minimal':
        return (
          <div className='flex items-center space-x-2'>
            <Spinner size='sm' />
            <span className='text-sm text-muted-foreground'>{message}</span>
          </div>
        );

      case 'branded':
        return (
          <div className='space-y-4 text-center'>
            {/* Logo placeholder - replace with actual logo */}
            <div className='bg-accent-medium mx-auto flex h-16 w-16 items-center justify-center rounded-lg'>
              <span className='text-xl font-bold text-white'>J</span>
            </div>
            <div className='space-y-2'>
              <Spinner size='lg' className='mx-auto' />
              <p className='text-muted-foreground'>{message}</p>
            </div>
          </div>
        );

      default:
        return (
          <div className='space-y-4 text-center'>
            <Spinner size='lg' className='mx-auto' />
            <p className='text-muted-foreground'>{message}</p>
          </div>
        );
    }
  };

  return (
    <div
      className={`${containerClasses} flex items-center justify-center ${className}`}
      data-testid='page-loader'
      role='status'
      aria-live='polite'
      aria-label={message}
    >
      <div className='rounded-lg border bg-card p-8 shadow-lg'>
        {renderContent()}
      </div>
    </div>
  );
};

export { PageLoader };
