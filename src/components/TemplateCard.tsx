import React, { memo, useState, useCallback } from 'react';
import { useGenerationService } from '../hooks/useGenerationService';
import type { Template } from '../types/template';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface TemplateCardProps {
  template: Template;
  onSelect: (template: Template) => void;
  onUseTemplate?: (template: Template) => void;
  className?: string;
  isMobile: boolean;
  profileId: string; // Add profileId prop
}

type ButtonState = 'idle' | 'generating' | 'queued';

export const TemplateCard: React.FC<TemplateCardProps> = memo(
  ({ template, onSelect, onUseTemplate, className = '', isMobile }) => {
    const [buttonState, setButtonState] = useState<ButtonState>('idle');
    const { generatePoster } = useGenerationService();
    const navigate = useNavigate();

    const handleCardClick = () => {
      onSelect(template);
    };

    const handleUseTemplate = useCallback(
      async (e: React.MouseEvent) => {
        e.stopPropagation();

        if (buttonState !== 'idle') return;

        try {
          setButtonState('generating');
          const profileId = localStorage.getItem('activeProfileID') || null;

          if (!profileId) {
            console.error('No profileId found in localStorage');
            toast.success('No Active Profile', {
              description: 'Select a profile from the profiles page',
              duration: 5000, // Duration in milliseconds
            });
            setButtonState('idle');
            return;
          }

          const response = await generatePoster(
            profileId,
            template.id,
            { llm: 'openai', diffusion: 'nano_banana' },
            'normal',
            1
          );

          if (!response.success) {
            setButtonState('idle');
            toast.error('Image Generation Failed', {
              description: 'Unable to submit your request. Please try again.',
              duration: 5000,
            });
          }

          // On success, show "Generation in queue"
          setButtonState('queued');

          // Call the original onUseTemplate if provided
          // onUseTemplate?.(template);

          toast.success('Image Generation Queued', {
            description: (
              <div
                onClick={() => navigate('/gallery')}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: '2px',
                  marginTop: '4px',
                }}
              >
                <span
                  style={{
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: 'clamp(0.8125rem, 2.5vw, 0.95rem)', // 13px to 15.2px responsive
                    lineHeight: 1.3,
                  }}
                >
                  Your image is being processed
                </span>
                <span
                  style={{
                    color: 'rgba(255, 255, 255, 0.75)',
                    fontWeight: 400,
                    fontSize: 'clamp(0.75rem, 2.2vw, 0.85rem)', // 12px to 13.6px responsive
                    lineHeight: 1.3,
                  }}
                >
                  Click here to view it in the Gallery
                </span>
              </div>
            ),
            duration: 6000,
            position: /android/i.test(navigator.userAgent)
              ? 'top-center'
              : 'bottom-right',
            style: {
              maxWidth: window.innerWidth < 640 ? '90vw' : '356px',
              padding: window.innerWidth < 640 ? '12px' : '16px',
            },
          });

          // Reset to "Generate" after 5 seconds
          setTimeout(() => {
            setButtonState('idle');
          }, 5000);
        } catch (error) {
          console.error('Generation failed:', error);
          // Reset to "Generate" on error
          setButtonState('idle');
          toast.error('Image Generation Failed', {
            description: 'Unable to submit your request. Please try again.',
            duration: 5000,
          });
        }
      },
      [template.id, template, buttonState, generatePoster, onUseTemplate]
    );

    // const handleDownload = (e: React.MouseEvent) => {
    //   e.stopPropagation();
    //   // TODO: Implement download functionality
    //   console.log('Download template:', template.id);
    // };

    // const handleFavorite = (e: React.MouseEvent) => {
    //   e.stopPropagation();
    //   // TODO: Implement favorite functionality
    //   console.log('Favorite template:', template.id);
    // };

    const getButtonContent = () => {
      switch (buttonState) {
        case 'generating':
          return (
            <>
              <svg
                className='h-6 w-6 animate-spin'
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
              <span>Generating...</span>
            </>
          );
        case 'queued':
          return (
            <>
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
                  d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              <span>Generation in Queue</span>
            </>
          );
        default:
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
      }
    };

    const getButtonStyles = () => {
      const baseStyles =
        'w-full font-bold py-2 px-6 rounded-xl text-lg transition-all duration-300 shadow-xl flex items-center justify-center gap-3';

      switch (buttonState) {
        case 'generating':
          return `${baseStyles} bg-orange-500 text-white cursor-not-allowed`;
        case 'queued':
          return `${baseStyles} bg-green-500 text-white cursor-not-allowed`;
        default:
          return `${baseStyles} bg-teal-500 hover:bg-teal-600 text-white hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1 group/btn`;
      }
    };

    return (
      <div
        className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] ${className}`}
        onClick={isMobile ? handleCardClick : undefined}
        data-testid='template-card'
      >
        {/* Template Image Container - Natural aspect ratio */}
        <div className='relative overflow-hidden rounded-xl bg-gray-100 shadow-lg dark:bg-gray-800'>
          <img
            src={template.thumbnail}
            alt={template.name}
            className='h-auto w-full object-cover transition-transform duration-500 md:group-hover:scale-110'
            loading='lazy'
          />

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
                disabled={buttonState !== 'idle'}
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
