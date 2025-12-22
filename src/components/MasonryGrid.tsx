import React, { useState } from 'react';
import Masonry from 'react-masonry-css';
import type { Template } from '../types/template';

interface TemplateMasonryGridProps {
  templates: Template[];
  loading?: boolean;
  lastItemRefCallback?: (node: HTMLDivElement) => void;
  onTemplateClick?: (template: Template) => void;
}

interface CardProps {
  template: Template;
  onTemplateClick?: (template: Template) => void;
}

const breakpointColumnsObj: Record<string, number> = {
  default: 4,
  1024: 4,
  768: 2,
  500: 2,
};

const Card: React.FC<CardProps> = ({ template, onTemplateClick }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [aspectRatio, setAspectRatio] = useState('1 / 1'); // Start with 1:1 square

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.target as HTMLImageElement;
    const width = img.naturalWidth;
    const height = img.naturalHeight;

    // Update aspect ratio based on actual image dimensions
    if (width && height) {
      setAspectRatio(`${width} / ${height}`);
    }

    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true); // Show error state
  };

  const handleClick = () => {
    if (onTemplateClick) {
      onTemplateClick(template);
    }
  };

  return (
    <div
      id={`template-card-${template.id}`}
      role='button'
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      className='group relative cursor-pointer break-inside-avoid overflow-hidden rounded-xl transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl'
      style={{
        aspectRatio: aspectRatio,
        willChange: imageLoaded ? 'auto' : 'aspect-ratio', // Optimize for aspect ratio change
        transition:
          'aspect-ratio 0.3s ease, transform 0.5s ease, box-shadow 0.5s ease',
      }}
    >
      {/* Skeleton Placeholder - Glassmorphism with Black Backdrop */}
      {!imageLoaded && (
        <div className='absolute inset-0'>
          {/* Black backdrop with 30% opacity */}
          <div className='absolute inset-0 bg-black/30' />

          {/* Glassmorphism layer */}
          <div className='absolute inset-0 bg-white/10 backdrop-blur-md dark:bg-white/5'>
            {/* Shimmer effect */}
            <div className='absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent' />

            {/* Template icon placeholder */}
            <div className='absolute inset-0 flex items-center justify-center'>
              <svg
                className='h-12 w-12 text-white/60 drop-shadow-lg'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={1.5}
                  d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Template Image Container - Glassmorphism background while loading */}
      <div className='relative h-full w-full overflow-hidden rounded-xl'>
        {/* Glassmorphism background (visible while image loads) */}
        {!imageLoaded && (
          <div className='absolute inset-0'>
            {/* Black backdrop with 30% opacity */}
            <div className='absolute inset-0 bg-black/30' />

            {/* Glassmorphism layer */}
            <div className='absolute inset-0 bg-white/10 backdrop-blur-md'>
              {/* Shimmer effect */}
              <div className='absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent' />
            </div>
          </div>
        )}

        {!imageError ? (
          <img
            src={template.previewUrl} // Use previewUrl from template
            alt={template.name}
            className={`h-full w-full object-cover transition-all duration-500 ${
              imageLoaded ? 'opacity-100 group-hover:scale-110' : 'opacity-0'
            }`}
            loading='lazy'
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        ) : (
          // Error state
          <div className='flex h-full w-full items-center justify-center bg-gray-200 dark:bg-gray-800'>
            <div className='text-center'>
              <svg
                className='mx-auto h-12 w-12 text-gray-400'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              <p className='mt-2 text-xs text-gray-500'>Failed to load</p>
            </div>
          </div>
        )}

        {/* Gradient Overlay on Hover - Only show when image is loaded */}
        {imageLoaded && !imageError && (
          <>
            <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-all duration-500 group-hover:opacity-100' />

            {/* Shimmer Effect on Hover */}
            <div className='absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-full' />

            {/* Template Info on Hover */}
            <div className='absolute bottom-0 left-0 right-0 translate-y-full p-4 transition-transform duration-500 group-hover:translate-y-0'>
              <h3 className='mb-1 text-lg font-bold text-white drop-shadow-lg'>
                {template.name}
              </h3>
              <p className='text-sm text-white/90 drop-shadow-md'>
                {template.category}
              </p>

              {/* Tag Gadges */}
              {/* {template.tags && template.tags.length > 0 && (
                <div className='mt-2 flex flex-wrap gap-1'>
                  {template.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className='rounded-full bg-white/20 px-2 py-0.5 text-xs text-white backdrop-blur-sm'
                    >
                      {tag}
                    </span>
                  ))}
                  {template.tags.length > 3 && (
                    <span className='rounded-full bg-white/20 px-2 py-0.5 text-xs text-white backdrop-blur-sm'>
                      +{template.tags.length - 3}
                    </span>
                  )}
                </div>
              )} */}
            </div>

            {/* Corner Accent */}
            <div className='absolute right-4 top-4 h-3 w-3 rounded-full bg-teal-400 opacity-0 shadow-lg shadow-teal-400/50 transition-opacity duration-500 group-hover:opacity-100' />
          </>
        )}
      </div>
    </div>
  );
};

export const MasonryGrid: React.FC<TemplateMasonryGridProps> = ({
  templates,
  loading = false,
  lastItemRefCallback,
  onTemplateClick,
}) => {
  if (loading) {
    return (
      <div className='columns-1 gap-4 space-y-4 md:columns-2 lg:columns-3'>
        {Array.from({ length: 15 }).map((_, index) => (
          <div
            key={index}
            className='mb-4 animate-pulse break-inside-avoid rounded-xl bg-muted'
            style={{ height: `${200 + Math.random() * 200}px` }}
          />
        ))}
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className='py-16 text-center'>
        <div className='mb-6 text-muted-foreground'>
          <h3 className='mb-2 text-xl font-medium text-foreground'>
            No templates found
          </h3>
          <p className='mx-auto max-w-md text-muted-foreground'>
            Try adjusting your search terms or filters to discover more
            templates.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Masonry
      breakpointCols={breakpointColumnsObj}
      className='flex w-auto gap-4'
      columnClassName='space-y-4'
    >
      {templates.map((template, index) => (
        <div
          key={template.id}
          ref={index === templates.length - 1 ? lastItemRefCallback : undefined}
        >
          <Card template={template} onTemplateClick={onTemplateClick} />
        </div>
      ))}
    </Masonry>
  );
};
