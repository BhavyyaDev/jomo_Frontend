import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ProgressIndicatorProps {
  current: number;
  total: number;
  onStepClick?: (step: number) => void;
  allowJump?: boolean;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  current,
  total,
  onStepClick,
  allowJump = false,
}) => {
  return (
    <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border py-3 sm:py-4">
      <div className="max-w-4xl mx-auto px-4">
        {/* Mobile View - Simple Progress Bar */}
        <div className="block lg:hidden">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-foreground">
              Step {current + 1} of {total}
            </p>
            <p className="text-xs text-muted-foreground">
              {Math.round(((current + 1) / total) * 100)}%
            </p>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 ease-out"
              style={{ width: `${((current + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        {/* Desktop View - All Steps */}
        <div className="hidden lg:block">
          <div className="flex items-center justify-between">
            {Array.from({ length: total }, (_, i) => (
              <React.Fragment key={i}>
                <div
                  className={cn(
                    'flex items-center justify-center w-8 h-8 rounded-full transition-all',
                    i < current && 'bg-primary text-primary-foreground',
                    i === current && 'bg-primary text-primary-foreground ring-4 ring-primary/20',
                    i > current && 'bg-muted text-muted-foreground',
                    allowJump && 'cursor-pointer hover:scale-110'
                  )}
                  onClick={() => allowJump && onStepClick?.(i)}
                  role={allowJump ? 'button' : undefined}
                  tabIndex={allowJump ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (allowJump && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onStepClick?.(i);
                    }
                  }}
                  aria-label={`Step ${i + 1} of ${total}`}
                  aria-current={i === current ? 'step' : undefined}
                >
                  {i < current ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <span className="text-sm font-medium">{i + 1}</span>
                  )}
                </div>
                {i < total - 1 && (
                  <div
                    className={cn(
                      'flex-1 h-1 mx-2 rounded-full transition-all',
                      i < current ? 'bg-primary' : 'bg-muted'
                    )}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="text-center mt-2">
            <p className="text-sm text-muted-foreground">
              Step {current + 1} of {total}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export { ProgressIndicator };
