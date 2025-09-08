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
  onDownload
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{width: number, height: number} | null>(null);

  if (!isOpen || !item) return null;

  const handleDownload = () => {
    if (item.result?.imageUrl && onDownload) {
      const filename = `poster-${item._id.slice(-6)}.png`;
      onDownload(item.result.imageUrl, filename);
    }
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
      height: img.naturalHeight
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
      maxHeight: `${maxHeight}px`
    };
  };

  // For completed items, focus on image display with actual dimensions
  if (item.status === 'completed' && item.result?.imageUrl) {
    return (
      <div 
        className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={handleBackdropClick}
      >
        <div className="relative flex flex-col items-center">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute -top-16 right-0 text-white/80 hover:text-white p-3 rounded-full hover:bg-white/10 transition-colors z-10"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Image Container with Natural Dimensions */}
          <div 
            className="relative bg-white rounded-xl shadow-2xl overflow-hidden"
            style={getModalImageStyles()}
          >
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-teal-500"></div>
              </div>
            )}
            
            <img
              src={item.result.imageUrl}
              alt="Generated Poster"
              className={`w-full h-full object-contain transition-opacity duration-500 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={handleImageLoad}
            />

            {/* Floating Action Bar */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <div className="flex items-center gap-3 bg-black/80 backdrop-blur-md rounded-full px-6 py-3 border border-white/20">
                <div className="text-white">
                  <p className="font-semibold text-sm">#{item._id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs opacity-75">
                    {new Date(item.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                
                <div className="h-8 w-px bg-white/30 mx-2" />
                
                <div className="flex gap-2">
                    <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-full transition-colors text-sm font-medium"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download
                  </button>
                  
                  {onDelete && (
                    <button
                      onClick={() => onDelete(item._id)}
                      className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-4 py-2 rounded-full transition-colors text-sm font-medium"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Image Info Overlay (Top) */}
            {imageDimensions && (
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md rounded-full px-4 py-2 text-white text-xs">
                {imageDimensions.width} × {imageDimensions.height}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // For non-completed items, show detailed information
  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-gray-900 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between rounded-t-xl">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Poster Details
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              #{item._id.slice(-6).toUpperCase()}
            </p>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status Card */}
          <div className={`p-4 rounded-lg border ${
            item.status === 'failed' 
              ? 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
              : item.status === 'processing'
              ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
              : 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800'
          }`}>
            <div className="flex items-center gap-3">
              {item.status === 'failed' && (
                <div className="p-2 rounded-full bg-red-100 dark:bg-red-800">
                  <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              )}
              {item.status === 'processing' && (
                <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-800">
                  <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {item.status === 'pending' && (
                <div className="p-2 rounded-full bg-yellow-100 dark:bg-yellow-800">
                  <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              )}
              <div>
                <h3 className={`font-semibold capitalize ${
                  item.status === 'failed' 
                    ? 'text-red-900 dark:text-red-100'
                    : item.status === 'processing'
                    ? 'text-blue-900 dark:text-blue-100'
                    : 'text-yellow-900 dark:text-yellow-100'
                }`}>
                  {item.status === 'failed' ? 'Generation Failed' : 
                   item.status === 'processing' ? 'Processing' : 'Waiting in Queue'}
                </h3>
                <p className={`text-sm ${
                  item.status === 'failed' 
                    ? 'text-red-700 dark:text-red-300'
                    : item.status === 'processing'
                    ? 'text-blue-700 dark:text-blue-300'
                    : 'text-yellow-700 dark:text-yellow-300'
                }`}>
                  Created: {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Error Details for Failed Items */}
          {item.status === 'failed' && item.error && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Error Details</h4>
              <p className="text-sm text-red-600 dark:text-red-400">{item.error.message}</p>
              {item.error.code && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Error Code: {item.error.code}</p>
              )}
            </div>
          )}

          {/* Template Info */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Template</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">{item.templateId.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              Profile: {item.profileId.name}
            </p>
          </div>

          {/* Generated Prompt */}
          {item.prompt?.generated && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Generated Prompt</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                "{item.prompt.generated}"
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            {item.status === 'failed' && onRetry && (
              <button
                onClick={() => onRetry(item._id)}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Retry Generation
              </button>
            )}

            {/* Copy Prompt Button */}
            {item.prompt?.generated && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(item.prompt?.generated || '');
                }}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border border-gray-300 dark:border-gray-600 rounded-lg transition-colors flex items-center justify-center gap-2"
                title="Copy Prompt"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </button>
            )}

            {onDelete && (
              <button
                onClick={() => onDelete(item._id)}
                className="px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};