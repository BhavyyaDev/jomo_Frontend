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
  variant = 'default',
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium',
        'transition-all duration-200 border-2',
        'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2',
        selected
          ? 'bg-primary text-primary-foreground border-primary shadow-lg scale-105'
          : 'bg-background text-foreground border-border hover:border-primary/50 hover:bg-primary/5 hover:scale-105',
        'active:scale-95'
      )}
      type="button"
      aria-pressed={selected}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{label}</span>
    </button>
  );
};

export { SuggestionChip };
