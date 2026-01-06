import React, { useEffect, useState } from 'react';
import { BackgroundGradientAnimation } from '../ui/background-gradient-animation';

type PosterType = 'Wishing' | 'Awareness' | 'CTA';

interface ProcessingModalProps {
  jobId: string;
  templateName: string;
  templateImageUrl: string;
  posterType: string;
  aspectRatio: string;
  quality: number;
  brandName?: string;
  onClose?: () => void;
  jobStatus?: 'processing' | 'pending' | 'completed' | 'failed';
  baseImages?: string[];
  onEnhance?: (imageUrl: string) => void;
  mode?: 'generation' | 'enhancement';
  isFailed?: boolean;
  errorMessage?: string;
}

// Time estimates based on quality (in seconds)
const QUALITY_TIME_ESTIMATES: Record<number, number> = {
  0.5: 60, // 1 minute
  1: 120, // 2 minutes
  2: 180, // 3 minutes
};

const SYSTEM_STEPS_GEN = [
  'Analyzing Geometry',
  'Neural Synthesis',
  'Color Grading',
  'Refining Details',
  'Final Polish',
];

const SYSTEM_STEPS_ENHANCE = [
  'Upscaling Resolution',
  'Denoising Texture',
  'Enhancing Lighting',
  'Brand Calibration',
  'Finalizing Output',
];

