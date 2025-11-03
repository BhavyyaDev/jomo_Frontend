import React, { useState } from 'react';
import type { GalleryItem } from '../hooks/useGalleryService';

// Pixel Card Component for shimmer effects
const PixelCard = ({ 
  children, 
  variant = "default",
  className = "",
  ...props 
}: {
  children: React.ReactNode;
  variant?: "processing" | "failed" | "pending" | "default";
  className?: string;
  [key: string]: any;
}) => {
  const [pixels, setPixels] = useState<Array<{x: number, y: number, color: string, opacity: number}>>([]);
  
  const getColors = () => {
    switch (variant) {
      case "processing":
        return ["#3b82f6", "#60a5fa", "#93c5fd"];
      case "failed":
        return ["#ef4444", "#f87171", "#fca5a5"];
      case "pending":
        return ["#eab308", "#facc15", "#fde047"];
      default:
        return ["#6b7280", "#9ca3af", "#d1d5db"];
    }
  };

  const initPixels = () => {
    const colors = getColors();
    const newPixels = [];
    for (let i = 0; i < 50; i++) {
      newPixels.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: Math.random() * 0.6 + 0.2
      });
    }
    setPixels(newPixels);
  };

  React.useEffect(() => {
    initPixels();
    const interval = setInterval(() => {
      setPixels(prev => prev.map(pixel => ({
        ...pixel,
        opacity: Math.random() * 0.8 + 0.2
      })));
    }, 2000);
    return () => clearInterval(interval);
  }, [variant]);

  return (
    <div 
      className={`relative overflow-hidden ${className}`} 
      {...props}
    >
      {/* Pixel Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {pixels.map((pixel, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-sm transition-opacity duration-2000"
            style={{
              left: `${pixel.x}%`,
              top: `${pixel.y}%`,
              backgroundColor: pixel.color,
              opacity: pixel.opacity,
            }}
          />
        ))}
      </div>
      {children}
    </div>
  );
};

interface GalleryCardProps {
  item: GalleryItem;
  onSelect?: (item: GalleryItem) => void;
  onDelete?: (id: string) => void;
  onRetry?: (id: string) => void;
}

export const GalleryCard: React.FC<GalleryCardProps> = ({
  item,
  onSelect,
  onDelete,
  onRetry
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{width: number, height: number} | null>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatId = (id: string) => {
    return `#${id.slice(-6).toUpperCase()}`;
  };

  const handleDownload = () => {
    if (!item?.result?.imageUrl) return; // Safety check

    const imageUrl = item.result.imageUrl;
    // Ensure the filename extension is .png
    const filename = `poster-${item._id.slice(-6)}.png`;

    // 1. Create a URL object
    const url = new URL(imageUrl);

    // 2. Add the ImageKit parameters
    url.searchParams.append('ik-attachment', 'true');
    url.searchParams.append('ik-filename', filename);

    // 3. --- THIS IS THE FIX ---
    // The correct parameter is 'tr' (for transform)
    // and the value is 'f-png' (for format-png).
    url.searchParams.append('tr', 'f-png');

    // 4. Create a temporary link
    const link = document.createElement('a');
    link.href = url.href;

    // 5. Add the 'download' attribute as a fallback
    // This tells the browser what to name the file, reinforcing 'ik-filename'.
    link.download = filename;

    // 6. Trigger the download and clean up
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setImageLoaded(true);
    const img = e.target as HTMLImageElement;
    setImageDimensions({
      width: img.naturalWidth,
      height: img.naturalHeight
    });
  };

  // Completed Card with Image
  if (item.status === 'completed' && item.result?.imageUrl) {
    return (
      <div
        className='group relative cursor-pointer break-inside-avoid transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl'
        onClick={() => onSelect?.(item)}
        style={{
          aspectRatio: imageDimensions
            ? `${imageDimensions.width}/${imageDimensions.height}`
            : '1/1',
        }}
      >
        {/* Image */}
        <div className='relative h-full w-full overflow-hidden rounded-xl bg-gray-100'>
          {!imageLoaded && (
            <div className='absolute inset-0 flex items-center justify-center'>
              <div className='h-8 w-8 animate-spin rounded-full border-b-2 border-teal-500'></div>
            </div>
          )}
          <img
            src={item.result.imageUrl}
            alt={item.templateId.name}
            className={`h-full w-full object-cover transition-all duration-500 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={handleImageLoad}
          />

          {/* --- MODIFIED DOWNLOAD BUTTON --- */}
          <button
            onClick={e => {
              e.stopPropagation();
              handleDownload();
            }}
            title='Download Image'
            // --- THIS LINE IS CHANGED ---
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
          {/* --- END BUTTON --- */}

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

  if (item.status === 'processing') {
    return (
      <PixelCard
        variant='processing'
        className='group relative aspect-[4/5] cursor-pointer break-inside-avoid rounded-2xl'
      >
        {/* ... (backgrounds unchanged) ... */}
        <div className='absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-600/30 to-cyan-500/30'>
          <div className='absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/20 to-transparent' />
          <div className='absolute inset-0 animate-ping bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.4),transparent_60%)]' />
        </div>
        <div className='absolute inset-0 rounded-2xl border border-white/30 bg-white/10 shadow-2xl backdrop-blur-md' />

        {/* Content - **UPDATED** */}
        <div className='relative flex h-full flex-col items-center justify-center p-4 text-center sm:p-8'>
          {/* Large Processing Text - **UPDATED** */}
          <div className='mb-4 sm:mb-6'>
            <h2 className='mb-2 text-xl font-bold tracking-wide text-white sm:text-2xl'>
              PROCESSING
            </h2>
            <div className='border-3 mx-auto h-12 w-12 animate-spin rounded-full border-blue-400 border-t-transparent sm:h-16 sm:w-16' />
          </div>

          {/* Info - **UPDATED** */}
          <div className='space-y-2 sm:space-y-3'>
            <p className='text-base font-semibold text-white/90 sm:text-lg'>
              {formatId(item._id)}
            </p>
            <p className='text-xs text-white/70 sm:text-sm'>
              {formatDate(item.createdAt)}
            </p>
            <p className='text-xs font-medium uppercase tracking-wider text-blue-200'>
              Generating your poster...
            </p>
          </div>

          {/* Progress Bar (Unchanged) */}
          <div className='absolute bottom-0 left-0 right-0 h-1 animate-pulse rounded-b-2xl bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400' />
        </div>
      </PixelCard>
    );
  }

  // Failed Card (Responsive)
  if (item.status === 'failed') {
    return (
      <PixelCard
        variant='failed'
        className='group relative aspect-[4/5] cursor-pointer break-inside-avoid rounded-2xl'
        onClick={() => onSelect?.(item)}
      >
        {/* ... (backgrounds unchanged) ... */}
        <div className='absolute inset-0 rounded-2xl bg-gradient-to-br from-red-600/40 to-red-700/40'>
          <div className='absolute inset-0 bg-gradient-to-r from-transparent via-red-300/20 to-transparent' />
        </div>
        <div className='absolute inset-0 rounded-2xl border border-red-300/30 bg-white/5 shadow-2xl backdrop-blur-md' />

        {/* Content - **UPDATED** */}
        <div className='relative flex h-full flex-col items-center justify-center p-4 text-center sm:p-8'>
          {/* Large Failed Text - **UPDATED** */}
          <div className='mb-4 sm:mb-6'>
            <h2 className='mb-4 text-xl font-bold tracking-wide text-red-200 sm:text-2xl'>
              FAILED
            </h2>
            <div className='rounded-full border-2 border-red-400/50 bg-red-500/30 p-3 shadow-lg sm:p-4'>
              <svg
                className='h-6 w-6 text-red-300 sm:h-8 sm:w-8'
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
            </div>
          </div>

          {/* Info - **UPDATED** */}
          <div className='mb-4 space-y-2 sm:mb-6 sm:space-y-3'>
            {/* <p className='text-base font-semibold text-white/90 sm:text-lg'>
              {formatId(item._id)}
            </p> */}
            <p className='text-xs text-white/70 sm:text-sm'>
              {formatDate(item.createdAt)}
            </p>
            <p className='text-xs font-medium uppercase tracking-wider text-red-200'>
              Generation Failed
            </p>
          </div>

          {/* Action Buttons (Unchanged, layout is hover-based for desktop) */}
          {/* <div className='hidden md:flex gap-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100'>
            {onRetry && (
              <button
                onClick={e => {
                  e.stopPropagation();
                  onRetry(item._id);
                }}
                className='rounded-lg border border-blue-400/40 bg-blue-500/30 px-4 py-2 text-sm font-medium text-blue-200 transition-all hover:bg-blue-500/40'
              >
                Retry
              </button>
            )}
            {onDelete && (
              <button
                onClick={e => {
                  e.stopPropagation();
                  onDelete(item._id);
                }}
                className='rounded-lg border border-red-400/40 bg-red-500/30 px-4 py-2 text-sm font-medium text-red-200 transition-all hover:bg-red-500/40'
              >
                Delete
              </button>
            )}
          </div> */}
        </div>
      </PixelCard>
    );
  }

  // Pending Card (Responsive) - This is the default return
  return (
    <PixelCard
      variant='pending'
      className='relative aspect-[4/5] cursor-pointer break-inside-avoid rounded-2xl'
    >
      {/* ... (backgrounds unchanged) ... */}
      <div className='absolute inset-0 rounded-2xl bg-gradient-to-br from-yellow-500/30 to-amber-500/30'>
        <div className='absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-yellow-300/20 to-transparent' />
      </div>
      <div className='absolute inset-0 rounded-2xl border border-yellow-300/30 bg-white/10 shadow-2xl backdrop-blur-md' />

      {/* Content - **UPDATED** */}
      <div className='relative flex h-full flex-col items-center justify-center p-4 text-center sm:p-8'>
        {/* Large Queue Text - **UPDATED** */}
        <div className='mb-4 sm:mb-6'>
          <h2 className='mb-4 text-xl font-bold tracking-wide text-yellow-200 sm:text-2xl'>
            IN QUEUE
          </h2>
          <div className='rounded-full border-2 border-yellow-400/50 bg-yellow-500/30 p-3 shadow-lg sm:p-4'>
            <svg
              className='h-6 w-6 animate-pulse text-yellow-300 sm:h-8 sm:w-8'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
          </div>
        </div>

        {/* Info - **UPDATED** */}
        <div className='space-y-2 sm:space-y-3'>
          {/* <p className='text-base font-semibold text-white/90 sm:text-lg'>
            {formatId(item._id)}
          </p> */}
          <p className='text-xs text-white/70 sm:text-sm'>
            {formatDate(item.createdAt)}
          </p>
          <p className='text-xs font-medium uppercase tracking-wider text-yellow-200'>
            Waiting for processing...
          </p>
        </div>
      </div>
    </PixelCard>
  );
};