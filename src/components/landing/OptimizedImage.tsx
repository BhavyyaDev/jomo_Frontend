/**
 * OptimizedImage - Performance-optimized image component
 * 
 * Features:
 * - Lazy loading for images below the fold
 * - WebP format with PNG/JPG fallback
 * - Responsive images with srcset
 * - Preload support for critical images
 * - Blur-up placeholder effect
 * - Error handling with fallback
 * 
 * @component
 * @example
 * ```tsx
 * <OptimizedImage
 *   src="/images/poster.jpg"
 *   alt="Festival poster"
 *   priority={false}
 *   aspectRatio="square"
 * />
 * ```
 * 
 * Dependencies:
 * - React
 * - Tailwind CSS
 * 
 * Reusability: Can be extracted and used in any React project
 */

import React, { useState, useEffect, useRef } from 'react';

export interface OptimizedImageProps {
  /**
   * Image source URL (without extension)
   * Component will automatically try WebP first, then fallback
   */
  src: string;
  
  /**
   * Alt text for accessibility
   */
  alt: string;
  
  /**
   * Whether this is a critical image that should be loaded immediately
   * Critical images are preloaded and not lazy loaded
   * @default false
   */
  priority?: boolean;
  
  /**
   * Aspect ratio for the image container
   * @default 'auto'
   */
  aspectRatio?: 'square' | 'video' | 'portrait' | 'landscape' | 'auto';
  
  /**
   * Additional CSS classes
   */
  className?: string;
  
  /**
   * Object fit style
   * @default 'cover'
   */
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  
  /**
   * Sizes attribute for responsive images
   * @default '100vw'
   */
  sizes?: string;
  
  /**
   * Callback when image loads successfully
   */
  onLoad?: () => void;
  
  /**
   * Callback when image fails to load
   */
  onError?: () => void;
  
  /**
   * Placeholder color while loading
   * @default 'bg-gray-200 dark:bg-gray-800'
   */
  placeholderColor?: string;
}

/**
 * Generate srcset for responsive images
 */
const generateSrcSet = (src: string, format: 'webp' | 'jpg' | 'png'): string => {
  const baseSrc = src.replace(/\.(jpg|jpeg|png|webp)$/i, '');
  const widths = [320, 640, 768, 1024, 1280, 1920];
  
  return widths
    .map(width => `${baseSrc}-${width}w.${format} ${width}w`)
    .join(', ');
};

/**
 * Get image format from src
 */
const getImageFormat = (src: string): 'jpg' | 'png' => {
  if (src.match(/\.png$/i)) return 'png';
  return 'jpg';
};

/**
 * Aspect ratio classes
 */
const aspectRatioClasses = {
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-[3/4]',
  landscape: 'aspect-[4/3]',
  auto: '',
};

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  priority = false,
  aspectRatio = 'auto',
  className = '',
  objectFit = 'cover',
  sizes = '100vw',
  onLoad,
  onError,
  placeholderColor = 'bg-gray-200 dark:bg-gray-800',
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(priority);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Lazy loading with Intersection Observer
  useEffect(() => {
    if (priority || shouldLoad) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '200px', // Start loading 200px before entering viewport
        threshold: 0.01,
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [priority, shouldLoad]);

  // Preload critical images
  useEffect(() => {
    if (!priority) return;

    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = src;
    
    // Try WebP first for preload
    const format = getImageFormat(src);
    const webpSrc = src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
    link.href = webpSrc;
    link.type = 'image/webp';
    
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, [priority, src]);

  const handleLoad = () => {
    setIsLoaded(true);
    if (onLoad) onLoad();
  };

  const handleError = () => {
    setHasError(true);
    if (onError) onError();
  };

  const format = getImageFormat(src);
  const webpSrc = src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  const fallbackSrc = src;

  const objectFitClass = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
    none: 'object-none',
    'scale-down': 'object-scale-down',
  }[objectFit];

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${aspectRatioClasses[aspectRatio]} ${className}`}
    >
      {/* Placeholder */}
      {!isLoaded && !hasError && (
        <div
          className={`absolute inset-0 ${placeholderColor} animate-pulse`}
          role="img"
          aria-label="Loading image"
        />
      )}

      {/* Actual Image */}
      {shouldLoad && !hasError && (
        <picture>
          {/* WebP source with srcset */}
          <source
            type="image/webp"
            srcSet={generateSrcSet(src, 'webp')}
            sizes={sizes}
          />
          
          {/* Fallback source with srcset */}
          <source
            type={`image/${format}`}
            srcSet={generateSrcSet(src, format)}
            sizes={sizes}
          />
          
          {/* Fallback img tag */}
          <img
            ref={imgRef}
            src={fallbackSrc}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            className={`
              w-full h-full ${objectFitClass}
              transition-opacity duration-500
              ${isLoaded ? 'opacity-100' : 'opacity-0'}
            `}
            onLoad={handleLoad}
            onError={handleError}
          />
        </picture>
      )}

      {/* Error fallback */}
      {hasError && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-900"
          role="img"
          aria-label="Image failed to load"
        >
          <div className="text-center text-gray-400 dark:text-gray-600">
            <svg
              className="w-12 h-12 mx-auto mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">Image unavailable</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OptimizedImage;
