import React, { useState, useEffect, useRef } from 'react';
import type { PosterType } from '../../types/modal';
import CreativeConfigPanel from './CreativeConfigPanel';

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

// --- MOBILE COMPONENT (Phones < 768px) ---
const CreativeMobileView: React.FC<
  ModalProps & {
    posterType: PosterType;
    setPosterType: any;
    aspectRatio: string;
    setAspectRatio: any;
    quality: number;
    setQuality: any;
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

  // Auto-center current template thumbnail
  useEffect(() => {
    if (scrollContainerRef.current) {
      const activeElement = document.getElementById(`thumb-${template.id}`);
      if (activeElement) {
        const container = scrollContainerRef.current;
        const scrollLeft =
          activeElement.offsetLeft -
          container.clientWidth / 2 +
          activeElement.clientWidth / 2;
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
    if ((scrollLeft + clientWidth) / scrollWidth > 0.8) {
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
                <button
                  key={t.id}
                  id={`thumb-${t.id}`}
                  onClick={() => handleTemplateSwitch(t)}
                  className={`relative h-20 w-16 flex-shrink-0 snap-center overflow-hidden rounded-lg transition-all duration-300 ease-out ${isActive ? 'z-10 scale-110 opacity-100 shadow-xl shadow-black/50' : 'scale-90 opacity-60'} `}
                >
                  <img
                    src={t.previewUrl}
                    className='h-full w-full object-cover'
                    alt={t.name}
                  />
                </button>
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
          className={`absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500 ${showDrawer ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setShowDrawer(false)}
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

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Handle generate click - Phase 1: Just show loading state
  const handleGenerateRequest = () => {
    setIsSubmitting(true);

    // Simulate loading for 3 seconds then reset
    setTimeout(() => {
      setIsSubmitting(false);
      console.log('[Phase 1] Generate clicked:', {
        posterType,
        aspectRatio,
        quality,
      });
    }, 3000);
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
    return <CreativeMobileView {...props} {...sharedProps} />;
  }

  // DESKTOP/TABLET VIEW
  const { template, onClose } = props;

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
