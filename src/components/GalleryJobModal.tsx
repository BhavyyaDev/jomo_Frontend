import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { GenerationJob } from '../hooks/useGenerationService';
import { useGenerationService } from '../hooks/useGenerationService';
import { toast } from 'sonner';
import { Mascot } from './ui/Mascot';
import { QueuedAnimation } from './ui/QueuedAnimation';
import { ProcessingAnimation } from './ui/ProcessingAnimation';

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

interface GalleryJobModalProps {
  job: GenerationJob | null;
  isOpen: boolean;
  onClose: () => void;
  onJobUpdate?: (job: GenerationJob) => void;
}

type ModalPhase =
  | 'queued'
  | 'processing'
  | 'baseImagesReady'
  | 'enhancing'
  | 'completed'
  | 'failed';

export const GalleryJobModal: React.FC<GalleryJobModalProps> = ({
  job: initialJob,
  isOpen,
  onClose,
  onJobUpdate,
}) => {
  // State
  const [currentJob, setCurrentJob] = useState<GenerationJob | null>(
    initialJob
  );
  const [selectedBaseImageIndex, setSelectedBaseImageIndex] =
    useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Polling
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingInitializedRef = useRef<boolean>(false);

  // Use ref for onJobUpdate to avoid re-creating startPolling
  const onJobUpdateRef = useRef(onJobUpdate);
  useEffect(() => {
    onJobUpdateRef.current = onJobUpdate;
  }, [onJobUpdate]);

  const { getJobStatus, enhanceImage } = useGenerationService();

  // Format date helper
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Determine modal phase from job status
  const determineModalPhase = useCallback(
    (job: GenerationJob | null): ModalPhase => {
      if (!job) return 'queued';

      // Completed
      if (job.status === 'completed') {
        return 'completed';
      }

      // Failed
      if (job.status === 'failed') {
        return 'failed';
      }

      // Pending (base images ready)
      if (job.status === 'pending' && job.result?.metadata?.baseImages) {
        return 'baseImagesReady';
      }

      // Enhancement phase (has base images, in queued/processing)
      if (
        job.result?.metadata?.baseImages &&
        (job.status === 'queued' || job.status === 'processing')
      ) {
        return 'enhancing';
      }

      // Base generation phase
      if (job.status === 'queued') {
        return 'queued';
      }

      if (job.status === 'processing') {
        return 'processing';
      }

      return 'queued';
    },
    []
  );

  const modalPhase = determineModalPhase(currentJob);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      console.log('[GALLERY MODAL] Stopping polling');
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
      isPollingInitializedRef.current = false;
    }
  }, []);

  // Start polling
  const startPolling = useCallback(
    (jobId: string) => {
      // Prevent multiple polling instances
      if (isPollingInitializedRef.current) {
        console.log('[GALLERY MODAL] Polling already initialized, skipping');
        return;
      }

      stopPolling();
      isPollingInitializedRef.current = true;

      const poll = async () => {
        try {
          console.log('[GALLERY MODAL] Fetching job status for:', jobId);
          const job = await getJobStatus(jobId);
          console.log('[GALLERY MODAL] Job status:', job.status);
          setCurrentJob(job);

          // Notify parent component using ref
          if (onJobUpdateRef.current) {
            onJobUpdateRef.current(job);
          }

          // Handle job status changes
          if (job.status === 'completed') {
            console.log('[GALLERY MODAL] Job completed, stopping polling');
            stopPolling();
          } else if (job.status === 'failed') {
            console.log('[GALLERY MODAL] Job failed, stopping polling');
            stopPolling();
            const errorMsg = job.error?.message || 'Generation failed.';
            setErrorMessage(errorMsg);
            toast.error('Generation Failed', {
              description: errorMsg,
              duration: 5000,
            });
          } else if (
            job.status === 'pending' &&
            job.result?.metadata?.baseImages
          ) {
            console.log('[GALLERY MODAL] Base images ready, stopping polling');
            stopPolling();
          } else if (job.status === 'queued' || job.status === 'processing') {
            console.log(
              '[GALLERY MODAL] Job still in progress, continuing polling'
            );
            // Keep polling
          }
        } catch (error) {
          console.error('[GALLERY MODAL] Error fetching job status:', error);
          // Continue polling on network errors
        }
      };

      // Poll immediately
      poll();

      // Then poll every 30 seconds
      pollingIntervalRef.current = setInterval(poll, 30000);
    },
    [getJobStatus, stopPolling]
  );

  // Handle enhance click
  const handleEnhanceClick = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();

      if (!currentJob) return;

      const baseImages = currentJob.result?.metadata?.baseImages;
      if (!baseImages || baseImages.length === 0) return;

      const selectedImage = baseImages[selectedBaseImageIndex];

      try {
        setErrorMessage(null);

        const jobId = currentJob.id || currentJob._id;
        const response = await enhanceImage(jobId, selectedImage.url);

        if (!response.success) {
          setErrorMessage('Unable to enhance image. Please try again.');
          return;
        }

        toast.success('Enhancement started!', {
          description: 'Your image is being enhanced...',
          duration: 5000,
        });

        // Update job and resume polling
        setCurrentJob(response.job);
        startPolling(jobId);
      } catch (error) {
        console.error('Enhancement failed:', error);
        setErrorMessage('Unable to enhance image. Please try again.');
      }
    },
    [currentJob, selectedBaseImageIndex, enhanceImage, startPolling]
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

  // Initialize job and start polling if needed
  useEffect(() => {
    if (isOpen && initialJob) {
      console.log(
        '[GALLERY MODAL] Initializing with job:',
        initialJob._id,
        'Status:',
        initialJob.status
      );
      setCurrentJob(initialJob);
      setErrorMessage(null);

      // Start polling for queued/processing states (only if not already initialized)
      if (
        (initialJob.status === 'queued' ||
          initialJob.status === 'processing') &&
        !isPollingInitializedRef.current
      ) {
        const jobId = initialJob.id || initialJob._id;
        console.log('[GALLERY MODAL] Starting polling for job:', jobId);
        startPolling(jobId);
      }
    } else if (!isOpen) {
      // Reset state when modal closes
      stopPolling();
      setSelectedBaseImageIndex(0);
      setErrorMessage(null);
    }

    // Cleanup on unmount
    return () => {
      stopPolling();
    };
  }, [isOpen, initialJob?._id]); // Only depend on isOpen and job ID

  // Don't render if not open or no job
  if (!isOpen || !currentJob) {
    return null;
  }

  return (
    <div
      className='fixed inset-0 z-50 bg-teal-50/60 backdrop-blur-sm dark:bg-teal-900/60 md:flex md:items-center md:justify-center md:p-4'
      aria-labelledby='modal-title'
      role='dialog'
      aria-modal='true'
      onClick={handleClose}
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
        <div className='relative flex w-full shrink-0 items-center justify-center overflow-hidden md:hidden'>
          {/* Queued State */}
          {modalPhase === 'queued' && (
            <div className='h-[40vh] w-full'>
              <QueuedAnimation />
            </div>
          )}

          {/* Processing State */}
          {modalPhase === 'processing' && (
            <div className='h-[40vh] w-full'>
              <ProcessingAnimation />
            </div>
          )}

          {/* Base Images Ready - Show selected image */}
          {modalPhase === 'baseImagesReady' &&
            currentJob?.result.metadata.baseImages && (
              <div className='flex h-[40vh] w-full items-center justify-center bg-gradient-to-br from-white via-teal-50 to-teal-100 p-4'>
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

          {/* Enhancing - Show selected image with overlay */}
          {modalPhase === 'enhancing' &&
            currentJob?.result.metadata.baseImages && (
              <div className='relative h-[40vh] w-full'>
                <img
                  src={
                    currentJob.result.metadata.baseImages[
                      selectedBaseImageIndex
                    ]?.url || ''
                  }
                  alt={`Enhancing preview ${selectedBaseImageIndex + 1}`}
                  className='h-full w-full object-contain opacity-30 transition-opacity duration-300'
                />
                <div className='absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm dark:bg-teal-900/80'>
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
              </div>
            )}

          {/* Completed - Show final image */}
          {modalPhase === 'completed' && currentJob?.result.imageUrl && (
            <div className='flex h-[40vh] w-full items-center justify-center bg-gradient-to-br from-white via-teal-50 to-teal-100 p-4'>
              <img
                src={currentJob.result.imageUrl}
                alt='Final poster'
                className='max-h-full max-w-full rounded-lg object-contain shadow-lg'
              />
            </div>
          )}

          {/* Failed State */}
          {modalPhase === 'failed' && (
            <div className='flex h-[40vh] w-full items-center justify-center bg-gradient-to-br from-white via-teal-50 to-teal-100 p-8'>
              <div className='text-center'>
                <div className='mb-3 text-5xl'>❌</div>
                <p className='text-sm text-gray-600'>Generation Failed</p>
              </div>
            </div>
          )}
        </div>

        {/* Desktop: Left Section - Image/Preview */}
        <div className='relative hidden w-full shrink-0 items-center justify-center overflow-hidden bg-white p-0 dark:bg-white md:flex md:w-1/2'>
          {/* Queued State */}
          {modalPhase === 'queued' && (
            <div className='h-full w-full'>
              <QueuedAnimation />
            </div>
          )}

          {/* Processing State */}
          {modalPhase === 'processing' && (
            <div className='h-full w-full'>
              <ProcessingAnimation />
            </div>
          )}

          {/* Base Images Ready - Show selected image */}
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

          {/* Enhancing - Show selected image with overlay */}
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
                <div className='absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm'>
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

          {/* Completed - Show final image */}
          {modalPhase === 'completed' && currentJob?.result.imageUrl && (
            <div className='flex h-full w-full items-center justify-center p-4'>
              <img
                src={currentJob.result.imageUrl}
                alt='Final poster'
                className='max-h-full max-w-full rounded-lg object-contain shadow-2xl'
              />
            </div>
          )}

          {/* Failed State */}
          {modalPhase === 'failed' && (
            <div className='flex h-full w-full items-center justify-center p-4'>
              <div className='text-center'>
                <div className='mb-4 text-6xl'>❌</div>
                <p className='text-gray-600'>Generation Failed</p>
              </div>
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
              {modalPhase === 'completed' ? 'Your Poster' : 'Poster Generation'}
            </h2>
            <p className='text-sm text-gray-600 dark:text-teal-200'>
              {formatDate(currentJob.createdAt)}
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

          {/* Queued State */}
          {modalPhase === 'queued' && (
            <div className='flex flex-col'>
              {/* Status Card */}
              <div className='mb-4 rounded-lg bg-blue-50 p-4 dark:bg-blue-900/30'>
                <div className='flex items-start gap-3'>
                  <div className='text-2xl'>⏳</div>
                  <div className='flex-1'>
                    <p className='text-sm font-semibold text-blue-900 dark:text-blue-100'>
                      Waiting in Queue
                    </p>
                    <p className='mt-1 text-xs text-blue-700 dark:text-blue-200'>
                      Your request will start processing shortly...
                    </p>
                  </div>
                </div>
              </div>

              {/* Generation Parameters */}
              <div className='mb-4 rounded-lg bg-white p-3 shadow-sm dark:bg-teal-700'>
                <h3 className='mb-2 text-xs font-semibold text-gray-900 dark:text-white'>
                  Generation Parameters
                </h3>
                <div className='space-y-1 text-xs text-gray-700 dark:text-teal-200'>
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

              {/* Queue Info */}
              <div className='rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-teal-600 dark:bg-teal-800/50'>
                <p className='text-xs text-gray-600 dark:text-teal-200'>
                  ⏱️ <span className='font-medium'>Estimated wait:</span> 1-2
                  minutes
                </p>
                <p className='mt-1 text-xs text-gray-500 dark:text-teal-300'>
                  You can close this modal anytime. Your generation will
                  continue in the background.
                </p>
              </div>
            </div>
          )}

          {/* Processing State */}
          {modalPhase === 'processing' && (
            <div className='flex flex-col'>
              {/* Status Card */}
              <div className='mb-4 rounded-lg bg-teal-50 p-4 dark:bg-teal-900/30'>
                <div className='flex items-start gap-3'>
                  <Mascot size='sm' animate={true} className='flex-shrink-0' />
                  <div className='flex-1'>
                    <p className='text-sm font-semibold text-teal-900 dark:text-teal-100'>
                      🎨 Generating Your Poster
                    </p>
                    <p className='mt-1 text-xs text-teal-700 dark:text-teal-200'>
                      Creating preview images for you to choose from...
                    </p>
                  </div>
                </div>
              </div>

              {/* Generation Parameters */}
              <div className='mb-4 rounded-lg bg-white p-3 shadow-sm dark:bg-teal-700'>
                <h3 className='mb-2 text-xs font-semibold text-gray-900 dark:text-white'>
                  Generation Parameters
                </h3>
                <div className='space-y-1 text-xs text-gray-700 dark:text-teal-200'>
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

              {/* Preview Images Skeletons */}
              <div className='mb-4'>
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

              {/* Progress Info */}
              <div className='rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-teal-600 dark:bg-teal-800/50'>
                <p className='text-xs text-gray-600 dark:text-teal-200'>
                  ⏱️ <span className='font-medium'>Estimated time:</span>{' '}
                  {currentJob.generationContext.posterSpecs.quality === 2
                    ? '8-10'
                    : currentJob.generationContext.posterSpecs.quality === 0.5
                      ? '2-3'
                      : '4-6'}{' '}
                  minutes
                </p>
                <p className='mt-1 text-xs text-gray-500 dark:text-teal-300'>
                  Creating 4 preview options for you to choose from...
                </p>
              </div>
            </div>
          )}

          {/* Base Images Ready (Pending) State */}
          {modalPhase === 'baseImagesReady' && (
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

              {/* Generation Parameters */}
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

          {/* Enhancing State */}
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

              {/* Enhancement Details */}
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

          {/* Completed State */}
          {modalPhase === 'completed' && currentJob && (
            <div className='flex flex-col'>
              {/* Success Message */}
              <div className='mb-4 rounded-lg bg-green-100 p-3 dark:bg-green-900'>
                <p className='text-sm font-semibold text-green-800 dark:text-green-200'>
                  ✓ Your poster is ready!
                </p>
              </div>

              {/* Generation Details */}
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

          {/* Failed State */}
          {modalPhase === 'failed' && (
            <div className='flex flex-col items-center justify-center py-8'>
              <div className='mb-4 text-5xl'>❌</div>
              <p className='text-center text-lg font-semibold text-red-600 dark:text-red-400'>
                Generation Failed
              </p>
              <p className='mt-2 text-center text-sm text-gray-600 dark:text-gray-400'>
                {errorMessage || 'Something went wrong. Please try again.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
