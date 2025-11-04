import React from 'react';
import { X, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ProductChipletProps {
  label: string;
  onRemove: () => void;
  suggested?: boolean;
}

const ProductChiplet: React.FC<ProductChipletProps> = ({
  label,
  onRemove,
  suggested = false,
}) => {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm',
        'bg-primary/10 text-primary border border-primary/20',
        'transition-all duration-200'
      )}
    >
      {suggested && <Sparkles className="w-3 h-3 flex-shrink-0" aria-label="AI suggested" />}
      <span>{label}</span>
      <button
        onClick={onRemove}
        className="hover:bg-primary/20 rounded-full p-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
        aria-label={`Remove ${label}`}
        type="button"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
};

export { ProductChiplet };
