import React, { memo, useCallback } from 'react';
import type { Template } from '../types/template';

interface TemplateCardProps {
  template: Template;
  onSelect: (template: Template) => void;
  className?: string;
  profileId: string;
}

export const TemplateCard: React.FC<TemplateCardProps> = memo(
  ({ template, onSelect, className = '' }) => {

    const handleCardClick = () => {
      onSelect(template);
    };

    const handleUseTemplate = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        // Simply open the modal - generation happens in the modal
        handleCardClick();
      },
      [handleCardClick]
    );

    const getButtonContent = () => {
      return (
        <>
          <svg
            className='h-6 w-6 transition-transform duration-300 group-hover/btn:rotate-12'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M13 10V3L4 14h7v7l9-11h-7z'
            />
          </svg>
          <span>Generate</span>
        </>
      );
    };

    const getButtonStyles = () => {
      return 'w-full font-bold py-2 px-6 rounded-xl text-lg transition-all duration-300 shadow-xl flex items-center justify-center gap-3 bg-teal-600 hover:bg-teal-500 text-white hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1 group/btn';
    };

    return (
      <div
        className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] ${className}`}
        data-testid='template-card'
      >
        {/* Template Image Container - Natural aspect ratio */}
        <div 
          className='relative overflow-hidden rounded-xl bg-gray-100 shadow-lg dark:bg-gray-800'
          onClick={handleCardClick}
        >
          <img
            src={template.thumbnail}
            alt={template.name}
            className='h-auto w-full object-cover transition-transform duration-500 md:group-hover:scale-110'
            loading='lazy'
          />

          {/* Mobile Overlay */}
          {/* <div className='md:hidden'>
            <div className='absolute bottom-3 right-3'>
              <button
                onClick={handleFavorite}
                className='flex h-8 w-8 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-black/50'
              >
                <svg
                  className='h-4 w-4 text-white'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z'
                  />
                </svg>
              </button>
            </div>
          </div> */}

          {/* Hover Overlay */}
          <div className='absolute inset-0 hidden bg-black/50 opacity-0 transition-opacity duration-300 md:block md:opacity-0 md:group-hover:opacity-100'>
            {/* Action Buttons - Top Right */}
            {/* <div className='absolute right-4 top-4 flex gap-2'>
              <button
                onClick={handleFavorite}
                className='flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg transition-all duration-200 hover:scale-110 hover:bg-white'
                title='Add to favorites'
              >
                <svg
                  className='h-5 w-5 text-gray-700'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z'
                  />
                </svg>
              </button>
            </div> */}

            {/* Enhanced Generate Button */}
            <div className='absolute bottom-4 left-6 right-6'>
              <button
                onClick={handleUseTemplate}
                className={getButtonStyles()}
              >
                {getButtonContent()}
              </button>
            </div>

            {/* Template Title on Hover */}
            <div className='absolute bottom-20 left-6 right-6 translate-y-4 transform transition-transform duration-300 group-hover:translate-y-0'>
              <h3 className='line-clamp-2 text-lg font-semibold text-white drop-shadow-lg'>
                {template.name}
              </h3>
              <p className='mt-1 text-sm text-white/80'>{template.category}</p>
            </div>
          </div>

          {/* Premium Badge (if applicable) */}
          {template.complexity === 'complex' && (
            <div className='absolute left-4 top-4'>
              <div className='animate-pulse rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 px-3 py-1.5 text-sm font-bold text-white shadow-lg'>
                PRO
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);
