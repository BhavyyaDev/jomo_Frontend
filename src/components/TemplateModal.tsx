import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';
import type { Template } from '../types/template';
import {
  useGenerationService,
  type PosterType,
  type AspectRatio,
  type Quality,
  type GenerationJob,
} from '../hooks/useGenerationService';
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

type ModalPhase =
  | 'idle'
  | 'generating'
  | 'baseImagesReady'
  | 'enhancing'
  | 'completed';

export const TemplateDetailModal: React.FC<TemplateDetailModalProps> = ({
  template,
  isOpen,
  onClose,
}) => {
  // Generation parameters
  const [selectedPosterType, setSelectedPosterType] =
    useState<PosterType>('wish');
  const [selectedAspectRatio, setSelectedAspectRatio] =
    useState<AspectRatio>('1:1');
  const [selectedQuality, setSelectedQuality] = useState<Quality>(1);

  // Modal phases
  const [modalPhase, setModalPhase] = useState<ModalPhase>('idle');

  // Job data
  const [currentJob, setCurrentJob] = useState<GenerationJob | null>(null);
  const [selectedBaseImageIndex, setSelectedBaseImageIndex] =
    useState<number>(0);

  // Polling
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingInitializedRef = useRef<boolean>(false);

  // Error handling
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { generatePoster, enhanceImage, getJobStatus } = useGenerationService();
  const navigate = useNavigate();
  const userProfileData = useRecoilValue(userProfileDataState);
  const activeProfileId = useRecoilValue(activeProfileIdState);

  // Reset to initial state
  const resetToInitialState = useCallback(() => {
    setModalPhase('idle');
    setCurrentJob(null);
    setSelectedBaseImageIndex(0);
    setSelectedPosterType('wish');
    setSelectedAspectRatio('1:1');
    setSelectedQuality(1);
    setErrorMessage(null);
    isPollingInitializedRef.current = false;
  }, []);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      console.log('[TEMPLATE MODAL] Stopping polling');
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
      isPollingInitializedRef.current = false;
    }
  }, []);

  // Handle job failure
  const handleJobFailure = useCallback(
    (job: GenerationJob) => {
      console.log(
        '[ERROR] Job failed:',
        job.status,
        'Retry count:',
        job.retryCount
      );

      // Check if this is an enhancement failure (has base images and retry count > 0)
      const isEnhancementFailure =
        job.result?.metadata?.baseImages && job.retryCount > 0;

      if (isEnhancementFailure) {
        console.log('[ERROR] Enhancement failure detected');
        // Error during enhancement
        if (job.retryCount >= 3) {
          const errorMsg =
            'Maximum retry attempts (3) reached. Please start a new generation.';
          setErrorMessage(errorMsg);
          toast.error('Enhancement Failed', {
            description: errorMsg,
            duration: 5000,
          });
          resetToInitialState();
        } else {
          const retriesLeft = 3 - job.retryCount;
          const errorMsg = `Enhancement failed. You have ${retriesLeft} ${retriesLeft === 1 ? 'retry' : 'retries'} remaining. Select an image and try again.`;
          setErrorMessage(errorMsg);
          toast.warning('Enhancement Failed', {
            description: errorMsg,
            duration: 5000,
          });
          setModalPhase('baseImagesReady');
        }
      } else {
        console.log('[ERROR] Generation failure detected');
        // Error during initial generation
        const errorMsg =
          job.error?.message || 'Generation failed. Please try again.';
        setErrorMessage(errorMsg);
        toast.error('Generation Failed', {
          description: errorMsg,
          duration: 5000,
        });
        resetToInitialState();
      }
    },
    [resetToInitialState]
  );

  // Start polling
  const startPolling = useCallback(
    (jobId: string) => {
      // Prevent multiple polling instances
      if (isPollingInitializedRef.current) {
        console.log('[TEMPLATE MODAL] Polling already initialized, skipping');
        return;
      }

      stopPolling();
      isPollingInitializedRef.current = true;

      const poll = async () => {
        try {
          console.log('[TEMPLATE MODAL] Fetching job status for:', jobId);
          const job = await getJobStatus(jobId);
          console.log('[TEMPLATE MODAL] Job status:', job.status);
          setCurrentJob(job);

          // Handle job status changes
          if (job.status === 'completed') {
            console.log('[TEMPLATE MODAL] Job completed, stopping polling');
            stopPolling();
            setModalPhase('completed');
          } else if (job.status === 'failed') {
            console.log('[TEMPLATE MODAL] Job failed, stopping polling');
            stopPolling();
            handleJobFailure(job);
          } else if (
            job.status === 'pending' &&
            job.result?.metadata?.baseImages
          ) {
            console.log('[TEMPLATE MODAL] Base images ready, stopping polling');
            stopPolling();
            setModalPhase('baseImagesReady');
          } else if (job.status === 'queued' || job.status === 'processing') {
            console.log(
              '[TEMPLATE MODAL] Job still in progress, continuing polling'
            );
            // Keep polling - job is still in progress
          } else {
            console.log(
              '[TEMPLATE MODAL] Unexpected status, continuing polling'
            );
            // Keep polling for any other status
          }
        } catch (error) {
          console.error('[TEMPLATE MODAL] Error fetching job status:', error);
          // Continue polling on network errors
        }
      };

      // Poll immediately
      poll();

      // Then poll every 30 seconds
      pollingIntervalRef.current = setInterval(poll, 30000);
    },
    [getJobStatus, stopPolling, handleJobFailure]
  );

  // Handle generate click
  const handleGenerateClick = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();

      if (modalPhase !== 'idle' || !template) return;

      console.log('[TEMPLATE MODAL] Generate button clicked');

      // Check 1: Is there an active brand?
      if (!activeProfileId) {
        console.log(
          '[TEMPLATE MODAL] No active profile, redirecting to brands'
        );
        toast.error('Please select an active brand first');
        navigate('/brands');
        onClose();
        return;
      }

      // Check 2: Does user have at least 1 credit?
      if (userProfileData && userProfileData.credits.availableCredits < 1) {
        console.log(
          '[TEMPLATE MODAL] No credits available, redirecting to subscription'
        );
        toast.error('You need at least 1 credit. Please upgrade your plan.');
        navigate('/subscription?tab=plans');
        onClose();
        return;
      }

      console.log(
        '[TEMPLATE MODAL] All checks passed, proceeding with generation'
      );

      try {
        setModalPhase('generating');
        setErrorMessage(null);

        const response = await generatePoster(
          activeProfileId?.id || '',
          template.id,
          selectedPosterType,
          selectedAspectRatio,
          selectedQuality,
          'normal',
          1
        );

        if (!response.success) {
          setErrorMessage('Unable to submit your request. Please try again.');
          resetToInitialState();
          return;
        }

        setCurrentJob(response.job);
        toast.success('Poster generation started!', {
          description:
            'Your poster is being generated. This may take up to 5 minutes...',
          duration: 5000,
        });

        // Start polling
        const jobId = response.job.id || response.job._id;
        startPolling(jobId);
      } catch (error) {
        console.error('Generation failed:', error);
        setErrorMessage('Unable to submit your request. Please try again.');
        resetToInitialState();
      }
    },
    [
      template,
      modalPhase,
      selectedPosterType,
      selectedAspectRatio,
      selectedQuality,
      generatePoster,
      activeProfileId,
      userProfileData,
      navigate,
      onClose,
      resetToInitialState,
      startPolling,
    ]
  );

  // Handle enhance click
  const handleEnhanceClick = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();

      if (modalPhase !== 'baseImagesReady' || !currentJob) return;

      const baseImages = currentJob.result.metadata.baseImages;
      if (!baseImages || baseImages.length === 0) return;

      const selectedImage = baseImages[selectedBaseImageIndex];

      try {
        setModalPhase('enhancing');
        setErrorMessage(null);

        const jobId = currentJob.id || currentJob._id;
        const response = await enhanceImage(jobId, selectedImage.url);

        if (!response.success) {
          setErrorMessage('Unable to enhance image. Please try again.');
          setModalPhase('baseImagesReady');
          return;
        }

        toast.success('Enhancement started!', {
          description: 'Your image is being enhanced...',
          duration: 5000,
        });

        // Resume polling
        startPolling(jobId);
      } catch (error) {
        console.error('Enhancement failed:', error);
        setErrorMessage('Unable to enhance image. Please try again.');
        setModalPhase('baseImagesReady');
      }
    },
    [modalPhase, currentJob, selectedBaseImageIndex, enhanceImage, startPolling]
  );

  // Handle base image selection
  const handleBaseImageSelect = useCallback((index: number) => {
    setSelectedBaseImageIndex(index);
  }, []);

  // Handle download
  const handleDownload = useCallback(() => {
    if (!currentJob || !currentJob.result.imageUrl) return;

    const jobId = currentJob.id || currentJob._id;
    const link = document.createElement('a');
    link.href = currentJob.result.imageUrl;
    link.download = `poster-${jobId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Download started!');
  }, [currentJob]);

  // Handle modal close
  const handleClose = useCallback(() => {
    onClose();
    // stopPolling will be called by the useEffect when isOpen becomes false
  }, [onClose]);

  // Cleanup and reset when modal closes or unmounts
  useEffect(() => {
    if (!isOpen) {
      resetToInitialState();
      stopPolling();
    }

    // Cleanup on unmount
    return () => {
      stopPolling();
    };
  }, [isOpen, resetToInitialState, stopPolling]);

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
      // onClick={handleClose}
    >
      {/* Modal Container */}
      <div
        className='absolute bottom-0 left-0 right-0 flex h-[96vh] w-full animate-slide-up flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-white md:relative md:bottom-auto md:h-auto md:max-h-[96vh] md:max-w-5xl md:animate-none md:flex-row md:rounded-2xl'
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          className='absolute right-3 top-3 z-10 rounded-full bg-gradient-to-br from-teal-500 to-teal-600 p-1 text-white shadow-xl ring-2 ring-teal-300 transition-all hover:scale-110 hover:from-teal-400 hover:to-teal-500 hover:ring-teal-200 dark:from-teal-400 dark:to-teal-500 dark:ring-teal-300 dark:hover:from-teal-300 dark:hover:to-teal-400 md:right-4 md:top-4'
          title='Close modal'
        >
          <CloseIcon className='h-5 w-5 md:h-6 md:w-6' />
        </button>

        {/* Mobile: Image Section */}
        <div className='relative flex w-full shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-white via-teal-50 to-teal-100 dark:from-teal-900 dark:via-teal-800 dark:to-teal-900 md:hidden'>
          {(modalPhase === 'idle' || modalPhase === 'generating') && (
            <>
              <img
                src={template.previewUrl}
                alt={template.name}
                className={`h-auto max-h-[40vh] w-full object-contain p-4 transition-opacity duration-300 ${
                  modalPhase === 'generating' ? 'opacity-30' : 'opacity-100'
                }`}
              />
              {modalPhase === 'generating' && (
                <div className='absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm dark:bg-teal-900/80'>
                  <Mascot size='md' animate={true} className='mb-3' />
                  <p className='text-center text-sm font-semibold text-gray-900 dark:text-white'>
                    {currentJob?.status === 'queued' && 'Queued...'}
                    {currentJob?.status === 'processing' && 'Generating...'}
                    {!currentJob && 'Starting...'}
                  </p>
                </div>
              )}
            </>
          )}
          {modalPhase === 'baseImagesReady' &&
            currentJob?.result.metadata.baseImages && (
              <div className='flex h-[40vh] w-full items-center justify-center p-4'>
                <img
                  src={
                    currentJob.result.metadata.baseImages[
                      selectedBaseImageIndex
                    ]?.url || ''
                  }
                  alt={`Selected preview ${selectedBaseImageIndex + 1}`}
                  className='max-h-full max-w-full rounded-lg object-contain shadow-lg'
                />
              </div>
            )}
          {modalPhase === 'enhancing' &&
            currentJob?.result.metadata.baseImages && (
              <>
                <img
                  src={
                    currentJob.result.metadata.baseImages[
                      selectedBaseImageIndex
                    ]?.url || ''
                  }
                  alt={`Enhancing preview ${selectedBaseImageIndex + 1}`}
                  className='h-auto max-h-[40vh] w-full object-contain p-4 opacity-30 transition-opacity duration-300'
                />
                <div className='absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm dark:bg-teal-900/80'>
                  <Mascot size='md' animate={true} className='mb-3' />
                  <p className='text-center text-sm font-semibold text-gray-900 dark:text-white'>
                    {currentJob?.status === 'queued' && 'Queued...'}
                    {currentJob?.status === 'processing' && 'Enhancing...'}
                    {!currentJob && 'Starting...'}
                  </p>
                  <p className='mt-1 text-center text-xs text-gray-600 dark:text-teal-200'>
                    Creating final poster
                  </p>
                </div>
              </>
            )}
          {modalPhase === 'completed' && currentJob?.result.imageUrl && (
            <div className='flex h-[40vh] w-full items-center justify-center p-4'>
              <img
                src={currentJob.result.imageUrl}
                alt='Final poster'
                className='max-h-full max-w-full rounded-lg object-contain shadow-lg'
              />
            </div>
          )}
        </div>

        {/* Desktop: Left Section - Image/Preview */}
        <div className='relative hidden w-full shrink-0 items-center justify-center overflow-hidden bg-white p-4 dark:bg-white md:flex md:w-1/2'>
          {/* Show template preview in idle and generating phases */}
          {(modalPhase === 'idle' || modalPhase === 'generating') && (
            <>
              <img
                src={template.previewUrl}
                alt={template.name}
                className={`h-full w-full rounded-l-xl object-contain transition-opacity duration-300 ${
                  modalPhase === 'generating' ? 'opacity-30' : 'opacity-100'
                }`}
              />
              {/* Overlay during generation */}
              {modalPhase === 'generating' && (
                <div className='absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm'>
                  <Mascot size='xl' animate={true} className='mb-4' />
                  <p className='text-center text-lg font-semibold text-gray-900'>
                    {currentJob?.status === 'queued' && 'Queued...'}
                    {currentJob?.status === 'processing' && 'Generating...'}
                    {!currentJob && 'Starting...'}
                  </p>
                  <p className='mt-2 text-center text-sm text-gray-600'>
                    {currentJob?.status === 'processing' &&
                      'Creating preview images'}
                    {currentJob?.status === 'queued' && 'Waiting in queue'}
                    {!currentJob && 'Please wait'}
                  </p>
                </div>
              )}
            </>
          )}

          {/* Show selected base image in full preview */}
          {modalPhase === 'baseImagesReady' &&
            currentJob?.result.metadata.baseImages && (
              <div className='flex h-full w-full items-center justify-center p-4'>
                <img
                  src={
                    currentJob.result.metadata.baseImages[
                      selectedBaseImageIndex
                    ]?.url || ''
                  }
                  alt={`Selected preview ${selectedBaseImageIndex + 1}`}
                  className='max-h-full max-w-full rounded-lg object-contain shadow-lg'
                />
              </div>
            )}

          {/* Show selected base image with overlay during enhancement */}
          {modalPhase === 'enhancing' &&
            currentJob?.result.metadata.baseImages && (
              <>
                <img
                  src={
                    currentJob.result.metadata.baseImages[
                      selectedBaseImageIndex
                    ]?.url || ''
                  }
                  alt={`Enhancing preview ${selectedBaseImageIndex + 1}`}
                  className='h-full w-full rounded-l-xl object-contain opacity-30 transition-opacity duration-300'
                />
                <div className='absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm'>
                  <Mascot size='xl' animate={true} className='mb-4' />
                  <p className='text-center text-lg font-semibold text-gray-900'>
                    {currentJob?.status === 'queued' && 'Queued...'}
                    {currentJob?.status === 'processing' && 'Enhancing...'}
                    {!currentJob && 'Starting...'}
                  </p>
                  <p className='mt-2 text-center text-sm text-gray-600'>
                    Creating your final poster
                  </p>
                </div>
              </>
            )}

          {/* Show final image when completed */}
          {modalPhase === 'completed' && currentJob?.result.imageUrl && (
            <div className='flex h-full w-full items-center justify-center p-4'>
              <img
                src={currentJob.result.imageUrl}
                alt='Final poster'
                className='max-h-full max-w-full rounded-lg object-contain shadow-2xl'
              />
            </div>
          )}
        </div>

        {/* Right Section - Options/Controls */}
        <div className='flex w-full flex-1 flex-col overflow-y-auto bg-gradient-to-br from-white via-teal-50 to-teal-100 p-4 dark:from-teal-900 dark:via-teal-800 dark:to-teal-900 md:w-1/2 md:p-6'>
          {/* Header */}
          <div className='mb-4'>
            <h2
              id='modal-title'
              className='mb-1 text-lg font-bold text-gray-900 dark:text-white md:text-xl'
            >
              {template.name}
            </h2>
            <p className='text-sm text-gray-600 dark:text-teal-200'>
              {template.category}
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className='mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-800 dark:bg-red-900 dark:text-red-200'>
              <div className='flex items-start justify-between'>
                <p>{errorMessage}</p>
                <button
                  onClick={() => setErrorMessage(null)}
                  className='ml-2 text-red-600 hover:text-red-800 dark:text-red-300'
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* Content based on phase */}
          {modalPhase === 'idle' && (
            <>
              {/* Poster Type Selection */}
              <div className='mb-4'>
                <h3 className='mb-2 text-sm font-semibold text-gray-900 dark:text-white'>
                  Poster Type
                </h3>
                <div className='flex gap-2'>
                  {(['wish', 'awareness', 'cta'] as PosterType[]).map(type => {
                    const styles = {
                      wish: {
                        gradient:
                          'bg-gradient-to-br from-yellow-400 to-amber-500',
                        icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
                        label: 'Wishing',
                      },
                      awareness: {
                        gradient: 'bg-gradient-to-br from-blue-400 to-blue-600',
                        icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
                        label: 'Awareness',
                      },
                      cta: {
                        gradient:
                          'bg-gradient-to-br from-green-400 to-emerald-600',
                        icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
                        label: 'Ads',
                      },
                    };
                    const style = styles[type];
                    return (
                      <button
                        key={type}
                        onClick={() => setSelectedPosterType(type)}
                        className={`flex flex-1 flex-col items-center justify-center rounded-lg px-3 py-2.5 text-white shadow-md transition-all ${
                          selectedPosterType === type
                            ? `${style.gradient} scale-105 shadow-lg`
                            : 'bg-gray-400 hover:bg-gray-500 dark:bg-teal-700 dark:hover:bg-teal-600'
                        }`}
                      >
                        <svg
                          className='mb-1 h-6 w-6'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d={style.icon}
                          />
                        </svg>
                        <span className='text-xs font-bold'>{style.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Aspect Ratio Selection */}
              <div className='mb-4'>
                <h3 className='mb-2 text-sm font-semibold text-gray-900 dark:text-white'>
                  Aspect Ratio
                </h3>
                <div className='grid grid-cols-4 gap-2'>
                  {(
                    [
                      { value: '1:1', label: 'Square', icon: '▢' },
                      { value: '9:16', label: 'Portrait', icon: '▯' },
                      { value: '16:9', label: 'Landscape', icon: '▭' },
                      { value: '4:3', label: 'Classic', icon: '▭' },
                    ] as Array<{
                      value: AspectRatio;
                      label: string;
                      icon: string;
                    }>
                  ).map(ratio => (
                    <button
                      key={ratio.value}
                      onClick={() => setSelectedAspectRatio(ratio.value)}
                      className={`flex flex-col items-center justify-center rounded-lg px-2 py-3 text-sm font-semibold shadow-md transition-all ${
                        selectedAspectRatio === ratio.value
                          ? 'scale-105 bg-teal-600 text-white shadow-lg'
                          : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-teal-700 dark:text-white dark:hover:bg-teal-600'
                      }`}
                    >
                      <span className='mb-1 text-2xl'>{ratio.icon}</span>
                      <span className='text-xs'>{ratio.label}</span>
                      <span className='text-xs opacity-75'>{ratio.value}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quality Selection */}
              <div className='mb-4'>
                <h3 className='mb-2 text-sm font-semibold text-gray-900 dark:text-white'>
                  Quality
                </h3>
                <div className='space-y-2'>
                  {(
                    [
                      {
                        value: 0.5,
                        label: 'Fast',
                        description: 'Fastest generation, lower quality',
                      },
                      {
                        value: 1,
                        label: 'Standard',
                        description: 'Recommended - Balanced speed and quality',
                      },
                      {
                        value: 2,
                        label: 'High',
                        description: 'Longer generation time, highest quality',
                      },
                    ] as Array<{
                      value: Quality;
                      label: string;
                      description: string;
                    }>
                  ).map(quality => (
                    <button
                      key={quality.value}
                      onClick={() => setSelectedQuality(quality.value)}
                      className={`w-full rounded-lg px-4 py-3 text-left shadow-md transition-all ${
                        selectedQuality === quality.value
                          ? 'scale-[1.02] bg-teal-600 text-white shadow-lg'
                          : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-teal-700 dark:text-white dark:hover:bg-teal-600'
                      }`}
                    >
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='text-sm font-semibold'>
                            {quality.label}
                          </p>
                          <p className='mt-0.5 text-xs opacity-90'>
                            {quality.description}
                          </p>
                        </div>
                        {selectedQuality === quality.value && (
                          <svg
                            className='h-5 w-5'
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
                        )}
                      </div>
                    </button>
                  ))}
                </div>
                <p className='mt-2 text-xs text-gray-600 dark:text-teal-200'>
                  Generation may take up to 5 minutes for standard quality,
                  longer for high quality
                </p>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerateClick}
                className='w-full rounded-lg bg-teal-600 px-4 py-3 font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-teal-500 hover:shadow-xl active:scale-[0.98]'
              >
                <div className='flex items-center justify-center gap-2'>
                  <svg
                    className='h-5 w-5'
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
                </div>
              </button>
              <p className='mt-2 text-center text-xs text-gray-600 dark:text-teal-200'>
                1 credit will be used
              </p>
            </>
          )}

          {modalPhase === 'generating' && (
            <div className='flex flex-col'>
              {/* Status Card */}
              <div className='mb-4 rounded-lg bg-blue-50 p-4 dark:bg-blue-900/30'>
                <div className='flex items-start gap-3'>
                  <Mascot size='sm' animate={true} className='flex-shrink-0' />
                  <div className='flex-1'>
                    <p className='text-sm font-semibold text-blue-900 dark:text-blue-100'>
                      {currentJob?.status === 'queued' &&
                        '⏳ Queued for generation'}
                      {currentJob?.status === 'processing' &&
                        '🎨 Generating your poster'}
                      {!currentJob && '🚀 Starting generation'}
                    </p>
                    <p className='mt-1 text-xs text-blue-700 dark:text-blue-200'>
                      {currentJob?.status === 'queued' &&
                        'Your request is in the queue. Processing will start shortly.'}
                      {currentJob?.status === 'processing' &&
                        'Creating 4 preview images for you to choose from.'}
                      {!currentJob && 'Submitting your request...'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Generation Info */}
              <div className='mb-4 rounded-lg bg-white p-3 shadow-sm dark:bg-teal-700'>
                <h3 className='mb-2 text-xs font-semibold text-gray-900 dark:text-white'>
                  Your Selection
                </h3>
                <div className='space-y-1 text-xs text-gray-700 dark:text-teal-200'>
                  <div className='flex justify-between'>
                    <span>Poster Type:</span>
                    <span className='font-medium capitalize'>
                      {selectedPosterType}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Aspect Ratio:</span>
                    <span className='font-medium'>{selectedAspectRatio}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Quality:</span>
                    <span className='font-medium'>
                      {selectedQuality === 0.5 && 'Fast'}
                      {selectedQuality === 1 && 'Standard'}
                      {selectedQuality === 2 && 'High'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Skeleton UI for base images - only show when processing */}
              {currentJob?.status === 'processing' && (
                <div>
                  <h3 className='mb-2 text-xs font-semibold text-gray-900 dark:text-white'>
                    Preview Images
                  </h3>
                  <div className='grid grid-cols-4 gap-2'>
                    {[1, 2, 3, 4].map(index => (
                      <div
                        key={index}
                        className='aspect-square animate-pulse rounded-lg bg-gray-200 dark:bg-teal-600'
                      >
                        <div className='flex h-full items-center justify-center'>
                          <svg
                            className='h-6 w-6 text-gray-400 dark:text-teal-400'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                          >
                            <path
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                              d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                            />
                          </svg>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Time Estimate */}
              <div className='mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-teal-600 dark:bg-teal-800/50'>
                <p className='text-xs text-gray-600 dark:text-teal-200'>
                  ⏱️ <span className='font-medium'>Estimated time:</span>{' '}
                  {selectedQuality === 2
                    ? '8-10'
                    : selectedQuality === 0.5
                      ? '2-3'
                      : '4-6'}{' '}
                  minutes
                </p>
                <p className='mt-1 text-xs text-gray-500 dark:text-teal-300'>
                  You can close this modal anytime. Your generation will
                  continue in the background.
                </p>
              </div>
            </div>
          )}

          {/* Base Images Ready Phase */}
          {modalPhase === 'baseImagesReady' && currentJob && (
            <div className='flex flex-col'>
              {/* Success Message or Retry Info */}
              {currentJob.retryCount === 0 ? (
                <div className='mb-4 rounded-lg bg-green-100 p-3 dark:bg-green-900'>
                  <p className='text-sm font-semibold text-green-800 dark:text-green-200'>
                    ✓ Base images generated! Select one to enhance.
                  </p>
                </div>
              ) : (
                <div className='mb-4 rounded-lg bg-yellow-100 p-3 dark:bg-yellow-900'>
                  <p className='text-sm font-semibold text-yellow-800 dark:text-yellow-200'>
                    ⚠ Retry {currentJob.retryCount} of 3 - Select an image to
                    try again
                  </p>
                </div>
              )}

              {/* Selected Parameters Display */}
              <div className='mb-4 rounded-lg bg-white p-3 shadow-md dark:bg-teal-700'>
                <h3 className='mb-2 text-sm font-semibold text-gray-900 dark:text-white'>
                  Generation Parameters
                </h3>
                <div className='space-y-1 text-xs text-gray-700 dark:text-teal-200'>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Poster Type:</span>
                    <span className='capitalize'>
                      {currentJob.generationContext.posterType}
                    </span>
                  </div>
                  {currentJob.generationContext.posterSpecs.aspectRatio && (
                    <div className='flex justify-between'>
                      <span className='font-medium'>Aspect Ratio:</span>
                      <span>
                        {currentJob.generationContext.posterSpecs.aspectRatio}
                      </span>
                    </div>
                  )}
                  {currentJob.generationContext.posterSpecs.quality && (
                    <div className='flex justify-between'>
                      <span className='font-medium'>Quality:</span>
                      <span>
                        {currentJob.generationContext.posterSpecs.quality ===
                          0.5 && 'Fast'}
                        {currentJob.generationContext.posterSpecs.quality ===
                          1 && 'Standard'}
                        {currentJob.generationContext.posterSpecs.quality ===
                          2 && 'High'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Base Images Thumbnails */}
              {currentJob.result.metadata.baseImages &&
                currentJob.result.metadata.baseImages.length > 0 && (
                  <div className='mb-4'>
                    <h3 className='mb-2 text-sm font-semibold text-gray-900 dark:text-white'>
                      Select Image to Enhance
                    </h3>
                    <div className='flex gap-2 overflow-x-auto pb-2'>
                      {currentJob.result.metadata.baseImages.map(
                        (image, index) => (
                          <button
                            key={index}
                            onClick={() => handleBaseImageSelect(index)}
                            className={`relative flex-shrink-0 overflow-hidden rounded-lg transition-all ${
                              selectedBaseImageIndex === index
                                ? 'scale-105 ring-4 ring-teal-600'
                                : 'ring-2 ring-gray-300 hover:ring-teal-400'
                            }`}
                            style={{ width: '80px', height: '80px' }}
                          >
                            <img
                              src={image.thumbnailUrl}
                              alt={`Preview ${index + 1}`}
                              className='h-full w-full object-cover'
                            />
                            {selectedBaseImageIndex === index && (
                              <div className='absolute inset-0 flex items-center justify-center bg-teal-600/30'>
                                <svg
                                  className='h-6 w-6 text-white'
                                  fill='currentColor'
                                  viewBox='0 0 24 24'
                                >
                                  <path d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z' />
                                </svg>
                              </div>
                            )}
                          </button>
                        )
                      )}
                    </div>
                    <p className='mt-2 text-xs text-gray-600 dark:text-teal-200'>
                      Click on an image to preview it in full size
                    </p>
                  </div>
                )}

              {/* Enhance Button */}
              <button
                onClick={handleEnhanceClick}
                disabled={
                  !currentJob.result.metadata.baseImages ||
                  currentJob.result.metadata.baseImages.length === 0
                }
                className='w-full rounded-lg bg-teal-600 px-4 py-3 font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-teal-500 hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'
              >
                <div className='flex items-center justify-center gap-2'>
                  <svg
                    className='h-5 w-5'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z'
                    />
                  </svg>
                  <span>Enhance Selected Image</span>
                </div>
              </button>
              <p className='mt-2 text-center text-xs text-gray-600 dark:text-teal-200'>
                No additional credits required
              </p>
            </div>
          )}

          {/* Enhancing Phase */}
          {modalPhase === 'enhancing' && currentJob && (
            <div className='flex flex-col'>
              {/* Status Card */}
              <div className='mb-4 rounded-lg bg-purple-50 p-4 dark:bg-purple-900/30'>
                <div className='flex items-start gap-3'>
                  <Mascot size='sm' animate={true} className='flex-shrink-0' />
                  <div className='flex-1'>
                    <p className='text-sm font-semibold text-purple-900 dark:text-purple-100'>
                      {currentJob?.status === 'queued' &&
                        '⏳ Enhancement queued'}
                      {currentJob?.status === 'processing' &&
                        '✨ Enhancing your image'}
                      {!currentJob && '🚀 Starting enhancement'}
                    </p>
                    <p className='mt-1 text-xs text-purple-700 dark:text-purple-200'>
                      {currentJob?.status === 'queued' &&
                        'Your enhancement request is in the queue. Processing will start shortly.'}
                      {currentJob?.status === 'processing' &&
                        'Creating your final high-quality poster. Almost there!'}
                      {!currentJob && 'Submitting your enhancement request...'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Selected Image Info */}
              <div className='mb-4 rounded-lg bg-white p-3 shadow-sm dark:bg-teal-700'>
                <h3 className='mb-2 text-xs font-semibold text-gray-900 dark:text-white'>
                  Enhancement Details
                </h3>
                <div className='space-y-1 text-xs text-gray-700 dark:text-teal-200'>
                  <div className='flex justify-between'>
                    <span>Selected Image:</span>
                    <span className='font-medium'>
                      Preview #{selectedBaseImageIndex + 1}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Poster Type:</span>
                    <span className='font-medium capitalize'>
                      {currentJob.generationContext.posterType}
                    </span>
                  </div>
                  {currentJob.generationContext.posterSpecs.aspectRatio && (
                    <div className='flex justify-between'>
                      <span>Aspect Ratio:</span>
                      <span className='font-medium'>
                        {currentJob.generationContext.posterSpecs.aspectRatio}
                      </span>
                    </div>
                  )}
                  {currentJob.generationContext.posterSpecs.quality && (
                    <div className='flex justify-between'>
                      <span>Quality:</span>
                      <span className='font-medium'>
                        {currentJob.generationContext.posterSpecs.quality ===
                          0.5 && 'Fast'}
                        {currentJob.generationContext.posterSpecs.quality ===
                          1 && 'Standard'}
                        {currentJob.generationContext.posterSpecs.quality ===
                          2 && 'High'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Enhancement Progress */}
              {currentJob?.status === 'processing' && (
                <div className='mb-4'>
                  <h3 className='mb-2 text-xs font-semibold text-gray-900 dark:text-white'>
                    Enhancement Progress
                  </h3>
                  <div className='rounded-lg bg-gradient-to-r from-purple-100 to-pink-100 p-4 dark:from-purple-900/50 dark:to-pink-900/50'>
                    <div className='flex items-center justify-center gap-2'>
                      <div className='h-2 w-2 animate-pulse rounded-full bg-purple-600'></div>
                      <div
                        className='h-2 w-2 animate-pulse rounded-full bg-purple-600'
                        style={{ animationDelay: '0.2s' }}
                      ></div>
                      <div
                        className='h-2 w-2 animate-pulse rounded-full bg-purple-600'
                        style={{ animationDelay: '0.4s' }}
                      ></div>
                    </div>
                    <p className='mt-2 text-center text-xs font-medium text-purple-900 dark:text-purple-100'>
                      Applying enhancements...
                    </p>
                  </div>
                </div>
              )}

              {/* Time Estimate */}
              <div className='rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-teal-600 dark:bg-teal-800/50'>
                <p className='text-xs text-gray-600 dark:text-teal-200'>
                  ⏱️ <span className='font-medium'>Estimated time:</span>{' '}
                  {currentJob.generationContext.posterSpecs.quality === 2
                    ? '6-8'
                    : currentJob.generationContext.posterSpecs.quality === 0.5
                      ? '1-2'
                      : '3-5'}{' '}
                  minutes
                </p>
                <p className='mt-1 text-xs text-gray-500 dark:text-teal-300'>
                  You can close this modal anytime. Your enhancement will
                  continue in the background.
                </p>
              </div>
            </div>
          )}

          {/* Completed Phase */}
          {modalPhase === 'completed' && currentJob && (
            <div className='flex flex-col'>
              {/* Success Message */}
              <div className='mb-4 rounded-lg bg-green-100 p-3 dark:bg-green-900'>
                <p className='text-sm font-semibold text-green-800 dark:text-green-200'>
                  ✓ Your poster is ready!
                </p>
              </div>

              {/* Generation Parameters Display */}
              <div className='mb-4 rounded-lg bg-white p-3 shadow-md dark:bg-teal-700'>
                <h3 className='mb-2 text-sm font-semibold text-gray-900 dark:text-white'>
                  Generation Details
                </h3>
                <div className='space-y-1 text-xs text-gray-700 dark:text-teal-200'>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Poster Type:</span>
                    <span className='capitalize'>
                      {currentJob.generationContext.posterType}
                    </span>
                  </div>
                  {currentJob.generationContext.posterSpecs.aspectRatio && (
                    <div className='flex justify-between'>
                      <span className='font-medium'>Aspect Ratio:</span>
                      <span>
                        {currentJob.generationContext.posterSpecs.aspectRatio}
                      </span>
                    </div>
                  )}
                  {currentJob.generationContext.posterSpecs.quality && (
                    <div className='flex justify-between'>
                      <span className='font-medium'>Quality:</span>
                      <span>
                        {currentJob.generationContext.posterSpecs.quality ===
                          0.5 && 'Fast'}
                        {currentJob.generationContext.posterSpecs.quality ===
                          1 && 'Standard'}
                        {currentJob.generationContext.posterSpecs.quality ===
                          2 && 'High'}
                      </span>
                    </div>
                  )}
                  <div className='flex justify-between'>
                    <span className='font-medium'>Job ID:</span>
                    <span className='font-mono text-xs'>
                      {(currentJob.id || currentJob._id).slice(0, 8)}...
                    </span>
                  </div>
                </div>
              </div>

              {/* Download Button */}
              <button
                onClick={handleDownload}
                disabled={!currentJob.result.imageUrl}
                className='w-full rounded-lg bg-teal-600 px-4 py-3 font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-teal-500 hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'
              >
                <div className='flex items-center justify-center gap-2'>
                  <svg
                    className='h-5 w-5'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'
                    />
                  </svg>
                  <span>Download Poster</span>
                </div>
              </button>
              <p className='mt-2 text-center text-xs text-gray-600 dark:text-teal-200'>
                You can close this modal anytime
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
