import React from 'react';
import type { PosterType } from '../../types/modal';
import {
  POSTER_TYPE_INFO,
  ASPECT_RATIOS,
  QUALITY_OPTIONS,
} from '../../constants/modal';

interface Props {
  posterType: PosterType;
  setPosterType: (type: PosterType) => void;
  aspectRatio: string;
  setAspectRatio: (ratio: string) => void;
  quality: number;
  setQuality: (q: number) => void;
  onGenerate: () => void;
  isSubmitting: boolean;
}

const CreativeConfigPanel: React.FC<Props> = ({
  posterType,
  setPosterType,
  aspectRatio,
  setAspectRatio,
  quality,
  setQuality,
  onGenerate,
  isSubmitting,
}) => {
  const getAspectRatioDetails = (value: string) => {
    switch (value) {
      case '1:1':
        return { label: 'Instagram Post', css: 'aspect-square' };
      case '9:16':
        return { label: 'Story / Reel', css: 'aspect-[9/16]' };
      case '16:9':
        return { label: 'Youtube / Web', css: 'aspect-[16/9]' };
      case '4:3':
        return { label: 'Presentation', css: 'aspect-[4/3]' };
      default:
        return { label: 'Social Media', css: 'aspect-square' };
    }
  };

  const getTimeEstimate = (q: number) => {
    if (q <= 0.5) return '~ 2 mins';
    if (q === 1) return '~ 4 mins';
    return '> 5 mins';
  };

  return (
    <div className='mx-auto max-w-xl space-y-10 pb-20 duration-500 animate-in fade-in slide-in-from-right-4 md:space-y-16'>
      {/* 01. Strategy Selection */}
      <section>
        <div className='mb-6 flex select-none items-baseline gap-3 md:mb-10'>
          <div className='flex items-baseline font-black leading-none text-accent opacity-20'>
            <span className='text-3xl md:text-6xl'>0</span>
            <span className='text-2xl md:text-4xl'>1</span>
          </div>
          <div className='text-sm font-black uppercase tracking-[0.3em] text-white md:text-lg'>
            Poster Type
          </div>
        </div>
        <div className='space-y-3'>
          {(['Wishing', 'Awareness', 'CTA'] as PosterType[]).map(type => (
            <button
              key={type}
              onClick={() => setPosterType(type)}
              className={`group flex w-full cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition-all md:gap-6 md:p-6 ${
                posterType === type
                  ? 'border-accent bg-accent/10 shadow-[0_0_20px_rgba(0,223,216,0.1)]'
                  : 'border-white/5 bg-primaryDark/40 hover:border-white/20'
              }`}
            >
              <div
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-all duration-500 md:h-14 md:w-14 ${posterType === type ? 'rotate-6 bg-accent text-primaryDark shadow-[0_0_10px_#00dfd8]' : 'bg-white/5 text-textDim'}`}
              >
                {type === 'Wishing' && (
                  <svg
                    className='h-5 w-5 md:h-7 md:w-7'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth='2.5'
                      d='M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z'
                    />
                  </svg>
                )}
                {type === 'Awareness' && (
                  <svg
                    className='h-5 w-5 md:h-7 md:w-7'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth='2.5'
                      d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                    />
                  </svg>
                )}
                {type === 'CTA' && (
                  <svg
                    className='h-5 w-5 md:h-7 md:w-7'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth='2.5'
                      d='M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5'
                    />
                  </svg>
                )}
              </div>
              <div className='min-w-0 text-left'>
                <p
                  className={`truncate text-base font-black md:text-xl ${posterType === type ? 'text-white' : 'text-textDim'}`}
                >
                  {type === "CTA" ? "Advertisement" : type}
                </p>
                <p className='truncate text-[10px] font-medium text-textDim/60 md:text-xs'>
                  {POSTER_TYPE_INFO[type]}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 02. Aspect Ratio */}
      <section>
        <div className='mb-6 flex select-none items-baseline gap-3 md:mb-10'>
          <div className='flex items-baseline font-black leading-none text-accent opacity-20'>
            <span className='text-3xl md:text-6xl'>0</span>
            <span className='text-2xl md:text-4xl'>2</span>
          </div>
          <div className='text-sm font-black uppercase tracking-[0.3em] text-white md:text-lg'>
            Aspect Ratio
          </div>
        </div>
        <div className='grid grid-cols-4 items-end gap-3 md:gap-4'>
          {ASPECT_RATIOS.map(ratio => {
            const details = getAspectRatioDetails(ratio.value);
            const isSelected = aspectRatio === ratio.value;
            return (
              <button
                key={ratio.value}
                onClick={() => setAspectRatio(ratio.value)}
                className='group flex flex-col items-center gap-3'
              >
                <div
                  className={`relative w-full overflow-hidden rounded-lg border-2 transition-all duration-300 md:rounded-xl ${
                    isSelected
                      ? 'border-accent bg-accent shadow-[0_0_15px_rgba(0,223,216,0.3)]'
                      : 'border-white/10 bg-primaryDark/40 group-hover:border-white/30'
                  } ${details.css}`}
                >
                  {/* Inner visual lines to make it look like a frame */}
                  <div
                    className={`absolute inset-0 opacity-20 ${isSelected ? 'bg-black' : 'bg-white/5'}`}
                  />
                  <div
                    className={`absolute inset-1 rounded-md border ${isSelected ? 'border-primaryDark/30' : 'border-white/10'}`}
                  />

                  {/* Center text for the ratio value */}
                  <div className='absolute inset-0 flex items-center justify-center'>
                    <span
                      className={`text-[10px] font-black md:text-xs ${isSelected ? 'text-primaryDark' : 'text-white/40'}`}
                    >
                      {ratio.value}
                    </span>
                  </div>
                </div>

                <div className='text-center'>
                  <span
                    className={`block text-[8px] font-bold uppercase leading-tight tracking-wider md:text-[9px] ${isSelected ? 'text-white' : 'text-textDim/60'}`}
                  >
                    {details.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 03. Rendering Core */}
      <section>
        <div className='mb-6 flex select-none items-baseline gap-3 md:mb-10'>
          <div className='flex items-baseline font-black leading-none text-accent opacity-20'>
            <span className='text-3xl md:text-6xl'>0</span>
            <span className='text-2xl md:text-4xl'>3</span>
          </div>
          <div className='text-sm font-black uppercase tracking-[0.3em] text-white md:text-lg'>
            Quality
          </div>
        </div>
        <div className='grid grid-cols-3 gap-2 md:gap-4'>
          {QUALITY_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setQuality(opt.value)}
              className={`group relative flex flex-col items-center gap-1 overflow-hidden rounded-2xl border-2 p-4 transition-all md:p-6 ${
                quality === opt.value
                  ? 'border-white bg-white text-primaryDark shadow-xl'
                  : 'border-white/5 bg-primaryDark/40 text-textDim hover:border-white/20'
              }`}
            >
              <span className='text-xl font-black leading-none md:text-3xl'>
                {opt.value}X
              </span>
              <span className='text-center text-[8px] font-bold uppercase tracking-widest opacity-70 md:text-[9px]'>
                {opt.label.split(' ')[1]}
              </span>
            </button>
          ))}
        </div>

        {/* Expected Time Display */}
        <div className='mt-4 flex justify-center'>
          <div className='inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/5 px-4 py-2'>
            <svg
              className='h-3 w-3 animate-pulse text-accent'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
            <span className='text-[10px] font-medium uppercase tracking-widest text-textDim'>
              Expected Generation:{' '}
              <span className='font-bold text-white'>
                {getTimeEstimate(quality)}
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Action Button */}
      <div className='pb-12 pt-4 md:pt-8'>
        <button
          onClick={onGenerate}
          disabled={isSubmitting}
          className='group relative w-full overflow-hidden rounded-full bg-accent py-6 text-primaryDark shadow-[0_15px_40px_-10px_rgba(0,223,216,0.5)] transition-all active:scale-[0.98] disabled:cursor-not-allowed md:py-8'
        >
          {/* Loading State Overlay */}
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-white/30 font-black italic transition-transform duration-500 ${isSubmitting ? 'translate-x-0' : '-translate-x-full'}`}
          >
            CREATING MAGIC...
          </div>

          {/* Default Text */}
          <span
            className={`relative flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.4em] transition-opacity md:text-sm md:tracking-[0.5em] ${isSubmitting ? 'opacity-0' : 'opacity-100'}`}
          >
            RENDER
            <svg
              className='h-5 w-5 md:h-6 md:w-6'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='3'
                d='M17 8l4 4m0 0l-4 4m4-4H3'
              />
            </svg>
          </span>
        </button>
        <p className='mt-4 text-center text-[9px] font-bold uppercase tracking-[0.3em] text-textDim opacity-40 md:mt-6 md:text-[10px]'>
          Ready to Synthesize
        </p>
      </div>
    </div>
  );
};

export default CreativeConfigPanel;
