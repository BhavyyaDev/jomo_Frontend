import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';
import type { Template } from '../types/template';
import { useGenerationService } from '../hooks/useGenerationService';
import { userProfileDataState, activeProfileIdState } from '../state/atoms';
import { toast } from 'sonner';
import { Mascot } from './ui/Mascot';

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    fill='none'
    viewBox='0 0 24 24'
    strokeWidth={1.5}
    stroke='currentColor'
    {...props}
  >
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      d='M6 18L18 6M6 6l12 12'
    />
  </svg>
);

interface TemplateDetailModalProps {
  template: Template | null;
  isOpen: boolean;
  onClose: () => void;
}

type ButtonState = 'idle' | 'generating' | 'queued';
type PosterType = 'wish' | 'cta' | 'awareness';

export const TemplateDetailModal: React.FC<TemplateDetailModalProps> = ({
  template,
  isOpen,
  onClose,
}) => {
  const [buttonState, setButtonState] = useState<ButtonState>('idle');
  const [selectedType, setSelectedType] = useState<PosterType>('wish');
  
  const { generatePoster } = useGenerationService();
  const navigate = useNavigate();
  const userProfileData = useRecoilValue(userProfileDataState);
  const activeProfileId = useRecoilValue(activeProfileIdState);

  const handleTypeSelect = (type: PosterType) => {
    setSelectedType(type);
  };

  const handleGenerateClick = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();

      if (buttonState !== 'idle' || !template) return;

      console.log('[TEMPLATE MODAL] Generate button clicked');
      console.log('[TEMPLATE MODAL] Selected type:', selectedType);

      // Check 1: Is there an active brand?
      if (!activeProfileId) {
        console.log('[TEMPLATE MODAL] No active profile, redirecting to brands');
        toast.error('Please select an active brand first');
        navigate('/brands');
        onClose();
        return;
      }

      // Check 2: Does user have at least 1 credit?
      if (userProfileData && userProfileData.credits.availableCredits < 1) {
        console.log('[TEMPLATE MODAL] No credits available, redirecting to subscription');
        toast.error('You need at least 1 credit. Please upgrade your plan.');
        navigate('/subscription?tab=plans');
        onClose();
        return;
      }

      console.log('[TEMPLATE MODAL] All checks passed, proceeding with generation');

      try {
        setButtonState('generating');
        const profileId = activeProfileId;

        const response = await generatePoster(
          profileId,
          template.id,
          { llm: 'openai', diffusion: 'nano_banana' },
          'normal',
          1,
          selectedType
        );

        if (!response.success) {
          setButtonState('idle');
          toast.error('Poster Generation Failed', {
            description: 'Unable to submit your request. Please try again.',
            duration: 5000,
          });
          return;
        }

        setButtonState('queued');

        toast.success('Poster Queued Successfully', {
          description: `Your ${selectedType} poster is being processed.`,
          duration: 5000,
        });

        onClose();

        setTimeout(() => {
          setButtonState('idle');
        }, 5000);
      } catch (error) {
        console.error('Generation failed:', error);
        setButtonState('idle');
        toast.error('Poster Generation Failed', {
          description: 'Unable to submit your request. Please try again.',
          duration: 5000,
        });
      }
    },
    [template, buttonState, selectedType, generatePoster, onClose, activeProfileId, userProfileData, navigate]
  );

  const getButtonContent = () => {
    switch (buttonState) {
      case 'generating':
        return (
          <>
            <Mascot size='sm' className='!w-6 !h-6 sm:!w-8 sm:!h-8' animate={true} />
            <span>Generating...</span>
          </>
        );
      case 'queued':
        return (
          <>
            <svg
              className='h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M5 13l4 4L19 7'
              />
            </svg>
            <span>Queued</span>
          </>
        );
      default:
        return (
          <>
            <svg
              className='h-4 w-4 transition-transform duration-300 group-hover/btn:rotate-12 sm:h-5 sm:w-5 md:h-6 md:w-6'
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
            <span>Generate Poster</span>
          </>
        );
    }
  };

  const getButtonStyles = () => {
    const baseStyles =
      'w-full font-bold py-3 px-4 md:py-3.5 md:px-6 rounded-lg md:rounded-xl text-sm md:text-base transition-all duration-300 shadow-lg flex items-center justify-center gap-2 md:gap-2.5';

    switch (buttonState) {
      case 'generating':
        return `${baseStyles} bg-teal-600 text-white cursor-not-allowed hover:bg-teal-600 dark:bg-teal-500`;
      case 'queued':
        return `${baseStyles} bg-green-600 text-white cursor-not-allowed hover:bg-green-600 dark:bg-green-500`;
      default:
        return `${baseStyles} bg-teal-600 hover:bg-teal-500 text-white hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] group/btn dark:bg-teal-400 dark:hover:bg-teal-300 dark:shadow-teal-500/50`;
    }
  };

  // Don't render anything if the modal is not open or there's no template
  if (!isOpen || !template) {
    return null;
  }

  return (
    <div
      className='fixed inset-0 z-50 bg-teal-50/60 backdrop-blur-sm dark:bg-teal-900/60 md:flex md:items-center md:justify-center md:p-4'
      aria-labelledby='modal-title'
      role='dialog'
      aria-modal='true'
      onClick={onClose}
    >
      {/* Modal Container - Opens to 90% height on mobile */}
      <div
        className='absolute bottom-0 left-0 right-0 flex h-[96vh] w-full animate-slide-up flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-white md:relative md:bottom-auto md:h-auto md:max-h-[96vh] md:max-w-5xl md:animate-none md:flex-row md:rounded-2xl '
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button - Highlighted with gradient */}
        <button
          onClick={onClose}
          className='absolute right-3 top-3 z-10 rounded-full bg-gradient-to-br from-teal-500 to-teal-600 p-1 text-white shadow-xl ring-2 ring-teal-300 transition-all hover:from-teal-400 hover:to-teal-500 hover:ring-teal-200 hover:scale-110 dark:from-teal-400 dark:to-teal-500 dark:ring-teal-300 dark:hover:from-teal-300 dark:hover:to-teal-400 md:right-4 md:top-4'
          title='Close modal'
        >
          <CloseIcon className='h-5 w-5 md:h-6 md:w-6' />
        </button>

        {/* Drag Handle (Mobile Only) */}
        <div className='flex w-full justify-center md:hidden'>
          {/* <div className='h-1.5 w-16 rounded-full'></div> */}
        </div>

        {/* Mobile: Image Section with rounded container overlay */}
        <div className='relative flex w-full shrink-0 items-center justify-center overflow-hidden md:hidden'>
          <img
            src={template.previewUrl}
            alt={template.name}
            className='h-auto max-h-[45vh] w-full object-cover'
          />
          {/* Rounded overlay that covers bottom of image */}
          {/* <div className='absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-br from-white via-teal-50 to-teal-100 rounded-t-3xl dark:from-teal-900 dark:via-teal-800 dark:to-teal-900'></div> */}
        </div>

        {/* Desktop: Left Side - Image */}
        <div className='hidden w-full shrink-0 items-center justify-center overflow-hidden bg-white p-0 dark:bg-white md:flex md:w-1/2'>
          <img
            src={template.previewUrl}
            alt={template.name}
            className='h-full w-full rounded-l-xl object-contain'
          />
        </div>

        {/* Options Panel */}
        <div className='flex w-full pb-20 overflow-y-scroll flex-1 flex-col  bg-gradient-to-br from-white via-teal-50 to-teal-100 p-3 pb-safe dark:from-teal-900 dark:via-teal-800 dark:to-teal-900 md:w-1/2 md:flex-none md:overflow-y-auto md:p-6 md:pb-8'>
          {/* Header */}
          <div className='mb-3 md:mb-4'>
            <h2
              id='modal-title'
              className='mb-0.5 text-sm font-bold text-gray-900 dark:text-white md:text-xl'
            >
              {template.name}
            </h2>
            <p className='text-xs text-gray-600 dark:text-teal-200 md:text-sm'>
              {template.category}
            </p>
          </div>

          {/* Compact Poster Type Selection - Horizontal Pills */}
          <div className='mb-4 md:mb-5'>
            <h3 className='mb-1.5 text-xs font-semibold text-gray-900 dark:text-white md:text-sm'>
              Choose Style
            </h3>
            <div className='flex gap-2'>
              {(['wish', 'awareness', 'cta'] as PosterType[]).map(type => {
                const styles = {
                  wish: {
                    gradient: 'bg-gradient-to-br from-yellow-400 to-amber-500',
                    icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
                    label: 'Wishing'
                  },
                  awareness: {
                    gradient: 'bg-gradient-to-br from-blue-400 to-blue-600',
                    icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
                    label: 'Awareness'
                  },
                  cta: {
                    gradient: 'bg-gradient-to-br from-green-400 to-emerald-600',
                    icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
                    label: 'Ads'
                  }
                };
                const style = styles[type];
                return (
                  <button
                    key={type}
                    onClick={() => handleTypeSelect(type)}
                    className={`flex flex-1 flex-col items-center justify-center rounded-lg px-2 py-2 text-white shadow-md transition-all md:px-3 md:py-2.5 ${
                      selectedType === type
                        ? `${style.gradient} scale-105 shadow-lg`
                        : 'bg-gray-400 hover:bg-gray-500 dark:bg-teal-700 dark:hover:bg-teal-600'
                    }`}
                  >
                    <svg className='mb-1 h-5 w-5 md:h-6 md:w-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d={style.icon} />
                    </svg>
                    <span className='text-xs font-bold md:text-sm'>{style.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Style Description - Glassy gradient banner */}
          <div className={`mb-4 md:mb-5 rounded-lg p-2.5 md:p-3 backdrop-blur-sm bg-opacity-80 shadow-lg ${
            selectedType === 'wish' ? 'bg-gradient-to-br from-yellow-400/80 to-amber-500/80' :
            selectedType === 'awareness' ? 'bg-gradient-to-br from-blue-400/80 to-blue-600/80' :
            'bg-gradient-to-br from-green-400/80 to-emerald-600/80'
          }`}>
            <p className='text-xs font-semibold text-white md:text-sm'>
              {selectedType === 'wish' && 'Perfect for festive greetings & celebrations'}
              {selectedType === 'cta' && 'Promotional content & call-to-action'}
              {selectedType === 'awareness' && 'Brand building & information sharing'}
            </p>
          </div>

          {/* Generate Button - Always Visible */}
          <div>
            <button
              onClick={handleGenerateClick}
              disabled={buttonState !== 'idle'}
              className={getButtonStyles()}
            >
              {getButtonContent()}
            </button>
            <p className='mt-1.5 text-center text-xs text-gray-600 dark:text-teal-200'>
              1 credit will be used
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
