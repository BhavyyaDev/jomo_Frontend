import React, { useState, useEffect, useRef } from 'react';
import type { GalleryItem } from '../hooks/useGalleryService';
import { BackgroundGradientAnimationGallery } from './ui/BackgroundGradientAnimationGallery';

interface GradientColors {
  start: string;
  end: string;
  c1: string;
  c2: string;
  c3: string;
  c4: string;
  c5: string;
  pointer: string;
}

interface CardBaseProps {
  label?: string;
  colors: GradientColors;
  dotColor?: string;
  className?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  isVisible?: boolean;
}

const CardBase: React.FC<CardBaseProps> = ({
  label,
  colors,
  dotColor,
  className,
  children,
  onClick,
  isVisible = true,
}) => {
  return (
    <div
      role='button'
      tabIndex={0}
      className={`group relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[20px] shadow-2xl ${className}`}
      onClick={onClick}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* Complex Background Animation */}
      <BackgroundGradientAnimationGallery
        gradientBackgroundStart={colors.start}
        gradientBackgroundEnd={colors.end}
        firstColor={colors.c1}
        secondColor={colors.c2}
        thirdColor={colors.c3}
        fourthColor={colors.c4}
        fifthColor={colors.c5}
        pointerColor={colors.pointer}
        size='120%'
        blendingValue='hard-light'
        className='absolute inset-0'
        containerClassName='absolute inset-0'
        interactive={false}
        isVisible={isVisible}
      />

      {/* Noise Overlay for texture */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat opacity-[0.05] mix-blend-overlay" />

      {/* Glassmorphic Foreground Content */}
      <div className='pointer-events-none absolute inset-0 z-20 flex flex-col'>
        {children ? (
          <div className='pointer-events-auto h-full w-full'>{children}</div>
        ) : (
          <div className='flex h-full flex-col justify-end p-6'>
            {/* Status Badge */}
            <div className='pointer-events-auto self-start'>
              <div className='relative overflow-hidden rounded-full border border-white/20 bg-white/10 px-4 py-2 shadow-lg backdrop-blur-md transition-transform duration-500 ease-out group-hover:scale-105 group-hover:bg-white/15'>
                <div className='flex items-center gap-3'>
                  {/* Glowing Dot */}
                  {dotColor && (
                    <div className='relative flex h-2.5 w-2.5'>
                      <span
                        className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${dotColor}`}
                      ></span>
                      <span
                        className={`relative inline-flex h-2.5 w-2.5 rounded-full shadow-[0_0_12px_rgba(255,255,255,0.6)] ${dotColor}`}
                      ></span>
                    </div>
                  )}
                  {/* Text */}
                  {label && (
                    <span className='text-sm font-semibold uppercase tracking-wide text-white drop-shadow-md'>
                      {label}
                    </span>
                  )}
                </div>
                {/* Shine effect on badge */}
                <div className='absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shimmer_1.5s_infinite]' />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Border gradient overlay */}
      <div className='pointer-events-none absolute inset-0 z-30 rounded-[20px] border border-white/10 ring-1 ring-inset ring-white/5' />
    </div>
  );
};

interface GalleryCardProps {
  item: GalleryItem;
  onSelect?: (item: GalleryItem) => void;
  onDelete?: (id: string) => void;
  onRetry?: (id: string) => void;
}

export const GalleryCard: React.FC<GalleryCardProps> = ({ item, onSelect }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for performance
  useEffect(() => {
    if (!cardRef.current) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          setIsVisible(entry.isIntersecting);
        });
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
      }
    );

    observer.observe(cardRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleDownload = async () => {
    if (!item?.result?.imageUrl) return;

    try {
      const imageUrl = item.result.imageUrl;
      const filename = `poster-${item._id.slice(-6)}-${Date.now()}.png`;

      // Fetch the image as a blob
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error('Failed to fetch image');

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Cleanup
      setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setImageLoaded(true);
    const img = e.target as HTMLImageElement;
    setImageDimensions({
      width: img.naturalWidth,
      height: img.naturalHeight,
    });
  };

  // Completed Card with Image
  if (item.status === 'completed' && item.result?.imageUrl) {
    return (
      <div
        ref={cardRef}
        role='button'
        tabIndex={0}
        className='group relative cursor-pointer break-inside-avoid transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl'
        onClick={() => onSelect?.(item)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect?.(item);
          }
        }}
        style={{
          aspectRatio: imageDimensions
            ? `${imageDimensions.width}/${imageDimensions.height}`
            : '1/1',
        }}
      >
        {/* Image */}
        <div className='relative h-full w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800'>
          {!imageLoaded && (
            <div className='absolute inset-0 flex items-center justify-center'>
              <div className='h-8 w-8 animate-spin rounded-full border-b-2 border-teal-500'></div>
            </div>
          )}
          <img
            src={item.result.imageUrl}
            alt='Generated poster'
            className={`h-full w-full object-cover transition-all duration-500 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={handleImageLoad}
          />

          {/* Download Button - Visible on hover (desktop) or always (mobile) */}
          <button
            onClick={e => {
              e.stopPropagation();
              handleDownload();
            }}
            title='Download Image'
            className='absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-100 backdrop-blur-sm transition-all duration-300 md:opacity-0 md:hover:scale-110 md:hover:bg-black/60 md:group-hover:opacity-100'
          >
            <svg
              className='h-4 w-4'
              xmlns='http://www.w3.org/2000/svg'
              fill='none'
              viewBox='0 0 24 24'
              strokeWidth='2'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3'
              />
            </svg>
          </button>

          {/* Enhanced Gradient Overlay */}
          <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-all duration-500 group-hover:opacity-100' />

          {/* Shimmer Effect on Hover */}
          <div className='absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-full' />

          {/* Corner Accent */}
          <div className='absolute right-4 top-4 h-3 w-3 rounded-full bg-green-400 opacity-0 shadow-lg shadow-green-400/50 transition-opacity duration-500 group-hover:opacity-100' />
        </div>
      </div>
    );
  }

  // Queued Card
  if (item.status === 'queued') {
    return (
      <div ref={cardRef}>
        <CardBase
          label='Queued'
          colors={{
            start: 'rgb(10, 10, 30)',
            end: 'rgb(5, 5, 15)',
            c1: '100, 150, 255',
            c2: '200, 200, 255',
            c3: '50, 50, 80',
            c4: '80, 100, 150',
            c5: '150, 180, 220',
            pointer: '100, 150, 255',
          }}
          dotColor='bg-indigo-400'
          className='ring-1 ring-indigo-500/20'
          onClick={() => onSelect?.(item)}
          isVisible={isVisible}
        />
      </div>
    );
  }

  // Processing Card
  if (item.status === 'processing') {
    return (
      <div ref={cardRef}>
        <CardBase
          label='Processing'
          colors={{
            start: 'rgb(15, 23, 22)',
            end: 'rgb(5, 10, 10)',
            c1: '0, 223, 216',
            c2: '79, 70, 229',
            c3: '59, 130, 246',
            c4: '168, 85, 247',
            c5: '34, 211, 238',
            pointer: '0, 223, 216',
          }}
          dotColor='bg-cyan-400'
          className='ring-1 ring-cyan-500/20'
          onClick={() => onSelect?.(item)}
          isVisible={isVisible}
        />
      </div>
    );
  }

  // Pending Card
  if (item.status === 'pending') {
    return (
      <div ref={cardRef}>
        <CardBase
          colors={{
            start: 'rgb(40, 20, 10)',
            end: 'rgb(20, 10, 5)',
            c1: '255, 140, 0',
            c2: '255, 80, 0',
            c3: '255, 200, 50',
            c4: '200, 50, 50',
            c5: '255, 160, 120',
            pointer: '255, 140, 0',
          }}
          className='ring-1 ring-orange-500/20 transition-transform duration-300 hover:-translate-y-1'
          onClick={() => onSelect?.(item)}
          isVisible={isVisible}
        >
          <div className='flex h-full w-full items-center justify-center'>
            <div className='relative overflow-hidden rounded-full border border-white/20 bg-white/5 px-4 py-2 shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-white/30 hover:bg-white/10 group-hover:shadow-2xl sm:px-6 sm:py-2.5'>
              <span className='text-[10px] font-semibold uppercase tracking-[0.15em] text-white/80 group-hover:text-white sm:text-xs sm:tracking-[0.2em]'>
                Click to preview
              </span>
              {/* Subtle shine */}
              <div className='absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent hover:animate-[shimmer_1s_infinite]' />
            </div>
          </div>
        </CardBase>
      </div>
    );
  }

  // Failed Card
  if (item.status === 'failed') {
    return (
      <div ref={cardRef}>
        <CardBase
          label='Failed'
          colors={{
            start: 'rgb(40, 0, 10)',
            end: 'rgb(20, 0, 5)',
            c1: '255, 50, 50',
            c2: '200, 0, 100',
            c3: '150, 0, 200',
            c4: '255, 100, 50',
            c5: '255, 150, 150',
            pointer: '255, 50, 50',
          }}
          dotColor='bg-rose-500'
          className='ring-1 ring-rose-500/20'
          onClick={() => onSelect?.(item)}
          isVisible={isVisible}
        />
      </div>
    );
  }

  // Default fallback
  return (
    <div
      ref={cardRef}
      role='button'
      tabIndex={0}
      className='group relative aspect-[4/5] cursor-pointer break-inside-avoid overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800'
      onClick={() => onSelect?.(item)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(item);
        }
      }}
    >
      <div className='flex h-full items-center justify-center'>
        <p className='text-sm text-gray-500'>Unknown Status</p>
      </div>
    </div>
  );
};
