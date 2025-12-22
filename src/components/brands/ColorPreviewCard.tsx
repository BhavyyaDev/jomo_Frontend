import React from 'react';

export interface ColorPreviewCardProps {
  color: string;
  label: string;
  previewText: string;
  onClick?: () => void;
}

const ColorPreviewCard: React.FC<ColorPreviewCardProps> = ({
  color,
  label,
  previewText,
  onClick,
}) => {
  const isClickable = !!onClick;

  return (
    <div
      onClick={onClick}
      className={isClickable ? 'group cursor-pointer' : ''}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={e => {
        if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div
        className='mb-2 h-24 w-full rounded-lg border border-border transition-transform group-hover:scale-105'
        style={{ backgroundColor: color }}
        aria-label={`${label} color: ${color}`}
      />
      <p className='text-sm font-medium text-foreground'>{label}</p>
      <p className='text-xs text-muted-foreground'>{color}</p>
      <p className='mt-2 text-sm font-semibold' style={{ color }}>
        {previewText}
      </p>
    </div>
  );
};

export { ColorPreviewCard };