export const ProcessingModal: React.FC<ProcessingModalProps> = ({
  jobId,
  templateName: _templateName,
  templateImageUrl,
  posterType,
  aspectRatio,
  quality,
  brandName: _brandName = 'TealPoster Studio',
  onClose,
  jobStatus = 'processing',
  baseImages = [],
  onEnhance,
  mode = 'generation',
  isFailed = false,
  errorMessage: _errorMessage,
}) => {
  const config = {
    posterType: posterType as PosterType,
    aspectRatio,
    quality,
  };

  const errorMsg = null;
  const onClearError = () => {};

  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showMobileInfoDrawer, setShowMobileInfoDrawer] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Immersive Mode State (Mobile)
  const [isImmersiveMode, setIsImmersiveMode] = useState(false);

  // Animation State for Enhance Button
  const [isExploding, setIsExploding] = useState(false);
  const [particles, setParticles] = useState<
    { id: number; style: React.CSSProperties }[]
  >([]);

  // Initialize particles for the Stardust effect
  useEffect(() => {
    const newParticles = Array.from({ length: 32 }).map((_, i) => {
      const angle = i * (360 / 32) + (Math.random() * 30 - 15);
      const distance = 160 + Math.random() * 180;
      const size = 2 + Math.random() * 4;
      const tx = Math.cos((angle * Math.PI) / 180) * distance;
      const ty = Math.sin((angle * Math.PI) / 180) * distance;

      // TEAL COLOR PALETTE
      const colors = ['#00dfd8', '#33fff9', '#008080', '#ffffff'];
      const selectedColor = colors[Math.floor(Math.random() * colors.length)];

      return {
        id: i,
        style: {
          '--tx': `${tx}px`,
          '--ty': `${ty}px`,
          width: `${size}px`,
          height: `${size}px`,
          left: '50%',
          top: '50%',
          backgroundColor: selectedColor,
          borderRadius: Math.random() > 0.5 ? '50%' : '1px',
          boxShadow: `0 0 8px ${selectedColor}`,
          animationDelay: '0s',
        } as React.CSSProperties,
      };
    });
    setParticles(newParticles);
  }, []);

  // Monitor Error State to Reset Button
  useEffect(() => {
    // If an error exists and we are currently loading (exploding), reset the button state.
    if (errorMsg && isExploding) {
      setIsExploding(false);
    }
  }, [errorMsg, isExploding]);

  // Determine steps based on mode
  const stepsList =
    mode === 'enhancement' ? SYSTEM_STEPS_ENHANCE : SYSTEM_STEPS_GEN;

  // Progress Logic based on quality time estimate
  useEffect(() => {
    // Don't run normal progress if job is pending
    if (jobStatus === 'pending') return;

    const estimatedTime = QUALITY_TIME_ESTIMATES[quality] || 120; // Default 2 minutes
    const intervalTime = 100; // Update every 100ms
    const totalSteps = (estimatedTime * 1000) / intervalTime;

    let currentStep = 0;

    const timer = setInterval(() => {
      if (isPaused) return; // Don't increment if paused

      currentStep++;
      let newProgress = (currentStep / totalSteps) * 100;

      // Cap at 95% if still processing
      if (jobStatus === 'processing' && newProgress >= 95) {
        newProgress = 95;
        setIsPaused(true); // Pause at 95%
      } else {
        newProgress = Math.min(newProgress, 100);
      }

      setProgress(newProgress);

      const logStage = Math.floor((newProgress / 100) * (stepsList.length - 1));
      setStepIndex(logStage);
    }, intervalTime);

    return () => clearInterval(timer);
  }, [quality, isPaused, jobStatus, stepsList.length]);

  // Handle job status changes - Show immediately for static states
  useEffect(() => {
    // If failed, skip animation and show error immediately
    if (isFailed) {
      console.log('[PROCESSING MODAL] Job failed - showing error immediately');
      setProgress(100);
      setIsComplete(true);
      setIsPaused(true);
      // Don't set any images for failed state
      return;
    }

    // If pending, show immediately (no animation needed - user needs to select an image)
    if (jobStatus === 'pending') {
      console.log('[PROCESSING MODAL] Status is pending - showing immediately');
      setProgress(100);
      setIsPaused(true);
      setIsComplete(true);

      if (baseImages && baseImages.length > 0) {
        console.log(
          '[PROCESSING MODAL] Setting base images:',
          baseImages.length
        );
        setGeneratedImages(baseImages);
      } else {
        console.log('[PROCESSING MODAL] No base images - showing placeholder');
        setGeneratedImages([]);
      }
      return;
    }

    // If completed (enhancement mode), show immediately (final result ready)
    if (jobStatus === 'completed' && mode === 'enhancement') {
      console.log(
        '[PROCESSING MODAL] Enhancement completed - showing immediately'
      );
      setProgress(100);
      setIsPaused(true);
      setIsComplete(true);

      if (templateImageUrl) {
        console.log(
          '[PROCESSING MODAL] Setting final enhanced image:',
          templateImageUrl
        );
        setGeneratedImages([templateImageUrl]);
      }
      return;
    }
  }, [jobStatus, baseImages, mode, templateImageUrl, isFailed]);

  const handleDownload = async () => {
    if (isDownloading) return;

    try {
      setIsDownloading(true);

      // Direct download from the image URL
      const imageUrl = templateImageUrl;

      // Fetch the image as a blob to trigger download
      const response = await fetch(imageUrl);

      if (!response.ok) {
        throw new Error('Failed to fetch image');
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      // Create a temporary anchor element to trigger download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `poster-${jobId}-${Date.now()}.png`;

      // Append to body, click, and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the blob URL
      setTimeout(() => URL.revokeObjectURL(blobUrl), 100);

      console.log('[PROCESSING MODAL] Download initiated successfully');
    } catch (error) {
      console.error('[PROCESSING MODAL] Download failed:', error);
      alert('Failed to download poster. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleEnhanceClick = async (url: string) => {
    if (isExploding) return; // Prevent double clicks

    // CRITICAL FIX: Clear any existing error state immediately upon retry.
    // This prevents the useEffect above from seeing an old 'errorMsg' and cancelling the animation.
    if (onClearError) onClearError();

    setIsExploding(true);

    try {
      // Delay action to let animation play
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (onEnhance) {
        await onEnhance(url);
      }
    } catch (error) {
      // Reset button state on error
      console.error('[PROCESSING MODAL] Enhancement failed:', error);
      setIsExploding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-primaryDark font-['Plus_Jakarta_Sans'] text-white duration-500 animate-in fade-in md:flex-row">
      <style>{`
        @keyframes particle-explode {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          20% { opacity: 1; }
          100% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0); opacity: 0; }
        }
        @keyframes button-flash {
            0% { background-color: #00dfd8; box-shadow: 0 0 0 rgba(255,255,255,0); }
            10% { background-color: #ffffff; box-shadow: 0 0 50px rgba(255,255,255,0.8); }
            100% { background-color: #00dfd8; box-shadow: 0 0 0 rgba(255,255,255,0); }
        }
      `}</style>

      {/* --- MOBILE IMMERSIVE MODE OVERLAY (Z-Index 100 covers EVERYTHING) --- */}
      {isImmersiveMode && generatedImages.length > 0 && (
        <div className='fixed inset-0 z-[100] flex items-center justify-center bg-black duration-300 animate-in fade-in'>
          {/* The Hero Image (Full Screen) */}
          <img
            src={generatedImages[selectedImageIndex]}
            className='h-full w-full rounded-2xl object-contain p-2'
            alt='Immersive View'
          />

          {/* Exit Immersive Mode Button */}
          <button
            onClick={() => setIsImmersiveMode(!isImmersiveMode)}
            className='absolute bottom-8 right-8 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-2xl backdrop-blur-xl transition-transform hover:bg-black/80 active:scale-90'
          >
            {/* Eye Slash Icon */}
            <svg
              className='h-5 w-5'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='2'
                d='M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21'
              />
            </svg>
          </button>
        </div>
      )}

      {/* --- VISUALIZER / HERO SECTION --- */}
      <div
        className={`group absolute relative inset-0 z-0 h-full w-full overflow-hidden transition-all duration-700 md:h-full md:w-[40%] md:border-r md:border-white/5`}
      >
        {/* Background Base */}
        <div className='absolute inset-0 bg-[#0f1716]' />

        {/* Ambient Glow */}
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_#1a2423_0%,_#050a09_100%)] opacity-50' />

        {/* Mobile: Close Button (Fixed to screen top-right) */}
        {onClose && (
          <button
            onClick={onClose}
            className='fixed right-4 top-4 z-[60] flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-transform active:scale-90 md:hidden'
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
                strokeWidth='2.5'
                d='M6 18L18 6M6 6l12 12'
              />
            </svg>
          </button>
        )}

        {/* The Content Container */}
        <div className='relative z-10 flex h-full w-full items-center justify-center p-0'>
          {/* 1. FLUID ANIMATION (While Processing) */}
          {!isComplete && (
            <div className='absolute inset-0 h-full w-full'>
              <div className='animate-fill-disperse absolute inset-0 z-0'>
                <BackgroundGradientAnimation
                  gradientBackgroundStart='15, 23, 22'
                  gradientBackgroundEnd='5, 10, 10'
                  firstColor='0, 223, 216' // Cyan (Accent)
                  secondColor='79, 70, 229' // Indigo
                  thirdColor='59, 130, 246' // Blue
                  fourthColor='168, 85, 247' // Purple
                  fifthColor='0, 223, 216' // Cyan
                  pointerColor='0, 223, 216'
                  size='80%'
                  blendingValue='hard-light'
                  interactive={true}
                  containerClassName='w-full h-full opacity-80'
                />
              </div>
              {/* Text Overlay */}
              <div className='pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center p-6'>
                <h3 className='animate-pulse text-center text-3xl font-black uppercase italic tracking-tighter text-white drop-shadow-lg md:text-3xl'>
                  {mode === 'enhancement'
                    ? 'Adding Final\nTouch'
                    : 'Generating\nVisuals'}
                </h3>
              </div>
            </div>
          )}

          {/* 2. RESULT IMAGE (Complete) */}
          {isComplete && (
            <div className='relative flex h-full w-full items-center justify-center overflow-hidden bg-black duration-700 animate-in fade-in zoom-in-95'>
              {generatedImages.length > 0 ? (
                <>
                  {/* CINEMATIC BACKGROUND LAYER */}
                  <div className='absolute inset-0 z-0'>
                    <img
                      key={`bg-${selectedImageIndex}`}
                      src={generatedImages[selectedImageIndex]}
                      className='h-full w-full scale-110 object-cover opacity-60 blur-2xl'
                      alt='Ambient background'
                    />
                    <div className='absolute inset-0 bg-black/30' />
                  </div>

                  {/* HERO IMAGE LAYER */}
                  <div className='relative z-10 flex h-full w-full items-center justify-center'>
                    <img
                      src={generatedImages[selectedImageIndex]}
                      alt='Generated Result'
                      className={`h-full w-full rounded-2xl object-contain drop-shadow-2xl transition-all duration-500 ${
                        mode === 'generation' ? 'p-6 md:p-12' : 'p-0 md:p-12'
                      } `}
                    />
                  </div>

                  {/* DESKTOP IMMERSIVE TOGGLE (Visible only on desktop, bottom-right) */}
                  <div className='absolute bottom-8 right-8 z-30 hidden md:block'>
                    <button
                      onClick={() => setIsImmersiveMode(true)}
                      className='flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 backdrop-blur-md transition-transform hover:bg-black/60 hover:text-white active:scale-90'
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
                          strokeWidth='2'
                          d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                        />
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth='2'
                          d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
                        />
                      </svg>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* NO IMAGES PLACEHOLDER */}
                  <div className='relative z-10 flex h-full w-full flex-col items-center justify-center p-12'>
                    {/* Large Image Icon */}
                    <div className='mb-6 flex h-32 w-32 items-center justify-center rounded-full border-2 border-white/10 bg-white/5 backdrop-blur-md'>
                      <svg
                        className='h-16 w-16 text-white/40'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth='1.5'
                          d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                        />
                      </svg>
                    </div>

                    {/* Error Badge */}
                    <div className='rounded-xl border border-red-500/30 bg-red-500/10 px-6 py-3 backdrop-blur-md'>
                      <p className='text-sm font-bold uppercase tracking-widest text-red-400'>
                        Poster Not Available
                      </p>
                    </div>

                    <p className='mt-4 max-w-md text-center text-xs text-white/40'>
                      The generation completed but no images were returned.
                      Please try again.
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* --- CONTROLS SECTION --- */}
      <div
        className={`absolute bottom-0 z-20 flex w-full flex-col transition-all duration-500 md:relative md:h-full md:w-[60%] md:justify-start md:bg-gradient-to-br md:from-[#131d1c] md:to-[#0a100f] ${
          isComplete
            ? 'pointer-events-none h-auto bg-transparent md:pointer-events-auto'
            : 'pointer-events-auto h-auto md:h-full'
        } `}
      >
        {/* --- DESKTOP HEADER --- */}
        <div className='hidden items-start justify-between p-12 pb-0 md:flex'>
          <div>
            <h2 className='mb-2 text-4xl font-black uppercase italic tracking-tighter text-white'>
              {isComplete
                ? mode === 'enhancement'
                  ? 'Production Ready'
                  : 'Ready to Continue'
                : 'Processing Job'}
            </h2>
            <p
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] ${isFailed ? 'text-red-400' : 'text-accent'}`}
            >
              {isComplete ? (
                <>
                  <span
                    className={`h-2 w-2 rounded-full ${isFailed ? 'bg-red-400 shadow-[0_0_8px_#ff0000]' : 'bg-accent shadow-[0_0_8px_#00dfd8]'}`}
                  />
                  {isFailed
                    ? 'Generation Failed'
                    : mode === 'enhancement'
                      ? 'Enhancement Complete'
                      : 'System Standby'}
                </>
              ) : (
                <>
                  <span className='h-2 w-2 animate-pulse rounded-full bg-white' />
                  ID: {jobId}
                </>
              )}
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className='flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-all hover:bg-white/10'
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
                  strokeWidth='3'
                  d='M6 18L18 6M6 6l12 12'
                />
              </svg>
            </button>
          )}
        </div>

        {/* --- DESKTOP CONTENT --- */}
        <div className='no-scrollbar hidden flex-1 flex-col space-y-12 overflow-y-auto p-12 md:flex'>
          {/* Status Section - Hidden for failed jobs */}
          {!isFailed && (
            <section className='relative'>
              <div className='mb-4 flex items-baseline justify-between border-b border-white/5 pb-4'>
                <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
                  STATUS
                </span>
                <div className='text-right'>
                  <span className='text-5xl font-black leading-none tracking-tighter text-white'>
                    {Math.floor(progress)}%
                  </span>
                </div>
              </div>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-medium uppercase tracking-widest text-textDim'>
                  {isComplete ? 'Rendering Complete' : stepsList[stepIndex]}...
                </p>
                {!isComplete && (
                  <div className='h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-accent' />
                )}
              </div>
            </section>
          )}

          {/* GENERATION MODE: Show Thumbnails and Parameters */}
          {mode === 'generation' && (
            <>
              <section>
                <div className='mb-6 border-b border-white/5 pb-2'>
                  <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
                    PARAMETERS
                  </span>
                </div>
                <div className='grid grid-cols-3 gap-4'>
                  <div className='rounded-xl border border-white/5 bg-primaryDark/50 p-4'>
                    <span className='mb-1 block text-[9px] font-black uppercase tracking-widest text-white/30'>
                      Strategy
                    </span>
                    <span className='text-sm font-bold text-white'>
                      {config.posterType}
                    </span>
                  </div>
                  <div className='rounded-xl border border-white/5 bg-primaryDark/50 p-4'>
                    <span className='mb-1 block text-[9px] font-black uppercase tracking-widest text-white/30'>
                      Aspect
                    </span>
                    <span className='text-sm font-bold text-white'>
                      {config.aspectRatio}
                    </span>
                  </div>
                  <div className='rounded-xl border border-white/5 bg-primaryDark/50 p-4'>
                    <span className='mb-1 block text-[9px] font-black uppercase tracking-widest text-white/30'>
                      Scale
                    </span>
                    <span className='text-sm font-bold text-accent'>
                      {config.quality}X
                    </span>
                  </div>
                </div>
              </section>

              <section className='pb-4'>
                <div className='mb-6 border-b border-white/5 pb-2'>
                  <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
                    BASE IMAGES
                  </span>
                </div>
                <div className='grid grid-cols-4 gap-3'>
                  {isComplete
                    ? generatedImages.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedImageIndex(idx)}
                          className={`relative aspect-[4/5] overflow-hidden rounded-lg transition-all duration-300 ${
                            selectedImageIndex === idx
                              ? 'z-10 scale-105 ring-2 ring-accent'
                              : 'opacity-50 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={img}
                            alt={`Generated poster variation ${idx + 1}`}
                            className='h-full w-full object-cover'
                          />
                        </button>
                      ))
                    : [0, 1, 2, 3].map(i => (
                        <div
                          key={i}
                          className='aspect-[4/5] animate-pulse rounded-lg border border-white/5 bg-white/5'
                          style={{ animationDelay: `${i * 0.1}s` }}
                        />
                      ))}
                </div>
                {isComplete && (
                  <p className='mt-3 text-[10px] font-medium text-textDim'>
                    Select one image to continue.
                  </p>
                )}
              </section>

              {isComplete && (
                <div className='relative isolate z-10 pt-4 animate-in slide-in-from-bottom-4'>
                  {/* Particles Effect Layer (BEHIND BUTTON: z-[-1]) */}
                  {isExploding &&
                    particles.map(p => (
                      <div
                        key={p.id}
                        className='pointer-events-none absolute left-1/2 top-1/2 z-[-1]'
                        style={{
                          ...p.style,
                          transform: 'translate(-50%, -50%)', // Centered initial
                          // MODIFIED ANIMATION TIMING: Slower (2s)
                          animation: `particle-explode 2s cubic-bezier(0.1, 0.9, 0.2, 1) forwards`,
                        }}
                      />
                    ))}

                  <button
                    onClick={() =>
                      handleEnhanceClick(generatedImages[selectedImageIndex])
                    }
                    disabled={isExploding}
                    className={`relative z-10 flex w-full items-center justify-center gap-3 overflow-visible rounded-lg border border-white/10 bg-accent py-5 text-xs font-black uppercase tracking-[0.3em] text-primaryDark transition-all duration-100 ${
                      isExploding
                        ? 'animate-[button-flash_0.3s_ease-out] cursor-not-allowed'
                        : 'shadow-[0_0_20px_rgba(0,223,216,0.3)] hover:scale-[1.02] hover:bg-accentHover'
                    } `}
                  >
                    {/* NEW ICON: Constellation Cluster */}
                    <svg
                      className={`h-6 w-6 transition-transform duration-700 ${
                        isExploding ? 'rotate-180 scale-50 opacity-0' : ''
                      }`}
                      viewBox='0 0 24 24'
                      fill='currentColor'
                    >
                      <path d='M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z' />
                      <path d='M18.5 3L19.5 6L22.5 7L19.5 8L18.5 11L17.5 8L14.5 7L17.5 6L18.5 3Z' />
                      <path d='M5.5 15L6.5 18L9.5 19L6.5 20L5.5 23L4.5 20L1.5 19L4.5 18L5.5 15Z' />
                    </svg>

                    <span
                      className={`transition-opacity duration-300 ${
                        isExploding ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      CONTINUE
                    </span>

                    {isExploding && (
                      <span className='absolute inset-0 flex animate-pulse items-center justify-center font-black tracking-widest text-primaryDark'>
                        INITIATING
                      </span>
                    )}
                  </button>
                </div>
              )}
            </>
          )}

          {/* ENHANCEMENT MODE: Show Details and Download */}
          {mode === 'enhancement' && isComplete && (
            <div className='space-y-12 duration-700 animate-in fade-in slide-in-from-bottom-8'>
              {/* Final Details */}
              <section>
                <div className='mb-6 border-b border-white/5 pb-2'>
                  <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
                    POSTER DNA
                  </span>
                </div>
                <div className='space-y-4'>
                  <div className='flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-4'>
                    <span className='text-xs uppercase tracking-widest text-textDim'>
                      Format
                    </span>
                    <span className='text-sm font-bold text-white'>
                      {config.aspectRatio} / {config.posterType}
                    </span>
                  </div>
                  <div className='flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-4'>
                    <span className='text-xs uppercase tracking-widest text-textDim'>
                      Resolution
                    </span>
                    <span className='text-sm font-bold text-accent'>
                      UHD 8K (Enhanced)
                    </span>
                  </div>
                  {/* TODO: Fix brand profile name display - currently showing "Unknown Brand" */}
                  {/* <div className='flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-4'>
                    <span className='text-xs uppercase tracking-widest text-textDim'>
                      Brand Profile
                    </span>
                    <span className='text-sm font-bold text-white'>
                      {brandName}
                    </span>
                  </div> */}
                </div>
              </section>

              {/* Download Button - Hidden for failed status */}
              {!isFailed && (
                <div className='pt-4'>
                  <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className='flex w-full items-center justify-center gap-3 rounded-lg bg-white py-6 text-sm font-black uppercase tracking-[0.3em] text-primaryDark shadow-2xl transition-all duration-300 hover:scale-[1.02] hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50'
                  >
                    {isDownloading ? (
                      <>
                        <div className='h-5 w-5 animate-spin rounded-full border-2 border-primaryDark border-t-transparent' />
                        Downloading...
                      </>
                    ) : (
                      <>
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
                            d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'
                          />
                        </svg>
                        Download Poster
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Error Message for Failed Status */}
              {isFailed && (
                <div className='pt-4'>
                  <div className='rounded-xl border border-red-500/30 bg-red-500/10 p-6 backdrop-blur-md'>
                    <div className='flex items-center gap-3'>
                      <svg
                        className='h-6 w-6 text-red-400'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth='2'
                          d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
                        />
                      </svg>
                      <div>
                        <p className='text-sm font-bold uppercase tracking-widest text-red-400'>
                          Generation Failed
                        </p>
                        <p className='mt-1 text-xs text-white/60'>
                          Oops! Something went wrong from our side
                        </p>
                        <p className='mt-2 text-xs font-medium text-green-400'>
                          ✓ Reserved credits have been released
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* --- MOBILE OVERLAY CONTENT --- */}

        {/* Mobile: Processing State Overlay - Hidden for failed jobs */}
        {!isComplete && !isFailed && (
          <div className='pointer-events-auto w-full bg-gradient-to-t from-black/90 to-transparent p-6 pt-20 md:hidden'>
            <div className='mb-2 flex items-end justify-between'>
              <span className='text-xs font-black uppercase tracking-widest text-white'>
                Processing...
              </span>
              <span className='text-4xl font-black text-white'>
                {Math.floor(progress)}%
              </span>
            </div>
            <div className='h-1 w-full overflow-hidden rounded-full bg-white/10'>
              <div
                className='h-full bg-accent transition-all duration-300'
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className='mt-2 truncate font-mono text-[10px] text-white/50'>
              {stepsList[stepIndex]}
            </p>
          </div>
        )}

        {/* Mobile: Generation Complete */}
        {isComplete && mode === 'generation' && (
          <div className='pointer-events-auto w-full md:hidden'>
            <div className='pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black via-black/80 to-transparent' />
            <div className='relative z-10 space-y-6 p-6'>
              <div className='pt-2 text-center'>
                <p className='inline-block rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white/80 shadow-lg backdrop-blur-md'>
                  Select one image to continue
                </p>
              </div>
              <div className='no-scrollbar flex justify-center gap-3 overflow-x-auto pb-2'>
                {generatedImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`h-18 relative w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 transition-all duration-300 ${
                      selectedImageIndex === idx
                        ? 'z-10 scale-110 opacity-100'
                        : 'scale-90 opacity-60'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Poster variation ${idx + 1}`}
                      className='h-full w-full object-cover'
                    />
                  </button>
                ))}
              </div>
              <div className='relative isolate flex justify-center pb-4'>
                {/* Particles Effect Layer for MOBILE (BEHIND BUTTON) */}
                {isExploding &&
                  particles.map(p => (
                    <div
                      key={`mobile-${p.id}`}
                      className='pointer-events-none absolute left-1/2 top-1/2 z-[-1]'
                      style={{
                        ...p.style,
                        transform: 'translate(-50%, -50%)',
                        // MODIFIED ANIMATION TIMING for Mobile too: Slower (2s)
                        animation: `particle-explode 2s cubic-bezier(0.1, 0.9, 0.2, 1) forwards`,
                      }}
                    />
                  ))}
                <button
                  onClick={() =>
                    handleEnhanceClick(generatedImages[selectedImageIndex])
                  }
                  disabled={isExploding}
                  className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/20 bg-accent text-primaryDark shadow-[0_0_30px_rgba(0,223,216,0.5)] transition-all duration-300 animate-in zoom-in ${
                    isExploding
                      ? 'scale-95 animate-[button-flash_0.3s_ease-out] cursor-not-allowed'
                      : 'hover:scale-110 active:scale-95'
                  }`}
                >
                  {/* Updated Mobile Icon: Constellation Cluster */}
                  <svg
                    className={`h-8 w-8 transition-opacity duration-300 ${
                      isExploding ? 'opacity-0' : 'opacity-100'
                    }`}
                    viewBox='0 0 24 24'
                    fill='currentColor'
                  >
                    <path d='M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z' />
                    <path d='M18.5 3L19.5 6L22.5 7L19.5 8L18.5 11L17.5 8L14.5 7L17.5 6L18.5 3Z' />
                    <path d='M5.5 15L6.5 18L9.5 19L6.5 20L5.5 23L4.5 20L1.5 19L4.5 18L5.5 15Z' />
                  </svg>

                  {/* Mobile Loading Spinner */}
                  {isExploding && (
                    <div className='absolute inset-0 flex items-center justify-center'>
                      <div className='h-6 w-6 animate-spin rounded-full border-2 border-primaryDark border-t-transparent' />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Immersive Mode Toggle (Eye Icon) - Positioned above controls (visually bottom-right of image) */}
            <div className='relative z-50'>
              <button
                title='Toggle Immersive Mode'
                onClick={() => setIsImmersiveMode(true)}
                className='absolute bottom-8 right-8 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white/80 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-md transition-transform hover:bg-black/80 hover:text-white active:scale-90'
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
                    strokeWidth='2'
                    d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                  />
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='2'
                    d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Mobile: Enhancement Complete */}
        {isComplete && mode === 'enhancement' && (
          <div className='pointer-events-auto w-full md:hidden'>
            {/* Immersive Mode Toggle (Eye Icon) - Same position for final state */}
            <div className='relative z-50'>
              <button
                onClick={() => setIsImmersiveMode(true)}
                className='absolute -top-16 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white/80 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-md transition-transform hover:bg-black/80 hover:text-white active:scale-90'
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
                    strokeWidth='2'
                    d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                  />
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='2'
                    d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
                  />
                </svg>
              </button>
            </div>

            <div className='pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black via-black/90 to-transparent' />

            <div className='relative z-10 flex items-center justify-between gap-4 px-6 py-8'>
              <button
                onClick={() => setShowMobileInfoDrawer(true)}
                className='flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white backdrop-blur-md transition-transform active:scale-90'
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
                    strokeWidth='2'
                    d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                  />
                </svg>
              </button>

              {/* Download Button - Hidden for failed status */}
              {!isFailed && (
                <button
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className='flex h-14 flex-1 items-center justify-center rounded-full bg-accent text-xs font-black uppercase tracking-widest text-primaryDark shadow-[0_0_25px_rgba(0,223,216,0.3)] transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-50'
                >
                  {isDownloading ? (
                    <>
                      <div className='mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primaryDark border-t-transparent' />
                      Downloading...
                    </>
                  ) : (
                    'Download'
                  )}
                </button>
              )}

              {/* Error Badge for Failed Status */}
              {isFailed && (
                <div className='flex h-14 flex-1 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-xs font-black uppercase tracking-widest text-red-400 backdrop-blur-md'>
                  Generation Failed
                </div>
              )}

              {/* <div className='flex gap-3'>
                <button className='flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white backdrop-blur-md transition-transform active:scale-90'>
                  <svg
                    className='h-6 w-6'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth='2'
                      d='M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z'
                    />
                  </svg>
                </button>
                <button className='flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white backdrop-blur-md transition-transform active:scale-90'>
                  <svg
                    className='h-6 w-6'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth='2'
                      d='M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z'
                    />
                  </svg>
                </button>
              </div> */}
            </div>
          </div>
        )}
      </div>

      {/* --- MOBILE INFO DRAWER --- */}
      <div
        className={`ease-[cubic-bezier(0.16,1,0.3,1)] fixed inset-0 z-[60] flex flex-col justify-end transition-all duration-500 md:hidden ${showMobileInfoDrawer ? 'pointer-events-auto' : 'pointer-events-none'} `}
      >
        <div
          role='button'
          tabIndex={0}
          className={`absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500 ${
            showMobileInfoDrawer ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setShowMobileInfoDrawer(false)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setShowMobileInfoDrawer(false);
            }
          }}
        />

        <div
          className={`relative flex h-[60vh] w-full flex-col overflow-hidden rounded-t-[2.5rem] border-t border-white/10 bg-gradient-to-b from-[#1a2423] to-black transition-transform duration-500 ${showMobileInfoDrawer ? 'translate-y-0' : 'translate-y-full'} `}
        >
          <div className='flex items-center justify-between border-b border-white/5 px-8 py-6'>
            <div className='absolute left-1/2 top-3 h-1 w-12 -translate-x-1/2 rounded-full bg-white/10' />
            <div>
              <h3 className='text-xl font-black uppercase italic tracking-tighter text-white'>
                Poster DNA
              </h3>
            </div>
            <button
              title='Close'
              onClick={() => setShowMobileInfoDrawer(false)}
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

          <div className='flex-1 space-y-6 overflow-y-auto px-8 py-8'>
            <div className='space-y-4'>
              {/* Error Message for Failed Status */}
              {isFailed && (
                <div className='rounded-xl border border-red-500/30 bg-red-500/10 p-4 backdrop-blur-md'>
                  <div className='flex items-center gap-3'>
                    <svg
                      className='h-5 w-5 text-red-400'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
                      />
                    </svg>
                    <div>
                      <p className='text-xs font-bold uppercase tracking-widest text-red-400'>
                        Generation Failed
                      </p>
                      <p className='mt-1 text-[10px] text-white/60'>
                        Oops! Something went wrong from our side
                      </p>
                      <p className='mt-2 text-[10px] font-medium text-green-400'>
                        ✓ Reserved credits have been released
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className='rounded-xl border border-white/5 bg-black/40 p-4'>
                <span className='mb-1 block text-[10px] uppercase tracking-widest text-accent'>
                  Configuration
                </span>
                <span className='block text-lg font-bold text-white'>
                  {config.posterType} Strategy
                </span>
                <span className='text-xs text-white/50'>
                  {config.aspectRatio} Aspect Ratio
                </span>
              </div>

              {/* TODO: Fix brand profile name display - currently showing "Unknown Brand" */}
              {/* <div className='rounded-xl border border-white/5 bg-black/40 p-4'>
                <span className='mb-1 block text-[10px] uppercase tracking-widest text-accent'>
                  Brand Profile
                </span>
                <span className='block text-lg font-bold text-white'>
                  {brandName}
                </span>
                <span className='text-xs text-white/50'>
                  Verified Professional Account
                </span>
              </div> */}

              <div className='rounded-xl border border-white/5 bg-black/40 p-4'>
                <span className='mb-1 block text-[10px] uppercase tracking-widest text-accent'>
                  Render Engine
                </span>
                <span className='block text-lg font-bold text-white'>
                  UHD 8K Neural Core
                </span>
                <span className='text-xs text-white/50'>
                  Quality Multiplier: {config.quality}X
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingModal;
