import React, { useState } from 'react';

interface TrialCompletedContentProps {
  jobData: any;
}

/**
 * Trial Completed Content Component
 * Shows final generated image with download button
 * For trial users, this is the final state (no enhancement)
 */
export const TrialCompletedContent: React.FC<TrialCompletedContentProps> = ({
  jobData,
}) => {
  const [showMobileInfoDrawer, setShowMobileInfoDrawer] = useState(false);

  const imageUrl = jobData?.result?.imageUrl || '';

  const handleDownload = async () => {
    if (!imageUrl) {
      console.error('[TrialCompletedContent] No image URL available');
      return;
    }

    try {
      console.log('[TrialCompletedContent] Starting download:', imageUrl);

      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `poster-${jobData._id}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(blobUrl);

      console.log('[TrialCompletedContent] Download completed');
    } catch (error) {
      console.error('[TrialCompletedContent] Download failed:', error);
    }
  };

  if (!imageUrl) {
    return (
      <div className='flex h-full w-full items-center justify-center p-12'>
        <p className='text-white/60'>No image available</p>
      </div>
    );
  }

  return (
    <>
      {/* --- DESKTOP CONTENT --- */}
      <div className='no-scrollbar hidden flex-1 flex-col space-y-12 overflow-y-auto p-12 md:flex'>
        {/* Desktop Header */}
        <div className='hidden items-start justify-between pb-0 md:flex'>
          <div>
            <h2 className='mb-2 text-4xl font-black uppercase italic tracking-tighter text-white'>
              Your Poster is Ready
            </h2>
            <p className='flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-accent'>
              <span className='h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_#00dfd8]' />
              Generation Complete
            </p>
          </div>
        </div>

        {/* Status Section */}
        <section className='relative'>
          <div className='mb-4 flex items-baseline justify-between border-b border-white/5 pb-4'>
            <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
              STATUS
            </span>
            <div className='text-right'>
              <span className='text-5xl font-black leading-none tracking-tighter text-white'>
                100%
              </span>
            </div>
          </div>
          <div className='flex items-center justify-between'>
            <p className='text-xs font-medium uppercase tracking-widest text-textDim'>
              Rendering Complete
            </p>
          </div>
        </section>

        {/* Parameters Section */}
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
              <span className='text-sm font-bold text-white'>Wishing</span>
            </div>
            <div className='rounded-xl border border-white/5 bg-primaryDark/50 p-4'>
              <span className='mb-1 block text-[9px] font-black uppercase tracking-widest text-white/30'>
                Aspect
              </span>
              <span className='text-sm font-bold text-white'>1:1</span>
            </div>
            <div className='rounded-xl border border-white/5 bg-primaryDark/50 p-4'>
              <span className='mb-1 block text-[9px] font-black uppercase tracking-widest text-white/30'>
                Scale
              </span>
              <span className='text-sm font-bold text-accent'>1X</span>
            </div>
          </div>
        </section>

        {/* Download Button */}
        <div className='relative isolate z-10 pt-4 animate-in slide-in-from-bottom-4'>
          <button
            onClick={handleDownload}
            className='relative z-10 flex w-full items-center justify-center gap-3 overflow-visible rounded-lg border border-white/10 bg-accent py-5 text-xs font-black uppercase tracking-[0.3em] text-primaryDark shadow-[0_0_20px_rgba(0,223,216,0.3)] transition-all duration-100 hover:scale-[1.02] hover:bg-accentHover'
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
                d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'
              />
            </svg>
            <span>Download Poster</span>
          </button>
        </div>
      </div>

      {/* --- MOBILE CONTENT --- */}
      <div className='pointer-events-auto w-full md:hidden'>
        <div className='pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black via-black/80 to-transparent' />
        <div className='relative z-10 space-y-6 p-6'>
          {/* Download Button */}
          <div className='relative isolate flex justify-center pb-4'>
            <button
              onClick={handleDownload}
              className='relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/20 bg-accent text-primaryDark shadow-[0_0_30px_rgba(0,223,216,0.5)] transition-all duration-300 animate-in zoom-in hover:scale-110 active:scale-95'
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
                  strokeWidth='2'
                  d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'
                />
              </svg>
            </button>
          </div>

          {/* Info Button */}
          <div className='flex justify-center'>
            <button
              onClick={() => setShowMobileInfoDrawer(true)}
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
                  d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Immersive Mode Toggle (Eye Icon) */}
        <div className='relative z-50'>
          <button
            title='Toggle Immersive Mode'
            onClick={() => {
              // Handled by left section component
            }}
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

      {/* --- MOBILE INFO DRAWER --- */}
      <div
        className={`ease-[cubic-bezier(0.16,1,0.3,1)] fixed inset-0 z-[60] flex flex-col justify-end transition-all duration-500 md:hidden ${showMobileInfoDrawer ? 'pointer-events-auto' : 'pointer-events-none'}`}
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
          className={`ease-[cubic-bezier(0.16,1,0.3,1)] relative z-10 max-h-[80vh] overflow-y-auto rounded-t-3xl border-t border-white/10 bg-card p-8 transition-transform duration-500 ${
            showMobileInfoDrawer ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <div className='mb-6 flex items-center justify-between'>
            <h3 className='text-xl font-black uppercase tracking-tight text-white'>
              Generation Info
            </h3>
            <button
              onClick={() => setShowMobileInfoDrawer(false)}
              className='flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/60 transition-colors hover:bg-white/10 hover:text-white'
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
                  d='M6 18L18 6M6 6l12 12'
                />
              </svg>
            </button>
          </div>

          <div className='space-y-6'>
            {/* Status */}
            <div>
              <span className='mb-2 block text-xs font-black uppercase tracking-widest text-white/50'>
                Status
              </span>
              <p className='text-sm text-white'>Generation Complete - 100%</p>
            </div>

            {/* Parameters */}
            <div>
              <span className='mb-2 block text-xs font-black uppercase tracking-widest text-white/50'>
                Parameters
              </span>
              <div className='space-y-2'>
                <div className='flex justify-between'>
                  <span className='text-sm text-white/60'>Strategy</span>
                  <span className='text-sm font-bold text-white'>Wishing</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-sm text-white/60'>Aspect</span>
                  <span className='text-sm font-bold text-white'>1:1</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-sm text-white/60'>Scale</span>
                  <span className='text-sm font-bold text-accent'>1X</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

/**
 * Left Section Component - Final Image Preview
 */
interface TrialCompletedLeftSectionProps {
  jobData: any;
}

export const TrialCompletedLeftSection: React.FC<
  TrialCompletedLeftSectionProps
> = ({ jobData }) => {
  const [isImmersiveMode, setIsImmersiveMode] = useState(false);
  const imageUrl = jobData?.result?.imageUrl || '';

  if (!imageUrl) {
    return (
      <div className='flex h-full w-full items-center justify-center'>
        <p className='text-white/60'>No image available</p>
      </div>
    );
  }

  return (
    <>
      {/* Immersive Mode Overlay */}
      {isImmersiveMode && (
        <div className='fixed inset-0 z-[100] flex items-center justify-center bg-black duration-300 animate-in fade-in'>
          <img
            src={imageUrl}
            className='h-full w-full rounded-2xl object-contain p-2'
            alt='Immersive View'
          />
          <button
            onClick={() => setIsImmersiveMode(false)}
            className='absolute bottom-8 right-8 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-2xl backdrop-blur-xl transition-transform hover:bg-black/80 active:scale-90'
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
                d='M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21'
              />
            </svg>
          </button>
        </div>
      )}

      {/* Main Image Display */}
      <div className='relative flex h-full w-full items-center justify-center overflow-hidden bg-black duration-700 animate-in fade-in zoom-in-95'>
        {/* Cinematic Background Layer */}
        <div className='absolute inset-0 z-0'>
          <img
            src={imageUrl}
            className='h-full w-full scale-110 object-cover opacity-60 blur-2xl'
            alt='Ambient background'
          />
          <div className='absolute inset-0 bg-black/30' />
        </div>

        {/* Hero Image Layer */}
        <div className='relative z-10 flex h-full w-full items-center justify-center'>
          <img
            src={imageUrl}
            alt='Generated Result'
            className='h-full w-full rounded-2xl object-contain p-6 drop-shadow-2xl transition-all duration-500 md:p-12'
          />
        </div>

        {/* Desktop Immersive Toggle */}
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
      </div>
    </>
  );
};
