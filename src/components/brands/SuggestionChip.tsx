import React, { type ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface SuggestionChipProps {
  label: string;
  onClick: () => void;
  selected?: boolean;
  icon?: ReactNode;
  variant?: 'default' | 'ai';
}

const SuggestionChip: React.FC<SuggestionChipProps> = ({
  label,
  onClick,
  selected = false,
  icon,
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium',
        'border-2 transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2',
        selected
          ? 'scale-105 border-primary bg-primary text-primary-foreground shadow-lg'
          : 'border-border bg-background text-foreground hover:scale-105 hover:border-primary/50 hover:bg-primary/5',
        'active:scale-95'
      )}
      type='button'
      aria-pressed={selected}
    >
      {icon && <span className='flex-shrink-0'>{icon}</span>}
      <span>{label}</span>
    </button>
  );
};

export { SuggestionChip };
