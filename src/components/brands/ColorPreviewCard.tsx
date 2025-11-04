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
      className={isClickable ? 'cursor-pointer group' : ''}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div
        className="w-full h-24 rounded-lg mb-2 transition-transform group-hover:scale-105 border border-border"
        style={{ backgroundColor: color }}
        aria-label={`${label} color: ${color}`}
      />
      <p className="text-sm font-medium text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground">{color}</p>
      <p
        className="text-sm font-semibold mt-2"
        style={{ color }}
      >
        {previewText}
      </p>
    </div>
  );
};

export { ColorPreviewCard };
