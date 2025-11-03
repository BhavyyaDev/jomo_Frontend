import React, { useState } from 'react';
import type { GalleryItem } from '../hooks/useGalleryService';

interface GalleryDetailModalProps {
  item: GalleryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (id: string) => void;
  onRetry?: (id: string) => void;
  onDownload?: (imageUrl: string, filename: string) => void;
}

export const GalleryDetailModal: React.FC<GalleryDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  onDelete,
  onRetry,
  onDownload,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  if (!isOpen || !item) return null;

  console.log(item);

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

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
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

  const getModalImageStyles = () => {
    if (!imageDimensions) return {};

    const maxWidth = window.innerWidth * 0.9;
    const maxHeight = window.innerHeight * 0.9;

    let { width, height } = imageDimensions;

    // Scale down if too large
    if (width > maxWidth || height > maxHeight) {
      const widthScale = maxWidth / width;
      const heightScale = maxHeight / height;
      const scale = Math.min(widthScale, heightScale);

      width = width * scale;
      height = height * scale;
    }

    return {
      width: `${width}px`,
      height: `${height}px`,
      maxWidth: `${maxWidth}px`,
      maxHeight: `${maxHeight}px`,
    };
  };

  // For completed items, focus on image display with actual dimensions
  if (item.status === 'completed' && item.result?.imageUrl) {
    return (
      <div
        className='fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm'
        onClick={handleBackdropClick}
      >
        {/* Close Button (Moved and Repositioned) */}
        <button
          title='close'
          onClick={onClose}
          className='absolute right-6 top-6 z-20 rounded-full p-3 text-white/80 transition-colors hover:bg-white/10 hover:text-white'
        >
          <svg
            className='h-7 w-7'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M6 18L18 6M6 6l12 12'
            />
          </svg>
        </button>

        {/* Main Content Wrapper */}
        <div className='relative flex max-h-full w-full max-w-full flex-col items-center'>
          {/* Image Container with Natural Dimensions (NOW RESPONSIVE) */}
          <div
            className='relative max-h-[60vh] w-full max-w-5xl overflow-hidden rounded-xl bg-transparent shadow-2xl'
            style={getModalImageStyles()}
          >
            {!imageLoaded && (
              <div className='absolute inset-0 flex items-center justify-center bg-gray-100'>
                <div className='h-16 w-16 animate-spin rounded-full border-b-4 border-teal-500'></div>
              </div>
            )}

            <img
              src={item.result.imageUrl}
              alt='Generated Poster'
              className={`object-fit h-full w-full transition-opacity duration-500 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={handleImageLoad}
            />

            {/* Image Info Overlay (Top) - Unchanged */}
            {imageDimensions && (
              <div className='absolute left-3 top-3 rounded-full bg-black/60 px-2 py-1 text-[0.3rem] text-white backdrop-blur-md md:px-4 md:py-2 md:text-[0.6rem] md:text-xs'>
                {imageDimensions.width} × {imageDimensions.height}
              </div>
            )}
          </div>

          {/* Action Bar (MOVED HERE - below the image) */}
          <div className='mt-4'>
            <div className='flex gap-2'>
              <button
                onClick={handleDownload}
                className='flex items-center gap-2 rounded-full bg-teal-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-600'
              >
                <svg
                  className='h-4 w-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                  />
                </svg>
                Download
              </button>

              {onDelete && (
                <button
                  onClick={() => onDelete(item._id)}
                  className='flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500 px-4 py-2 text-sm font-medium text-red-100 transition-colors hover:bg-red-500/30'
                >
                  <svg
                    className='h-4 w-4'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                    />
                  </svg>
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // For non-completed items, show new focused layout
  // return (
  //   <div
  //     className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md'
  //     onClick={handleBackdropClick}
  //   >
  //     {/* Dark modal container, centered - **THIS LINE IS UPDATED** */}
  //     <div className='flex max-h-[90vh] w-full max-w-md flex-col overflow-y-auto rounded-xl bg-slate-900 sm:max-w-lg'>
  //       {/* Header: Title and Close Button */}
  //       <div className='flex items-center justify-between border-b border-slate-700/50 p-4'>
  //         <h2 className='text-lg font-semibold text-white'>Poster Details</h2>
  //         <button
  //           onClick={onClose}
  //           className='rounded-full p-2 text-gray-400 transition-colors hover:bg-slate-700 hover:text-white'
  //         >
  //           <svg
  //             className='h-6 w-6'
  //             fill='none'
  //             stroke='currentColor'
  //             viewBox='0 0 24 24'
  //           >
  //             <path
  //               strokeLinecap='round'
  //               strokeLinejoin='round'
  //               strokeWidth={2}
  //               d='M6 18L18 6M6 6l12 12'
  //             />
  //           </svg>
  //         </button>
  //       </div>

  //       {/* --- MODIFIED CONTENT --- */}
  //       <div className='flex flex-col items-center p-6'>
  //         {/* Large Template Image */}
  //         <div className='mb-4 aspect-[4/5] w-full overflow-hidden rounded-lg bg-slate-800'>
  //           <img
  //             src={item.templateId.images.thumbnail}
  //             alt={item.templateId.name}
  //             className='h-full w-full object-cover'
  //           />
  //         </div>

  //         {/* Status Text (e.g., Generation Failed) */}
  //         <h3
  //           className={`mb-1 text-2xl font-bold ${
  //             item.status === 'failed'
  //               ? 'text-red-400'
  //               : item.status === 'processing'
  //                 ? 'text-blue-400'
  //                 : 'text-yellow-400'
  //           }`}
  //         >
  //           {item.status === 'failed'
  //             ? 'Generation Failed'
  //             : item.status === 'processing'
  //               ? 'Processing...'
  //               : 'Waiting in Queue'}
  //         </h3>

  //         {/* Created Date (Smaller) */}
  //         <p className='mb-6 text-sm text-gray-400'>
  //           Created: {new Date(item.createdAt).toLocaleString()}
  //         </p>

  //         {/* Actions: Retry and Delete */}
  //         <div className='flex w-full gap-3'>
  //           {item.status === 'failed' && onRetry && (
  //             <button
  //               onClick={() => onRetry(item._id)}
  //               className='flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600'
  //             >
  //               <svg
  //                 className='h-4 w-4'
  //                 fill='none'
  //                 stroke='currentColor'
  //                 viewBox='0 0 24 24'
  //               >
  //                 <path
  //                   strokeLinecap='round'
  //                   strokeLinejoin='round'
  //                   strokeWidth={2}
  //                   d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
  //                 />
  //               </svg>
  //               Retry
  //             </button>
  //           )}

  //           {onDelete && (
  //             <button
  //               onClick={() => onDelete(item._id)}
  //               className={`flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-700/50 px-4 py-2 text-red-400 transition-colors hover:bg-red-900/40`}
  //             >
  //               <svg
  //                 className='h-4 w-4'
  //                 fill='none'
  //                 stroke='currentColor'
  //                 viewBox='0 0 24 24'
  //               >
  //                 <path
  //                   strokeLinecap='round'
  //                   strokeLinejoin='round'
  //                   strokeWidth={2}
  //                   d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
  //                 />
  //               </svg>
  //               Delete
  //             </button>
  //           )}
  //         </div>
  //       </div>
  //     </div>
  //   </div>
  // );

  // For non-completed items, show new RESPONSIVE focused layout replicating the image
  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md'
      onClick={handleBackdropClick}
    >
      {/* Modal Container with Linear Gradient Background */}
      <div
        className='flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-xl md:max-w-4xl'
        style={{
          background: 'linear-gradient(to bottom right, #042F2E, #000000)',
        }}
      >
        {/* Header: Title and Close Button */}
        <div className='flex flex-shrink-0 items-center justify-between border-b border-gray-700 px-6 py-4'>
          <h2 className='text-xl font-semibold text-white'>Poster Details</h2>
          <button
            title='close'
            onClick={onClose}
            className='rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-700 hover:text-white'
          >
            <svg
              className='h-6 w-6'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M6 18L18 6M6 6l12 12'
              />
            </svg>
          </button>
        </div>

        {/* Main Content Area: Responsive Layout */}
        <div className='flex flex-grow flex-col overflow-y-auto p-6 md:flex-row md:gap-8'>
          {/* Left Column (Image) - Occupies full width on mobile, 50% on desktop */}
          <div className='mb-6 w-full flex-shrink-0 md:mb-0 md:w-1/2'>
            {/* This container maintains a 4:5 aspect ratio for layout consistency */}
            <div className='aspect-[4/5] w-full overflow-hidden rounded-lg border border-gray-700 bg-gray-800'>
              <img
                src={item.templateId.images.thumbnail}
                alt={item.templateId.name}
                // --- FIX: 'object-contain' ensures the image's aspect ratio is preserved ---
                className='h-full w-full object-contain'
              />
            </div>
          </div>

          {/* Right Column (Info & Actions) - Occupies full width on mobile, 50% on desktop */}
          <div className='flex w-full flex-col items-center text-center md:w-1/2 md:items-start md:text-left'>
            {/* Status Text (e.g., Generation Failed) */}
            <h3
              className={`mb-1 text-2xl font-bold ${
                item.status === 'failed'
                  ? 'text-red-400'
                  : item.status === 'processing'
                    ? 'text-blue-400'
                    : 'text-yellow-400'
              }`}
            >
              {item.status === 'failed'
                ? 'Generation Failed'
                : item.status === 'processing'
                  ? 'Processing...'
                  : 'Waiting in Queue'}
            </h3>

            {/* Created Date (Smaller) */}
            <p className='mb-8 text-sm text-gray-400'>
              Created: {new Date(item.createdAt).toLocaleString()}
            </p>

            {/* Useful Info */}
            <div className='mb-8 grid w-full grid-cols-1 gap-y-4'>
              <div>
                <span className='mb-1 block text-sm font-medium text-gray-400'>
                  Template
                </span>
                <p className='text-base text-white'>{item.templateId.name}</p>
              </div>
              <div>
                <span className='mb-1 block text-sm font-medium text-gray-400'>
                  Profile
                </span>
                <p className='text-base text-white'>{item.profileId.name}</p>
              </div>
              <div>
                <span className='mb-1 block text-sm font-medium text-gray-400'>
                  Aspect Ratio
                </span>
                <p className='text-base text-white'>
                  {item.templateId.aspectRatio.ratio}
                </p>
              </div>
            </div>

            {/* Actions: Retry and Delete */}
            <div className='mb-6 mt-auto flex w-full flex-col gap-3 border-t border-gray-700/50 pt-6 sm:flex-row md:mb-0'>
              {item.status === 'failed' && onRetry && (
                <button
                  onClick={() => onRetry(item._id)}
                  className='flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-base font-medium text-white transition-colors hover:bg-blue-700'
                >
                  <svg
                    className='h-4 w-4'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
                    />
                  </svg>
                  Retry
                </button>
              )}

              {onDelete && (
                <button
                  onClick={() => onDelete(item._id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-700/50 px-5 py-2.5 text-base font-medium text-red-400 transition-colors hover:bg-red-900/30`}
                >
                  <svg
                    className='h-4 w-4'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                    />
                  </svg>
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
