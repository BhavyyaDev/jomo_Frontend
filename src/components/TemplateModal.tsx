import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';
import type { Template } from '../types/template';
import { useGenerationService } from '../hooks/useGenerationService';
import { userProfileDataState, activeProfileIdState } from '../state/atoms';
import { toast } from 'sonner';

// A simple 'X' icon component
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
  // onUseTemplate is no longer needed, as this component now handles the generation
}

// Copied this type from TemplateCard
type ButtonState = 'idle' | 'generating' | 'queued';

export const TemplateDetailModal: React.FC<TemplateDetailModalProps> = ({
  template,
  isOpen,
  onClose,
}) => {
  // --- Start: Logic moved from TemplateCard ---

  const [buttonState, setButtonState] = useState<ButtonState>('idle');
  const { generatePoster } = useGenerationService();
  const navigate = useNavigate();
  const userProfileData = useRecoilValue(userProfileDataState);
  const activeProfileId = useRecoilValue(activeProfileIdState);

  const handleGenerateClick = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();

      if (buttonState !== 'idle' || !template) return;

      console.log('[TEMPLATE MODAL] Generate button clicked');
      console.log('[TEMPLATE MODAL] activeProfileId:', activeProfileId);
      console.log('[TEMPLATE MODAL] userProfileData:', userProfileData);
      console.log('[TEMPLATE MODAL] availableCredits:', userProfileData?.credits?.availableCredits);

      // Check 1: Is there an active brand?
      if (!activeProfileId) {
        console.log('[TEMPLATE MODAL] No active profile, redirecting to brands');
        toast.error('Please select an active brand first');
        navigate('/brands');
        onClose();
        return;
      }

      // Check 2: Does user have credits?
      if (userProfileData && userProfileData.credits.availableCredits === 0) {
        console.log('[TEMPLATE MODAL] No credits available, redirecting to subscription');
        toast.error('You have no credits available. Please upgrade your plan.');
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
          1
        );

        if (!response.success) {
          setButtonState('idle');
          toast.error('Image Generation Failed', {
            description: 'Unable to submit your request. Please try again.',
            duration: 5000,
          });
          return; // Return early on failure
        }

        // On success, show "Generation in queue"
        setButtonState('queued');

        toast.success('Image Generation Queued', {
          description: 'Your request is being processed.',
          duration: 5000,
        });

        // **MODAL-SPECIFIC CHANGE**: Close the modal on success
        onClose();

        // Reset to "Generate" after 5 seconds
        // This will reset the state for the *next time* the modal opens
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
    [template, buttonState, generatePoster, onClose, activeProfileId, userProfileData, navigate]
  );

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
    // This is the base style from your Button component,
    // plus the dynamic styles from TemplateCard
    const baseStyles =
      'w-full font-bold py-3 px-8 rounded-xl text-lg transition-all duration-300 shadow-xl flex items-center justify-center gap-3';

    switch (buttonState) {
      case 'generating':
        return `${baseStyles} bg-orange-500 text-white cursor-not-allowed`;
      case 'queued':
        return `${baseStyles} bg-green-500 text-white cursor-not-allowed`;
      default:
        return `${baseStyles} bg-teal-500 hover:bg-teal-600 text-white hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1 group/btn`;
    }
  };

  // --- End: Logic moved from TemplateCard ---

  // Don't render anything if the modal is not open or there's no template
  if (!isOpen || !template) {
    return null;
  }

  return (
    <div
      className='fixed inset-0 z-50 flex h-screen w-screen items-center justify-center p-4'
      aria-labelledby='modal-title'
      role='dialog'
      aria-modal='true'
    >
      {/* Backdrop */}
      <div
        className='fixed inset-0 bg-black/50 backdrop-blur-lg'
        aria-hidden='true'
        onClick={onClose}
      />

      {/* Close Button */}
      <button
        onClick={onClose}
        className='absolute right-4 top-4 z-20 rounded-full p-2 text-white/70 transition-all hover:scale-110 hover:bg-white/10 hover:text-white'
        title='Close modal'
      >
        <CloseIcon className='h-7 w-7' />
      </button>

      {/* Modal Content */}
      <div className='relative z-10 flex h-full w-full flex-col items-center justify-center gap-6'>
        {/* Title */}
        <h2
          id='modal-title'
          className='text-center text-xl font-bold text-white shadow-lg'
        >
          {template.name}
        </h2>

        {/* Image */}
        <div className='flex max-h-[70vh] max-w-[80vw] items-center justify-center'>
          <img
            src={template.previewUrl} // Assuming 'previewUrl' exists from last step
            alt={template.name}
            className='h-auto max-h-full w-auto max-w-full rounded-lg object-contain shadow-2xl'
          />
        </div>

        {/* Enhanced Generate Button (Replaced) */}
        <div className='w-full max-w-xs'>
          <button
            onClick={handleGenerateClick}
            disabled={buttonState !== 'idle'}
            className={getButtonStyles()} // Using the dynamic styles
          >
            {getButtonContent()} {/* Using the dynamic content */}
          </button>
        </div>
      </div>
    </div>
  );
};
