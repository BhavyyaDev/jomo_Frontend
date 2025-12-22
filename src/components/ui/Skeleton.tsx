import React from 'react';

export interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
  animate?: boolean;
}

const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width,
  height,
  rounded = false,
  animate = true,
}) => {
  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height)
    style.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      className={`bg-muted ${animate ? 'animate-pulse' : ''} ${
        rounded ? 'rounded-full' : 'rounded'
      } ${className}`}
      style={style}
      data-testid='skeleton'
      aria-label='Loading content'
    />
  );
};

export { Skeleton };
