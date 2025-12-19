import React, { useState, useMemo } from 'react';
import type { GalleryItem } from '../hooks/useGalleryService';
import { Mascot } from './ui/Mascot';
import { QueuedAnimation } from './ui/QueuedAnimation';
import { ProcessingAnimation } from './ui/ProcessingAnimation';

// Optimized Pixel Card Component for shimmer effects
const PixelCard = React.memo(({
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

  // Memoize initial pixels to avoid recalculation
  const initialPixels = useMemo(() => {
    const colors = getColors();
    const newPixels = [];
    for (let i = 0; i < 30; i++) { // Reduced from 50 to 30 for better performance
      newPixels.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: Math.random() * 0.6 + 0.2
      });
    }
    return newPixels;
  }, [variant]);

  const [pixels, setPixels] = useState(initialPixels);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setPixels(prev => prev.map(pixel => ({
        ...pixel,
        opacity: Math.random() * 0.8 + 0.2
      })));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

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
});

interface GalleryCardProps {
  item: GalleryItem;
  onSelect?: (item: GalleryItem) => void;
  onDelete?: (id: string) => void;
  onRetry?: (id: string) => void;
}

export const GalleryCard: React.FC<GalleryCardProps> = ({
  item,
  onSelect,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{ width: number, height: number } | null>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
            className={`h-full w-full object-cover transition-all duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'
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
      <div
        className='group relative aspect-[4/5] cursor-pointer break-inside-avoid rounded-2xl overflow-hidden'
        onClick={() => onSelect?.(item)}
      >
        {/* Processing Animation Background */}
        <div className='absolute inset-0'>
          <ProcessingAnimation />
        </div>

        {/* Overlay with Info */}
        <div className='absolute inset-0 flex flex-col items-center justify-end p-4 bg-gradient-to-t from-black/60 via-transparent to-transparent'>
          <p className='text-xs text-white/90 font-medium'>
            {formatDate(item.createdAt)}
          </p>
          <p className='text-sm font-bold text-white mt-1'>
            Generating...
          </p>
        </div>
      </div>
    );
  }

  // Failed Card (Responsive)
  if (item.status === 'failed') {
    return (
      <PixelCard
        variant='failed'
        className='group relative aspect-[4/5] break-inside-avoid rounded-2xl'
      >
        <div className='absolute inset-0 rounded-2xl bg-gradient-to-br from-red-600/40 to-red-700/40'>
          <div className='absolute inset-0 bg-gradient-to-r from-transparent via-red-300/20 to-transparent' />
        </div>
        <div className='absolute inset-0 rounded-2xl border border-red-300/30 bg-white/5 shadow-2xl backdrop-blur-md' />

        {/* Content */}
        <div className='relative flex h-full flex-col items-center justify-center p-3 text-center xs:p-4 sm:p-6 md:p-8'>
          {/* Mascot with Failed State */}
          <div className='mb-3 xs:mb-4 sm:mb-5 md:mb-6'>
            <h2 className='mb-3 text-base font-bold tracking-wide text-red-200 xs:mb-4 xs:text-lg sm:text-xl md:text-2xl'>
              FAILED
            </h2>
            <div className='flex justify-center opacity-60'>
              <Mascot size='sm' className='!w-20 !h-20 xs:!w-24 xs:!h-24 sm:!w-28 sm:!h-28 md:!w-32 md:!h-32 lg:!w-40 lg:!h-40 grayscale' animate={false} />
            </div>
          </div>

          {/* Info */}
          <div className='mb-3 space-y-1.5 xs:mb-4 xs:space-y-2 sm:mb-5 sm:space-y-2.5 md:mb-6 md:space-y-3'>
            <p className='text-[10px] text-white/70 xs:text-xs sm:text-sm'>
              {formatDate(item.createdAt)}
            </p>
            <p className='text-[10px] font-medium uppercase tracking-wider text-red-200 xs:text-xs sm:text-sm'>
              Generation Failed
            </p>
          </div>
        </div>
      </PixelCard>
    );
  }

  // Pending Card - Check if it's actually pending (base images ready) or queued
  // In the spec: pending = base images ready, should show "Click to proceed"
  // But in current backend, pending might mean queued
  // We'll treat "pending" status as either queued or base-images-ready based on context
  
  // For now, treat pending as "Click to proceed" (base images ready)
  if (item.status === 'pending') {
    return (
      <div
        className='group relative aspect-[4/5] cursor-pointer break-inside-avoid rounded-2xl overflow-hidden transition-all hover:scale-[1.02]'
        onClick={() => onSelect?.(item)}
      >
        {/* Yellow/Green gradient for pending */}
        <div className='absolute inset-0 bg-gradient-to-br from-yellow-400 to-amber-500'>
          <div className='absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/20 to-transparent' />
        </div>

        {/* Content */}
        <div className='absolute inset-0 flex flex-col items-center justify-center p-4 text-center'>
          <div className='mb-4'>
            <div className='text-5xl mb-3'>✨</div>
            <h3 className='text-lg font-bold text-white'>
              Ready to Enhance
            </h3>
          </div>
          <p className='text-sm text-white/90 font-medium mb-2'>
            Click to proceed
          </p>
          <p className='text-xs text-white/70'>
            {formatDate(item.createdAt)}
          </p>
        </div>
      </div>
    );
  }

  // Default/Queued Card - Use QueuedAnimation
  return (
    <div
      className='group relative aspect-[4/5] cursor-pointer break-inside-avoid rounded-2xl overflow-hidden'
      onClick={() => onSelect?.(item)}
    >
      {/* Queued Animation Background */}
      <div className='absolute inset-0'>
        <QueuedAnimation />
      </div>

      {/* Overlay with Info */}
      <div className='absolute inset-0 flex flex-col items-center justify-end p-4 bg-gradient-to-t from-black/60 via-transparent to-transparent'>
        <p className='text-xs text-white/90 font-medium'>
          {formatDate(item.createdAt)}
        </p>
        <p className='text-sm font-bold text-white mt-1'>
          Waiting in queue...
        </p>
      </div>
    </div>
  );
};