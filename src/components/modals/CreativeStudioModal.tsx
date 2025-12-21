import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';
import type { PosterType } from '../../types/modal';

import CreativeConfigPanel from './CreativeConfigPanel';
import { QueuedModal } from './QueuedModal';
import ProcessingModal from './ProcessingModal';
import { useGenerationService } from '../../hooks/useGenerationService';
import {
  userProfileDataState,
  activeProfileIdState,
  businessProfilesState,
} from '../../state/atoms';
import { toast } from 'sonner';

// Configuration - Easily adjustable polling interval
const POLLING_INTERVAL_MS = 30000; // 30 seconds

interface Template {
  id: string;
  name: string;
  type: string;
  previewUrl: string;
}

interface ModalProps {
  template: Template;
  allTemplates?: Template[];
  onSwitchTemplate?: (template: Template) => void;
  isOpen: boolean;
  onClose: () => void;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
}

// Carousel Thumbnail Component - MOVED OUTSIDE to prevent re-creation
const CarouselThumbnail: React.FC<{
  template: Template;
  isActive: boolean;
  onClick: () => void;
}> = React.memo(function CarouselThumbnail({ template, isActive, onClick }) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <button
      id={`thumb-${template.id}`}
      onClick={onClick}
      className={`relative h-20 w-16 flex-shrink-0 snap-center overflow-hidden rounded-lg transition-all duration-300 ease-out ${
        isActive
          ? 'z-10 scale-110 opacity-100 shadow-xl shadow-black/50'
          : 'scale-90 opacity-60'
      }`}
    >
      {/* Loading Placeholder */}
      {!imageLoaded && (
        <div className='absolute inset-0 bg-white/5'>
          {/* Shimmer effect */}
          <div className='absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent' />
          {/* Icon placeholder */}
          <div className='flex h-full w-full items-center justify-center'>
            <svg
              className='h-6 w-6 text-white/20'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={1.5}
                d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
              />
            </svg>
          </div>
        </div>
      )}

      {/* Actual Image */}
      <img
        src={template.previewUrl}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        alt={template.name}
        loading='lazy'
        onLoad={() => setImageLoaded(true)}
      />
    </button>
  );
});

// --- MOBILE COMPONENT (Phones < 768px) ---
const CreativeMobileView: React.FC<
  ModalProps & {
    posterType: PosterType;
    setPosterType: (value: PosterType) => void;
    aspectRatio: string;
    setAspectRatio: (value: string) => void;
    quality: number;
    setQuality: (value: number) => void;
    isSubmitting: boolean;
    handleGenerate: () => void;
  }
