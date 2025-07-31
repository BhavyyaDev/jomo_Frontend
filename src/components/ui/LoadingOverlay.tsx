import React from 'react';
import { Spinner } from './Spinner';

export interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
  className?: string;
  transparent?: boolean;
  children?: React.ReactNode;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isVisible,
  message = 'Loading...',
  className = '',
  transparent = false,
  children,
}) => {
  if (!isVisible) {
    return <>{children}</>;
  }

  const overlayClasses = transparent
    ? 'bg-background/50'
    : 'bg-background/80 backdrop-blur-sm';

  return (
    <div className={`relative ${className}`}>
      {children}
      <div
        className={`absolute inset-0 ${overlayClasses} flex items-center justify-center z-10 rounded-lg`}
        data-testid="loading-overlay"
        role="status"
        aria-live="polite"
        aria-label={message}
      >
        <div className="bg-card border rounded-lg p-6 shadow-lg">
          <div className="flex items-center space-x-3">
            <Spinner size="md" />
            <span className="text-muted-foreground">{message}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export { LoadingOverlay };