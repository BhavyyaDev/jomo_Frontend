
import React, { useState, useRef, useEffect } from 'react';
import { ModalProps, PosterType } from '../../types';
import { POSTER_TYPE_INFO, ASPECT_RATIOS, QUALITY_OPTIONS } from '../../constants';

const MobileStudioModal: React.FC<ModalProps> = ({ 
  template, 
  allTemplates = [], 
  onSwitchTemplate, 
  onClose, 
  onGenerate,
  onLoadMore,
  isLoadingMore = false
}) => {
  const [posterType, setPosterType] = useState<PosterType>('Wishing');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [quality, setQuality] = useState(1);
  const [showDrawer, setShowDrawer] = useState(false);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-center current template thumbnail
  useEffect(() => {
    if (scrollContainerRef.current) {
        const activeElement = document.getElementById(`thumb-${template.id}`);
        if (activeElement) {
            const container = scrollContainerRef.current;
            const scrollLeft = activeElement.offsetLeft - (container.clientWidth / 2) + (activeElement.clientWidth / 2);
            container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
        }
    }
  }, [template.id]);

  // Handle Horizontal Infinite Scroll
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!onLoadMore || isLoadingMore) return;

    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    const scrollPercentage = (scrollLeft + clientWidth) / scrollWidth;

    if (scrollPercentage > 0.8) {
      onLoadMore();
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-black overflow-hidden relative font-['Plus_Jakarta_Sans']">
      
      {/* 1. TOP BAR */}
      <div className="flex items-center justify-between p-4 z-50">
        <button 
          onClick={onClose} 
          className="w-10 h-10 flex items-center justify-center text-white/80 active:scale-90 transition-transform"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black text-accent uppercase tracking-[0.3em]">Poster Studio</span>
          <h2 className="text-xs font-bold text-white uppercase tracking-widest opacity-80">{template.name}</h2>
        </div>

        <div className="w-10" /> 
      </div>

      {/* 2. IMAGE STAGE (Strictly Contained) */}
      <div className="flex-1 w-full flex items-center justify-center p-6 relative min-h-0">
        <div className="w-full h-full flex items-center justify-center relative">
          <img 
            key={template.id}
            src={template.imageUrl} 
            alt={template.name} 
            className="max-w-full max-h-full object-contain rounded-lg shadow-[0_20px_60px_rgba(0,0,0,0.8)] transition-all duration-500 animate-in fade-in zoom-in-95"
          />
        </div>
      </div>

      {/* 3. BOTTOM CAROUSEL & TRIGGER */}
      <div className="p-6 pb-12 space-y-6 bg-gradient-to-t from-black via-black/90 to-transparent">
        
        {/* Template Switcher Carousel with Infinite Scroll */}
        <div 
          ref={scrollContainerRef}
          className="flex items-center gap-4 overflow-x-auto no-scrollbar py-6 px-4 snap-x"
          onScroll={handleScroll}
        >
          {allTemplates.map((t) => {
            const isActive = t.id === template.id;
            return (
                <button 
                    key={t.id}
                    id={`thumb-${t.id}`}
                    onClick={() => onSwitchTemplate?.(t)}
                    className={`
                        relative flex-shrink-0 w-16 h-20 rounded-lg overflow-hidden transition-all duration-300 ease-out snap-center
                        ${isActive ? 'scale-110 shadow-xl shadow-black/50 z-10' : 'scale-90 opacity-60'}
                    `}
                >
                    <img 
                        src={t.imageUrl} 
                        className="w-full h-full object-cover" 
                        alt={t.name}
                    />
                    {/* Active Indicator Overlay (Optional) */}
                    {isActive && <div className="absolute inset-0 ring-1 ring-inset ring-white/20 rounded-lg" />}
                </button>
            );
          })}
          
          {/* Loading Indicator for Carousel */}
          {isLoadingMore && (
            <div className="flex-shrink-0 w-16 h-20 rounded-lg bg-white/5 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white/10 border-t-accent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Primary Action Button - More friendly text and smaller size */}
        <div className="flex justify-center">
          <button 
            onClick={() => setShowDrawer(true)}
            className="bg-accent px-8 py-4 rounded-full flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(0,223,216,0.3)] active:scale-95 transition-transform"
          >
            <span className="text-primaryDark font-black uppercase tracking-[0.2em] text-xs">Customize Your Poster</span>
            <svg className="w-4 h-4 text-primaryDark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>
        </div>
      </div>

      {/* 4. CONFIGURATION DRAWER (Slide-up anchored to bottom) */}
      <div className={`
        fixed inset-0 z-[60] flex flex-col justify-end transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
        ${showDrawer ? 'pointer-events-auto' : 'pointer-events-none'}
      `}>
        {/* Backdrop for Drawer */}
        <div 
          className={`absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500 ${showDrawer ? 'opacity-100' : 'opacity-0'}`} 
          onClick={() => setShowDrawer(false)} 
        />
        
        <div className={`
          relative h-[80vh] w-full bg-[#0a0a0a] border-t border-white/10 rounded-t-[2.5rem] overflow-hidden flex flex-col transition-transform duration-500
          ${showDrawer ? 'translate-y-0' : 'translate-y-full'}
        `}>
          {/* Drawer Header */}
          <div className="px-8 py-6 flex items-center justify-between border-b border-white/5">
            <div className="w-12 h-1 bg-white/10 rounded-full absolute top-3 left-1/2 -translate-x-1/2" />
            <div>
              <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Your Brand Style</h3>
              <p className="text-[9px] text-accent font-bold uppercase tracking-widest mt-0.5 opacity-50">Studio Assistant</p>
            </div>
            <button 
              onClick={() => setShowDrawer(false)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 text-white/60"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          {/* Settings Content */}
          <div className="flex-1 overflow-y-auto px-8 py-8 space-y-10 no-scrollbar">
            {/* Poster Type */}
            <section>
              <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] mb-4 block underline decoration-accent/30 underline-offset-4">01. Campaign Goal</label>
              <div className="space-y-3">
                {(['Wishing', 'Awareness', 'CTA'] as PosterType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setPosterType(type)}
                    className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between ${
                      posterType === type ? 'bg-accent/10 border-accent' : 'bg-white/5 border-transparent'
                    }`}
                  >
                    <div className="text-left">
                      <p className={`text-sm font-black tracking-tight ${posterType === type ? 'text-white' : 'text-white/40'}`}>{type}</p>
                      <p className="text-[10px] text-white/20 font-medium">{POSTER_TYPE_INFO[type].split('.')[0]}</p>
                    </div>
                    {posterType === type && <div className="w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_10px_#00dfd8]" />}
                  </button>
                ))}
              </div>
            </section>

            {/* Aspect Ratio */}
            <section>
              <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] mb-4 block underline decoration-accent/30 underline-offset-4">02. Frame Size</label>
              <div className="grid grid-cols-4 gap-3">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value)}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center border transition-all ${
                      aspectRatio === ratio.value ? 'bg-accent border-accent text-primaryDark' : 'bg-white/5 border-transparent text-white/40'
                    }`}
                  >
                    <span className="text-[10px] font-black italic">{ratio.value}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Quality */}
            <section>
              <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] mb-4 block underline decoration-accent/30 underline-offset-4">03. Render Quality</label>
              <div className="grid grid-cols-3 gap-3">
                {QUALITY_OPTIONS.map(opt => (
                  <button 
                    key={opt.value}
                    onClick={() => setQuality(opt.value)}
                    className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-1 ${
                      quality === opt.value ? 'bg-white border-white text-primaryDark' : 'bg-white/5 border-transparent text-white/30'
                    }`}
                  >
                    <span className="text-lg font-black">{opt.value}X</span>
                    <span className="text-[8px] font-bold uppercase opacity-60 tracking-widest">{opt.label.split(' ')[1]}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Final Render Button */}
            <div className="pt-4 pb-16">
              <button 
                onClick={() => onGenerate({ posterType, aspectRatio, quality })}
                className="group relative w-full overflow-hidden rounded-full bg-accent py-6 text-primaryDark shadow-[0_20px_50px_rgba(0,223,216,0.3)] active:scale-95 transition-transform"
              >
                <div className="absolute inset-0 bg-white/30 -translate-x-full group-hover:translate-x-0 transition-transform duration-500 italic flex items-center justify-center font-black pointer-events-none">
                  CREATING MAGIC...
                </div>
                <span className="relative font-black uppercase tracking-[0.3em] text-[10px] flex items-center justify-center gap-3 group-hover:opacity-0 transition-opacity">
                  Generate Brand Poster
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileStudioModal;
