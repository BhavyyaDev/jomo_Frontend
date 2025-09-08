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

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setImageLoaded(true);
    const img = e.target as HTMLImageElement;
    setImageDimensions({
      width: img.naturalWidth,
      height: img.naturalHeight
    });
  };

  const getAspectRatio = () => {
    if (imageDimensions) {
      return imageDimensions.height / imageDimensions.width;
    }
    // Fallback to template aspect ratio or square
    if (item.templateId.aspectRatio) {
      return item.templateId.aspectRatio.height / item.templateId.aspectRatio.width;
    }
    return 1; // Default to square
  };

  // Completed Card with Image
  if (item.status === 'completed' && item.result?.imageUrl) {
    const aspectRatio = getAspectRatio();
    
    return (
      <div 
        className="group relative cursor-pointer transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl break-inside-avoid mb-6"
        onClick={() => onSelect?.(item)}
        style={{ aspectRatio: imageDimensions ? `${imageDimensions.width}/${imageDimensions.height}` : '1/1' }}
      >
        {/* Image */}
        <div className="relative w-full h-full rounded-2xl overflow-hidden bg-gray-100">
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
            </div>
          )}
          <img
            src={item.result.imageUrl}
            alt={item.templateId.name}
            className={`w-full h-full object-cover transition-all duration-500 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={handleImageLoad}
          />
          
          {/* Enhanced Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
          
          {/* Shimmer Effect on Hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
          
          {/* Enhanced Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold mb-1">{formatId(item._id)}</p>
                <p className="text-sm opacity-90">{formatDate(item.createdAt)}</p>
                <p className="text-xs opacity-75 mt-1">{item.templateId.name}</p>
              </div>
              
              {/* Status Badge */}
              <div className="bg-green-500/90 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs font-medium border border-green-400/30">
                ✓ Completed
              </div>
            </div>
          </div>

          {/* Corner Accent */}
          <div className="absolute top-4 right-4 w-3 h-3 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-lg shadow-green-400/50" />
        </div>
      </div>
    );
  }

  // Processing Card with Enhanced Pixel Effect
  if (item.status === 'processing') {
    return (
      <PixelCard 
        variant="processing"
        className="relative aspect-[4/5] rounded-2xl cursor-pointer group break-inside-avoid mb-6"
      >
        {/* Enhanced Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/30 to-cyan-500/30 rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.4),transparent_60%)] animate-ping" />
        </div>
        
        {/* Glass Effect */}
        <div className="absolute inset-0 backdrop-blur-md bg-white/10 border border-white/30 rounded-2xl shadow-2xl" />
        
        {/* Content */}
        <div className="relative h-full flex flex-col items-center justify-center text-center p-8">
          {/* Large Processing Text */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2 tracking-wide">PROCESSING</h2>
            <div className="w-16 h-16 rounded-full border-3 border-blue-400 border-t-transparent animate-spin mx-auto" />
          </div>
          
          <div className="space-y-3">
            <p className="text-white/90 text-lg font-semibold">{formatId(item._id)}</p>
            <p className="text-white/70 text-sm">{formatDate(item.createdAt)}</p>
            <p className="text-blue-200 text-xs font-medium uppercase tracking-wider">
              Generating your poster...
            </p>
          </div>
          
          {/* Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 animate-pulse rounded-b-2xl" />
        </div>
      </PixelCard>
    );
  }

  // Failed Card with Enhanced Pixel Effect
  if (item.status === 'failed') {
    return (
      <PixelCard 
        variant="failed"
        className="relative aspect-[4/5] rounded-2xl cursor-pointer group break-inside-avoid mb-6"
        onClick={() => onSelect?.(item)}
      >
        {/* Enhanced Red Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-600/40 to-red-700/40 rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-300/20 to-transparent" />
        </div>
        
        {/* Glass Effect */}
        <div className="absolute inset-0 backdrop-blur-md bg-white/5 border border-red-300/30 rounded-2xl shadow-2xl" />
        
        {/* Content */}
        <div className="relative h-full flex flex-col items-center justify-center text-center p-8">
          {/* Large Failed Text */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-red-200 mb-4 tracking-wide">FAILED</h2>
            <div className="p-4 rounded-full bg-red-500/30 border-2 border-red-400/50 shadow-lg">
              <svg className="w-8 h-8 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          
          <div className="space-y-3 mb-6">
            <p className="text-white/90 text-lg font-semibold">{formatId(item._id)}</p>
            <p className="text-white/70 text-sm">{formatDate(item.createdAt)}</p>
            <p className="text-red-200 text-xs font-medium uppercase tracking-wider">
              Generation Failed
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {onRetry && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRetry(item._id);
                }}
                className="px-4 py-2 bg-blue-500/30 hover:bg-blue-500/40 border border-blue-400/40 rounded-lg text-blue-200 text-sm font-medium transition-all"
              >
                Retry
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item._id);
                }}
                className="px-4 py-2 bg-red-500/30 hover:bg-red-500/40 border border-red-400/40 rounded-lg text-red-200 text-sm font-medium transition-all"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </PixelCard>
    );
  }

  // Pending Card with Enhanced Pixel Effect
  return (
    <PixelCard 
      variant="pending"
      className="relative aspect-[4/5] rounded-2xl cursor-pointer break-inside-avoid mb-6"
    >
      {/* Enhanced Yellow Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/30 to-amber-500/30 rounded-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300/20 to-transparent animate-pulse" />
      </div>
      
      {/* Glass Effect */}
      <div className="absolute inset-0 backdrop-blur-md bg-white/10 border border-yellow-300/30 rounded-2xl shadow-2xl" />
      
      {/* Content */}
      <div className="relative h-full flex flex-col items-center justify-center text-center p-8">
        {/* Large Queue Text */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-yellow-200 mb-4 tracking-wide">IN QUEUE</h2>
          <div className="p-4 rounded-full bg-yellow-500/30 border-2 border-yellow-400/50 shadow-lg">
            <svg className="w-8 h-8 text-yellow-300 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        
        <div className="space-y-3">
          <p className="text-white/90 text-lg font-semibold">{formatId(item._id)}</p>
          <p className="text-white/70 text-sm">{formatDate(item.createdAt)}</p>
          <p className="text-yellow-200 text-xs font-medium uppercase tracking-wider">
            Waiting for processing...
          </p>
        </div>
      </div>
    </PixelCard>
  );
};