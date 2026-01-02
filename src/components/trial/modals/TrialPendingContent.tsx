import React, { useState } from 'react';

interface TrialPendingContentProps {
  jobData: any;
  onSignupClick: () => void;
  selectedImageIndex: number;
  onImageSelect: (index: number) => void;
  isImmersiveMode: boolean;
  setIsImmersiveMode: (value: boolean) => void;
}

/**
 * Trial Pending Content Component
 * Shows base images with "Upload Your Logo" button that triggers signup
 * Images are visual only (not selectable for trial users)
 */
export const TrialPendingContent: React.FC<TrialPendingContentProps> = ({
  jobData,
  onSignupClick,
  selectedImageIndex,
  onImageSelect,
  isImmersiveMode,
  setIsImmersiveMode,
}) => {
  const [showMobileInfoDrawer, setShowMobileInfoDrawer] = useState(false);

  const baseImages = jobData?.result?.metadata?.baseImages || [];

  return (
    <>
      {/* --- DESKTOP CONTENT --- */}
      <div className='no-scrollbar hidden flex-1 flex-col space-y-12 overflow-y-auto p-12 md:flex'>
        {/* Desktop Header */}
        <div className='hidden items-start justify-between pb-0 md:flex'>
          <div>
            <h2 className='mb-2 text-4xl font-black uppercase italic tracking-tighter text-white'>
              Ready to Continue
            </h2>
            <p className='flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-accent'>
              <span className='h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_#00dfd8]' />
              System Standby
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

        {/* Base Images Section */}
        <section className='pb-4'>
          <div className='mb-6 border-b border-white/5 pb-2'>
            <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
              BASE IMAGES
            </span>
          </div>
          <div className='grid grid-cols-4 gap-3'>
            {baseImages.length > 0
              ? baseImages.map((img: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => onImageSelect(idx)}
                    className={`relative aspect-[4/5] overflow-hidden rounded-lg transition-all duration-300 ${
                      selectedImageIndex === idx
                        ? 'z-10 scale-105 ring-2 ring-accent'
                        : 'opacity-50 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`Generated poster variation ${idx + 1}`}
                      className='h-full w-full object-cover'
                    />
                  </button>
                ))
              : // Fallback skeleton if no images
                [0, 1, 2, 3].map(i => (
                  <div
                    key={i}
                    className='aspect-[4/5] animate-pulse rounded-lg border border-white/5 bg-white/5'
                  />
                ))}
          </div>
          <p className='mt-3 text-[10px] font-medium text-textDim'>
            Select one image to continue.
          </p>
        </section>

        {/* Upload Your Logo Button (Signup Trigger) */}
        <div className='relative isolate z-10 pt-4 animate-in slide-in-from-bottom-4'>
          <button
            onClick={onSignupClick}
            className='relative z-10 flex w-full items-center justify-center gap-3 overflow-visible rounded-lg border border-white/10 bg-accent py-5 text-xs font-black uppercase tracking-[0.3em] text-primaryDark shadow-[0_0_20px_rgba(0,223,216,0.3)] transition-all duration-100 hover:scale-[1.02] hover:bg-accentHover'
          >
            <svg className='h-6 w-6' viewBox='0 0 24 24' fill='currentColor'>
              <path d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z' />
            </svg>
            <span>Upload Your Logo</span>
          </button>
        </div>
      </div>

      {/* --- MOBILE CONTENT --- */}
      {!isImmersiveMode && (
        <div className='pointer-events-auto w-full md:hidden'>
          <div className='pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black via-black/80 to-transparent' />
          <div className='relative z-10 space-y-6 p-6'>
            <div className='pt-2 text-center'>
              <p className='inline-block rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white/80 shadow-lg backdrop-blur-md'>
                Select one image to continue
              </p>
            </div>
            <div className='no-scrollbar flex justify-center gap-3 overflow-x-auto pb-2'>
              {baseImages.length > 0
                ? baseImages.map((img: any, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => onImageSelect(idx)}
                      className={`h-18 relative w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 transition-all duration-300 ${
                        selectedImageIndex === idx
                          ? 'z-10 scale-110 opacity-100'
                          : 'scale-90 opacity-60'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={`Poster variation ${idx + 1}`}
                        className='h-full w-full object-cover'
                      />
                    </button>
                  ))
                : // Fallback skeleton
                  [0, 1, 2, 3].map(i => (
                    <div
                      key={i}
                      className='h-18 w-14 shrink-0 animate-pulse rounded-lg border border-white/10 bg-white/5'
                    />
                  ))}
            </div>
            <div className='relative isolate flex justify-center pb-4'>
              <button
                onClick={onSignupClick}
                className='relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/20 bg-accent text-primaryDark shadow-[0_0_30px_rgba(0,223,216,0.5)] transition-all duration-300 animate-in zoom-in hover:scale-110 active:scale-95'
              >
                <svg
                  className='h-8 w-8'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <path d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z' />
                </svg>
              </button>
            </div>
          </div>

          {/* Immersive Mode Toggle (Eye Icon) */}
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
      </div>
    </>
  );
};

/**
 * Left Section Component - Base Image Preview
 */
interface TrialPendingLeftSectionProps {
  jobData: any;
  selectedImageIndex: number;
  onImageSelect: (index: number) => void;
  isImmersiveMode: boolean;
  setIsImmersiveMode: (value: boolean) => void;
}

export const TrialPendingLeftSection: React.FC<
  TrialPendingLeftSectionProps
> = ({ jobData, selectedImageIndex, isImmersiveMode, setIsImmersiveMode }) => {
  const baseImages = jobData?.result?.metadata?.baseImages || [];

  if (baseImages.length === 0) {
    return (
      <div className='flex h-full w-full items-center justify-center'>
        <p className='text-white/60'>No images available</p>
      </div>
    );
  }

  return (
    <>
      {/* Main Image Display */}
      <div className='relative flex h-full w-full items-center justify-center overflow-hidden bg-black duration-700 animate-in fade-in zoom-in-95'>
        {/* Cinematic Background Layer */}
        <div className='absolute inset-0 z-0'>
          <img
            key={`bg-${selectedImageIndex}`}
            src={baseImages[selectedImageIndex].url}
            className='h-full w-full scale-110 object-cover opacity-60 blur-2xl'
            alt='Ambient background'
          />
          <div className='absolute inset-0 bg-black/30' />
        </div>

        {/* Hero Image Layer */}
        <div className='relative z-10 flex h-full w-full items-center justify-center'>
          <img
            src={baseImages[selectedImageIndex].url}
            alt='Generated Result'
            className='h-full w-full rounded-2xl object-contain p-6 drop-shadow-2xl transition-all duration-500 md:p-12'
          />
        </div>

        {/* Desktop Immersive Toggle */}
        {!isImmersiveMode && (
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
        )}
      </div>
    </>
  );
};