> = ({
  template,
  allTemplates = [],
  onSwitchTemplate,
  onClose,
  posterType,
  setPosterType,
  aspectRatio,
  setAspectRatio,
  quality,
  setQuality,
  isSubmitting,
  onLoadMore,
  isLoadingMore,
  handleGenerate,
}) => {
  const [showDrawer, setShowDrawer] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const drawerScrollRef = useRef<HTMLDivElement>(null);

  // Scroll Hint States
  const [showThumbHint, setShowThumbHint] = useState(true);
  const [showDrawerHint, setShowDrawerHint] = useState(true);

  // Auto-center current template thumbnail whenever it changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      const activeElement = document.getElementById(`thumb-${template.id}`);
      if (activeElement) {
        const container = scrollContainerRef.current;
        const scrollLeft =
          activeElement.offsetLeft -
          container.clientWidth / 2 +
          activeElement.clientWidth / 2;

        // Use scrollTo with smooth behavior to center the active thumbnail
        container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
      }
    }
  }, [template.id]);

  // Check if drawer content is actually scrollable when opened
  useEffect(() => {
    if (showDrawer && drawerScrollRef.current) {
      const { scrollHeight, clientHeight } = drawerScrollRef.current;
      setShowDrawerHint(scrollHeight > clientHeight);
    }
  }, [showDrawer, posterType]);

  // Handle Thumbnail Scroll
  const handleThumbScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (showThumbHint && e.currentTarget.scrollLeft > 20) {
      setShowThumbHint(false);
    }

    if (!onLoadMore || isLoadingMore) return;
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    // Trigger load more when scrolled 90% through
    if ((scrollLeft + clientWidth) / scrollWidth > 0.9) {
      onLoadMore();
    }
  };

  // Handle Drawer Scroll
  const handleDrawerScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (
      showDrawerHint &&
      (scrollTop > 50 || scrollTop + clientHeight >= scrollHeight - 20)
    ) {
      setShowDrawerHint(false);
    }
  };

  // Handle template switch and scroll to it in main page
  const handleTemplateSwitch = (t: Template) => {
    onSwitchTemplate?.(t);

    // Scroll to template in main page
    setTimeout(() => {
      const element = document.getElementById(`template-card-${t.id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-black font-['Plus_Jakarta_Sans']">
      {/* 1. TOP BAR */}
      <div className='z-50 flex items-center justify-between p-4'>
        <button
          onClick={onClose}
          className='flex h-10 w-10 items-center justify-center text-white/80 transition-transform active:scale-90'
        >
          <svg
            className='h-8 w-8'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth='2.5'
              d='M6 18L18 6M6 6l12 12'
            />
          </svg>
        </button>

        <div className='flex flex-col items-center'>
          <span className='text-[10px] font-black uppercase tracking-[0.3em] text-accent'>
            Poster Studio
          </span>
          <h2 className='text-xs font-bold uppercase tracking-widest text-white opacity-80'>
            {template.name}
          </h2>
        </div>

        <div className='w-10' />
      </div>

      {/* 2. IMAGE STAGE (Strictly Contained) */}
      <div className='relative flex min-h-0 w-full flex-1 items-center justify-center p-6'>
        <div className='relative flex h-full w-full items-center justify-center'>
          <img
            key={template.id}
            src={template.previewUrl}
            alt={template.name}
            className='max-h-full max-w-full rounded-lg object-contain shadow-[0_20px_60px_rgba(0,0,0,0.8)] transition-all duration-500 animate-in fade-in zoom-in-95'
          />
        </div>
      </div>

      {/* 3. BOTTOM CAROUSEL & TRIGGER */}
      <div className='relative space-y-6 bg-gradient-to-t from-black via-black/90 to-transparent p-6 pb-12'>
        <div className='relative'>
          <div
            ref={scrollContainerRef}
            className='no-scrollbar relative z-10 flex snap-x items-center gap-4 overflow-x-auto px-4 py-6'
            onScroll={handleThumbScroll}
          >
            {allTemplates.map(t => {
              const isActive = t.id === template.id;
              return (
                <CarouselThumbnail
                  key={t.id}
                  template={t}
                  isActive={isActive}
                  onClick={() => handleTemplateSwitch(t)}
                />
              );
            })}

            {isLoadingMore && (
              <div className='flex h-20 w-16 flex-shrink-0 items-center justify-center rounded-lg border border-white/5 bg-white/5'>
                <div className='h-4 w-4 animate-spin rounded-full border-2 border-white/10 border-t-accent' />
              </div>
            )}
          </div>

          {/* --- SCROLL HINT: THUMBNAILS --- */}
          <div
            className={`pointer-events-none absolute inset-y-0 right-0 z-20 flex w-16 items-center justify-end bg-gradient-to-l from-black via-black/60 to-transparent pr-2 transition-opacity duration-500 ${showThumbHint ? 'opacity-100' : 'opacity-0'}`}
          >
            <div className='animate-[pulse_1.5s_infinite]'>
              <svg
                className='h-5 w-5 text-accent/80 drop-shadow-[0_0_5px_rgba(0,0,0,0.8)]'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2.5}
                  d='M9 5l7 7-7 7'
                />
              </svg>
            </div>
          </div>
        </div>

        <div className='flex justify-center'>
          <button
            onClick={() => setShowDrawer(true)}
            className='flex items-center justify-center gap-3 rounded-full bg-accent px-8 py-4 shadow-[0_10px_30px_rgba(0,223,216,0.3)] transition-transform active:scale-95'
          >
            <span className='text-xs font-black uppercase tracking-[0.2em] text-primaryDark'>
              Customize Your Poster
            </span>
            <svg
              className='h-4 w-4 text-primaryDark'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='3'
                d='M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4'
              />
            </svg>
          </button>
        </div>
      </div>

      {/* 4. CONFIGURATION DRAWER */}
      <div
        className={`ease-[cubic-bezier(0.16,1,0.3,1)] fixed inset-0 z-[60] flex flex-col justify-end transition-all duration-500 ${showDrawer ? 'pointer-events-auto' : 'pointer-events-none'} `}
      >
        <div
          role='button'
          tabIndex={0}
          className={`absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500 ${showDrawer ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setShowDrawer(false)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setShowDrawer(false);
            }
          }}
        />

        <div
          className={`relative flex h-[85vh] w-full flex-col overflow-hidden rounded-t-[2.5rem] border-t border-white/10 bg-[#0a0a0a] transition-transform duration-500 ${showDrawer ? 'translate-y-0' : 'translate-y-full'} `}
        >
          <div className='z-10 flex items-center justify-between border-b border-white/5 bg-[#0a0a0a] px-8 py-6'>
            <div className='absolute left-1/2 top-3 h-1 w-12 -translate-x-1/2 rounded-full bg-white/10' />
            <div>
              <h3 className='text-xl font-black uppercase italic tracking-tighter text-white'>
                Your Brand Style
              </h3>
              <p className='mt-0.5 text-[9px] font-bold uppercase tracking-widest text-accent opacity-50'>
                Studio Assistant
              </p>
            </div>
            <button
              onClick={() => setShowDrawer(false)}
              className='flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white/60'
            >
              <svg
                className='h-5 w-5'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth='2.5'
                  d='M19 9l-7 7-7-7'
                />
              </svg>
            </button>
          </div>

          <div className='relative flex-1 overflow-hidden'>
            <div
              ref={drawerScrollRef}
              className='no-scrollbar h-full space-y-10 overflow-y-auto px-6 py-6 pb-24'
              onScroll={handleDrawerScroll}
            >
              <CreativeConfigPanel
                posterType={posterType}
                setPosterType={setPosterType}
                aspectRatio={aspectRatio}
                setAspectRatio={setAspectRatio}
                quality={quality}
                setQuality={setQuality}
                onGenerate={handleGenerate}
                isSubmitting={isSubmitting}
              />
            </div>

            {/* --- SCROLL HINT: DRAWER --- */}
            <div
              className={`pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 transition-all duration-500 ${showDrawerHint ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
            >
              <div className='flex animate-bounce flex-col items-center gap-1'>
                <div className='rounded-full border border-white/10 bg-accent/10 px-3 py-1 shadow-lg backdrop-blur-md'>
                  <span className='text-[8px] font-black uppercase tracking-widest text-white text-white/80'>
                    Scroll for Action
                  </span>
                </div>
                <svg
                  className='h-4 w-4 text-white/50'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M19 9l-7 7-7-7'
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN CONTROLLER COMPONENT ---
const CreativeStudioModal: React.FC<ModalProps> = props => {
  const [isMobile, setIsMobile] = useState(false);

  // State for Configuration
  const [posterType, setPosterType] = useState<PosterType>('Wishing');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [quality, setQuality] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State for Job/Polling
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [showQueuedModal, setShowQueuedModal] = useState(false);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [currentJobStatus, setCurrentJobStatus] = useState<
    'processing' | 'pending' | 'completed'
  >('processing');
  const [baseImages, setBaseImages] = useState<string[]>([]);
  const [finalImageUrl, setFinalImageUrl] = useState<string | null>(null);
  const [workflowMode, setWorkflowMode] = useState<
    'generation' | 'enhancement'
  >('generation');
  const workflowModeRef = useRef<'generation' | 'enhancement'>('generation');
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingInitializedRef = useRef<boolean>(false);

  // API hooks
  const { generatePoster, getJobStatus, enhanceImage } = useGenerationService();
  const navigate = useNavigate();
  const userProfileData = useRecoilValue(userProfileDataState);
  const activeProfileId = useRecoilValue(activeProfileIdState);
  const businessProfiles = useRecoilValue(businessProfilesState);

  // Get active brand name
  const activeBrandName =
    businessProfiles.find(profile => profile.id === activeProfileId)?.name ||
    'Unknown Brand';

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Stop polling function
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      console.log('[CREATIVE STUDIO] Stopping polling');
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
      isPollingInitializedRef.current = false;
    }
  }, []);

  // Cleanup polling on unmount or modal close
  useEffect(() => {
    if (!props.isOpen) {
      stopPolling();
      setCurrentJobId(null);
      setShowQueuedModal(false);
      setShowProcessingModal(false);
      setCurrentJobStatus('processing');
      setBaseImages([]);
      setFinalImageUrl(null);
      setWorkflowMode('generation');
      workflowModeRef.current = 'generation';
    }

    return () => {
      stopPolling();
    };
  }, [props.isOpen, stopPolling]);

  // Start polling function
  const startPolling = useCallback(
    (jobId: string) => {
      // Prevent multiple polling instances
      if (isPollingInitializedRef.current) {
        console.log('[CREATIVE STUDIO] Polling already initialized, skipping');
        return;
      }

      stopPolling();
      isPollingInitializedRef.current = true;

      const poll = async () => {
        try {
          console.log('[CREATIVE STUDIO] Fetching job status for:', jobId);
          const job = await getJobStatus(jobId);
          console.log('[CREATIVE STUDIO] Job status:', job.status);

          // Handle job status changes
          if (job.status === 'completed') {
            console.log('[CREATIVE STUDIO] Job completed');
            console.log(
              '[CREATIVE STUDIO] Current workflow mode:',
              workflowModeRef.current
            );

            if (workflowModeRef.current === 'enhancement') {
              console.log(
                '[CREATIVE STUDIO] Enhancement completed, updating state'
              );

              // Check if final image exists
              if (job.result?.imageUrl) {
                console.log(
                  '[CREATIVE STUDIO] Final image URL:',
                  job.result.imageUrl
                );
                setFinalImageUrl(job.result.imageUrl);
                setCurrentJobStatus('completed');
                // Keep showing processing modal - it will show final image
                setShowProcessingModal(true);
                stopPolling();
              } else {
                console.error(
                  '[CREATIVE STUDIO] Enhancement completed but no imageUrl in result'
                );
                stopPolling();

                // Reset to pending state modal
                setCurrentJobStatus('pending');
                setShowProcessingModal(true);
                setShowQueuedModal(false);

                // Show error toast
                toast.error('Enhancement Failed', {
                  description:
                    'The enhanced image could not be retrieved. Please try again.',
                  duration: 5000,
                });
              }
            } else {
              console.log(
                '[CREATIVE STUDIO] Generation completed (unexpected), stopping polling'
              );
              stopPolling();
            }
          } else if (job.status === 'failed') {
            console.log('[CREATIVE STUDIO] Job failed, stopping polling');
            stopPolling();

            if (workflowModeRef.current === 'enhancement') {
              // For enhancement failures, reset to pending state modal
              setCurrentJobStatus('pending');
              setShowProcessingModal(true);
              setShowQueuedModal(false);

              // Show error toast
              toast.error('Enhancement Failed', {
                description:
                  job.error?.message ||
                  'There was an error enhancing your poster. Please try again.',
                duration: 5000,
              });
            } else {
              // For generation failures, reset to configuration page
              setShowQueuedModal(false);
              setShowProcessingModal(false);
              setCurrentJobId(null);
              setCurrentJobStatus('processing');
              setBaseImages([]);

              // Show error toast
              toast.error('Generation Failed', {
                description:
                  job.error?.message ||
                  'There was an error generating your poster. Please try again.',
                duration: 5000,
              });
            }
          } else if (job.status === 'pending') {
            console.log(
              '[CREATIVE STUDIO] Job status is pending - stopping polling'
            );
            console.log('[CREATIVE STUDIO] Job result:', job.result);
            console.log(
              '[CREATIVE STUDIO] Base images:',
              job.result?.metadata?.baseImages
            );

            // Update state to pending
            setCurrentJobStatus('pending');

            if (
              job.result?.metadata?.baseImages &&
              job.result.metadata.baseImages.length > 0
            ) {
              console.log(
                '[CREATIVE STUDIO] Base images found, extracting URLs'
              );
              const imageUrls = job.result.metadata.baseImages.map(
                (img: { url?: string } | string) =>
                  typeof img === 'string' ? img : img.url || ''
              );
              console.log('[CREATIVE STUDIO] Extracted image URLs:', imageUrls);
              setBaseImages(imageUrls);
            } else {
              console.log('[CREATIVE STUDIO] No base images found in result');
            }

            // Keep showing processing modal - it will complete to 100%
            setShowProcessingModal(true);
            setShowQueuedModal(false);

            // Stop polling - job is done processing
            stopPolling();
          } else if (job.status === 'queued' || job.status === 'processing') {
            console.log(
              '[CREATIVE STUDIO] Job still in progress, continuing polling'
            );
            // Show queued modal only when status is 'queued'
            if (job.status === 'queued') {
              setShowQueuedModal(true);
              setShowProcessingModal(false);
              setCurrentJobStatus('processing');
            } else {
              // Show processing modal when status is 'processing'
              setShowQueuedModal(false);
              setShowProcessingModal(true);
              setCurrentJobStatus('processing');
            }
            // Keep polling - job is still in progress
          } else {
            console.log(
              '[CREATIVE STUDIO] Unexpected status:',
              job.status,
              'Full job:',
              job
            );
            // Keep polling for any other status
          }
        } catch (error) {
          console.error('[CREATIVE STUDIO] Error fetching job status:', error);

          // For network errors during enhancement, reset to pending state
          if (workflowModeRef.current === 'enhancement') {
            stopPolling();
            setCurrentJobStatus('pending');
            setShowProcessingModal(true);
            setShowQueuedModal(false);

            toast.error('Network Error', {
              description: 'Unable to check job status. Please try again.',
              duration: 5000,
            });
          }
          // For generation, continue polling on network errors
        }
      };

      // Poll immediately
      poll();

      // Then poll every POLLING_INTERVAL_MS
      pollingIntervalRef.current = setInterval(poll, POLLING_INTERVAL_MS);
    },
    [getJobStatus, stopPolling]
  );

  // Map frontend types to backend types
  const mapPosterTypeToBackend = (
    type: PosterType
  ): 'wish' | 'awareness' | 'cta' => {
    const mapping: Record<PosterType, 'wish' | 'awareness' | 'cta'> = {
      Wishing: 'wish',
      Awareness: 'awareness',
      CTA: 'cta',
    };
    return mapping[type];
  };

  // Handle generate click with API integration
  const handleGenerateRequest = async () => {
    if (!props.template) return;

    console.log('[CREATIVE STUDIO] Generate button clicked');

    // Check 1: Is there an active brand?
    if (!activeProfileId) {
      console.log('[CREATIVE STUDIO] No active profile, redirecting to brands');
      toast.error('Please select an active brand first');
      navigate('/brands');
      props.onClose();
      return;
    }

    // Check 2: Does user have at least 1 credit?
    if (userProfileData && userProfileData.credits.availableCredits < 1) {
      console.log(
        '[CREATIVE STUDIO] No credits available, redirecting to subscription'
      );
      toast.error('You need at least 1 credit. Please upgrade your plan.');
      navigate('/subscription?tab=plans');
      props.onClose();
      return;
    }

    console.log(
      '[CREATIVE STUDIO] All checks passed, proceeding with generation'
    );

    try {
      setIsSubmitting(true);

      const backendPosterType = mapPosterTypeToBackend(posterType);

      const response = await generatePoster(
        activeProfileId,
        props.template.id,
        backendPosterType,
        aspectRatio as '1:1' | '9:16' | '16:9' | '4:3',
        quality as 0.5 | 1 | 2,
        'normal',
        1
      );

      if (!response.success) {
        toast.error('Generation Failed', {
          description: 'Unable to submit your request. Please try again.',
          duration: 5000,
        });
        setIsSubmitting(false);
        return;
      }

      const jobId = response.job.id || response.job._id;

      setCurrentJobId(jobId);
      setIsSubmitting(false);
      setShowQueuedModal(true); // Show queued modal immediately

      // Start polling for job status
      console.log('[CREATIVE STUDIO] Job created:', jobId);
      startPolling(jobId);
    } catch (error) {
      console.error('[CREATIVE STUDIO] Generation failed:', error);
      toast.error('Generation Failed', {
        description: 'Unable to submit your request. Please try again.',
        duration: 5000,
      });
      setIsSubmitting(false);
    }
  };

  const sharedProps = {
    posterType,
    setPosterType,
    aspectRatio,
    setAspectRatio,
    quality,
    setQuality,
    isSubmitting,
    handleGenerate: handleGenerateRequest,
  };

  if (isMobile) {
    // Show queued modal for mobile
    if (showQueuedModal && currentJobId) {
      return (
        <QueuedModal
          jobId={currentJobId}
          templateName={props.template.name}
          onClose={props.onClose}
        />
      );
    }

    // Show processing modal for mobile
    if (showProcessingModal && currentJobId) {
      return (
        <ProcessingModal
          jobId={currentJobId}
          templateName={props.template.name}
          templateImageUrl={finalImageUrl || props.template.previewUrl}
          posterType={posterType}
          aspectRatio={aspectRatio}
          quality={quality}
          brandName={activeBrandName}
          onClose={props.onClose}
          jobStatus={currentJobStatus}
          baseImages={baseImages}
          mode={workflowMode}
          onEnhance={async imageUrl => {
            console.log('[CREATIVE STUDIO] Enhance requested for:', imageUrl);

            if (!currentJobId) {
              console.error(
                '[CREATIVE STUDIO] No job ID available for enhancement'
              );
              toast.error('Enhancement Failed', {
                description: 'Unable to enhance image. Please try again.',
                duration: 5000,
              });
              return;
            }

            try {
              // Call enhancement API
              const response = await enhanceImage(currentJobId, imageUrl);

              if (!response.success) {
                toast.error('Enhancement Failed', {
                  description:
                    'Unable to submit enhancement request. Please try again.',
                  duration: 5000,
                });
                return;
              }

              // Update workflow mode to enhancement
              setWorkflowMode('enhancement');
              workflowModeRef.current = 'enhancement';

              // Reset job status to processing
              setCurrentJobStatus('processing');

              // Show queued modal first
              setShowQueuedModal(true);
              setShowProcessingModal(false);

              // Start polling for the enhancement job
              console.log(
                '[CREATIVE STUDIO] Enhancement job created, starting polling'
              );
              startPolling(currentJobId);
            } catch (error) {
              console.error('[CREATIVE STUDIO] Enhancement failed:', error);
              toast.error('Enhancement Failed', {
                description:
                  'Unable to submit enhancement request. Please try again.',
                duration: 5000,
              });
            }
          }}
        />
      );
    }
    return <CreativeMobileView {...props} {...sharedProps} />;
  }

  // DESKTOP/TABLET VIEW
  const { template, onClose } = props;

  // Show queued modal overlay when job is queued
  if (showQueuedModal && currentJobId) {
    return (
      <QueuedModal
        jobId={currentJobId}
        templateName={template.name}
        onClose={onClose}
      />
    );
  }

  // Show processing modal overlay when job is processing
  if (showProcessingModal && currentJobId) {
    return (
      <ProcessingModal
        jobId={currentJobId}
        templateName={template.name}
        templateImageUrl={finalImageUrl || template.previewUrl}
        posterType={posterType}
        aspectRatio={aspectRatio}
        quality={quality}
        brandName={activeBrandName}
        onClose={onClose}
        jobStatus={currentJobStatus}
        baseImages={baseImages}
        mode={workflowMode}
        onEnhance={async imageUrl => {
          console.log('[CREATIVE STUDIO] Enhance requested for:', imageUrl);

          if (!currentJobId) {
            console.error(
              '[CREATIVE STUDIO] No job ID available for enhancement'
            );
            toast.error('Enhancement Failed', {
              description: 'Unable to enhance image. Please try again.',
              duration: 5000,
            });
            return;
          }

          try {
            // Call enhancement API
            const response = await enhanceImage(currentJobId, imageUrl);

            if (!response.success) {
              toast.error('Enhancement Failed', {
                description:
                  'Unable to submit enhancement request. Please try again.',
                duration: 5000,
              });
              return;
            }

            // Update workflow mode to enhancement
            setWorkflowMode('enhancement');
            workflowModeRef.current = 'enhancement';

            // Reset job status to processing
            setCurrentJobStatus('processing');

            // Show queued modal first
            setShowQueuedModal(true);
            setShowProcessingModal(false);

            // Start polling for the enhancement job
            console.log(
              '[CREATIVE STUDIO] Enhancement job created, starting polling'
            );
            startPolling(currentJobId);
          } catch (error) {
            console.error('[CREATIVE STUDIO] Enhancement failed:', error);
            toast.error('Enhancement Failed', {
              description:
                'Unable to submit enhancement request. Please try again.',
              duration: 5000,
            });
          }
        }}
      />
    );
  }

  return (
    <div className='relative flex h-full w-full flex-row overflow-hidden bg-primaryDark'>
      {/* Immersive Image Stage (Left) */}
      <div className='group relative flex h-full w-[40%] flex-col border-r border-white/10 bg-black/40 transition-all duration-1000 md:w-[45%]'>
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(0,223,216,0.1)_0%,_transparent_80%)] opacity-100' />

        {/* Header Metadata */}
        <div className='pointer-events-none absolute left-6 top-6 z-20 md:left-10 md:top-10'>
          <div className='mb-2 flex items-center gap-2'>
            <span className='rounded border border-accent/30 bg-accent/20 px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.2em] text-accent backdrop-blur-md md:text-[9px]'>
              {template.type}
            </span>
            <span className='text-[8px] font-bold uppercase tracking-widest text-white/40 md:text-[9px]'>
              ID: {template.id}
            </span>
          </div>
          <h2 className='text-xl font-black uppercase italic leading-none tracking-tighter text-white drop-shadow-[0_4px_12px_rgba(0,0,0,1)] md:text-2xl'>
            {template.name}
          </h2>
        </div>

        {/* Image Container */}
        <div className='relative z-10 flex min-h-0 w-full flex-1 items-center justify-center p-6 md:p-8 lg:p-12'>
          <div className='relative flex h-full w-full items-center justify-center'>
            <div className='absolute inset-0 scale-75 rounded-full bg-accent/5 opacity-50 blur-[80px]' />
            <img
              src={template.previewUrl}
              alt={template.name}
              className='max-h-full max-w-full scale-100 rounded object-contain shadow-[0_40px_100px_rgba(0,0,0,0.8)] transition-all duration-1000 group-hover:scale-[1.02]'
            />
          </div>
        </div>

        {/* Footer Status */}
        <div className='absolute bottom-6 left-6 z-20 flex items-center gap-3 md:bottom-10 md:left-10'>
          <div className='flex items-center gap-2 rounded-full border border-accent/50 border-white/10 bg-black/60 px-3 py-1.5 shadow-xl backdrop-blur-md md:px-4 md:py-2'>
            <div className='h-1.5 w-1.5 animate-pulse rounded-full bg-accent shadow-[0_0_8px_currentColor]' />
            <span className='text-[8px] font-black uppercase tracking-widest text-white md:text-[10px]'>
              Active Preview
            </span>
          </div>
        </div>
      </div>

      {/* Configuration Hub (Right) */}
      <div className='relative flex min-h-0 w-[60%] flex-1 flex-col bg-gradient-to-br from-primaryLight/30 to-primaryDark/80 md:w-[55%]'>
        <div className='absolute right-0 top-0 z-30 p-4 md:p-8'>
          <button
            onClick={onClose}
            className='group flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-all hover:bg-white/10 md:h-12 md:w-12'
          >
            <svg
              className='h-4 w-4 transition-transform duration-500 group-hover:rotate-180 md:h-5 md:w-5'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='3'
                d='M6 18L18 6M6 6l12 12'
              />
            </svg>
          </button>
        </div>

        {/* Dynamic Content Area */}
        <div className='no-scrollbar relative h-full flex-1 overflow-y-auto px-6 pb-24 pt-16 md:px-10 md:pb-16 md:pt-20 lg:px-20 lg:pb-12 lg:pt-32'>
          <CreativeConfigPanel
            posterType={posterType}
            setPosterType={setPosterType}
            aspectRatio={aspectRatio}
            setAspectRatio={setAspectRatio}
            quality={quality}
            setQuality={setQuality}
            onGenerate={handleGenerateRequest}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default CreativeStudioModal;
