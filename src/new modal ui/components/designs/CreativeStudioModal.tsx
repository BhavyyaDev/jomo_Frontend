
import React, { useState, useEffect, useRef } from 'react';
import { ModalProps, PosterType } from '../../types';
import CreativeConfigPanel from './creative/CreativeConfigPanel';
import ProcessingStatusPanel from './creative/ProcessingStatusPanel';
import DeckQueueModal from '../concepts/DeckQueueModal';

// --- SHARED TOAST COMPONENT ---
const ErrorToast = ({ message }: { message: string }) => (
  <>
    <style>{`
      @keyframes toast-lifecycle {
        0% { transform: translateX(120%); opacity: 0; }
        10% { transform: translateX(0); opacity: 1; }
        90% { transform: translateX(0); opacity: 1; }
        100% { transform: translateX(120%); opacity: 0; }
      }
    `}</style>
    <div 
      className="fixed top-6 right-6 z-[150] pointer-events-none"
      style={{ animation: 'toast-lifecycle 6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards' }}
    >
      <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-lg shadow-2xl px-6 py-4 flex items-center gap-4 max-w-sm pointer-events-auto">
          <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/30 flex-shrink-0">
              <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
          </div>
          <div>
              <h4 className="text-white text-sm font-bold uppercase tracking-wider">System Alert</h4>
              <p className="text-white/60 text-xs mt-0.5 font-medium">{message}</p>
          </div>
      </div>
    </div>
  </>
);

// --- MOBILE COMPONENT (Phones < 768px) ---
const CreativeMobileView: React.FC<ModalProps & { 
  viewState: 'config' | 'queue' | 'processing';
  workflowStage: 'generation' | 'enhancement';
  jobId: string | null;
  handleGenerate: (config: any) => void;
  handleEnhance: (url: string) => void;
  posterType: PosterType;
  setPosterType: any;
  aspectRatio: string;
  setAspectRatio: any;
  quality: number;
  setQuality: any;
  isSubmitting: boolean;
  errorMsg: string | null; // Receive error state
  onErrorClear: () => void;
}> = ({ 
  template, allTemplates = [], onSwitchTemplate, onClose, 
  viewState, workflowStage, jobId, handleGenerate, handleEnhance,
  posterType, setPosterType, aspectRatio, setAspectRatio, quality, setQuality, isSubmitting,
  onLoadMore, isLoadingMore, errorMsg, onErrorClear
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
            const scrollLeft = activeElement.offsetLeft - (container.clientWidth / 2) + (activeElement.clientWidth / 2);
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
  }, [showDrawer, posterType]); // re-check if content changes (e.g. posterType changes might affect height although unlikely here)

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
    // Hide hint if scrolled down a bit (e.g. 50px) or near bottom
    if (showDrawerHint && (scrollTop > 50 || scrollTop + clientHeight >= scrollHeight - 20)) {
        setShowDrawerHint(false);
    }
  };

  // If Processing, show full screen processing immediately
  if (viewState === 'processing') {
    return (
      <div className="w-full h-full bg-primaryDark relative flex items-center justify-center">
        {/* Render Toast here explicitly for processing view */}
        {errorMsg && <ErrorToast message={errorMsg} />}
        
        <div className="absolute top-4 right-4 z-50">
          <button 
            onClick={onClose} 
            className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white transition-all active:scale-90"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <ProcessingStatusPanel 
          key={workflowStage} // Key forces reset on stage change
          jobId={jobId || '---'} 
          template={template} 
          config={{ posterType, aspectRatio, quality }}
          mode={workflowStage}
          onEnhance={handleEnhance}
          errorMsg={errorMsg}
          onClearError={onErrorClear}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-black overflow-hidden relative font-['Plus_Jakarta_Sans']">
      
      {/* Error Toast Overlay */}
      {errorMsg && <ErrorToast message={errorMsg} />}

      {/* QUEUE OVERLAY: Full Screen, Fade In */}
      {viewState === 'queue' && (
        <div className="absolute inset-0 z-[100] animate-in fade-in duration-700">
           {/* Reuse the full DeckQueueModal as the overlay */}
           <DeckQueueModal 
             isOpen={true} 
             onClose={onClose} 
             template={template} 
             onGenerate={() => {}} 
           />
        </div>
      )}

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
      <div className="p-6 pb-12 space-y-6 bg-gradient-to-t from-black via-black/90 to-transparent relative">
        
        {/* Pass pagination props to scroll handler */}
        <div className="relative">
            <div 
                ref={scrollContainerRef}
                className="flex items-center gap-4 overflow-x-auto no-scrollbar py-6 px-4 snap-x relative z-10"
                onScroll={handleThumbScroll}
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
                            ${isActive ? 'scale-110 shadow-xl shadow-black/50 z-10 opacity-100' : 'scale-90 opacity-60'}
                        `}
                    >
                        <img 
                            src={t.imageUrl} 
                            className="w-full h-full object-cover" 
                            alt={t.name}
                        />
                    </button>
                );
            })}
            
            {isLoadingMore && (
                <div className="flex-shrink-0 w-16 h-20 rounded-lg border border-white/5 bg-white/5 flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white/10 border-t-accent rounded-full animate-spin" />
                </div>
            )}
            </div>

            {/* --- SCROLL HINT: THUMBNAILS --- */}
            <div 
                className={`absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black via-black/60 to-transparent pointer-events-none flex items-center justify-end pr-2 transition-opacity duration-500 z-20 ${showThumbHint ? 'opacity-100' : 'opacity-0'}`}
            >
                <div className="animate-[pulse_1.5s_infinite]">
                    <svg className="w-5 h-5 text-accent/80 drop-shadow-[0_0_5px_rgba(0,0,0,0.8)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                </div>
            </div>
        </div>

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

      {/* 4. CONFIGURATION DRAWER */}
      <div className={`
        fixed inset-0 z-[60] flex flex-col justify-end transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
        ${showDrawer ? 'pointer-events-auto' : 'pointer-events-none'}
      `}>
        <div 
          className={`absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500 ${showDrawer ? 'opacity-100' : 'opacity-0'}`} 
          onClick={() => setShowDrawer(false)} 
        />
        
        <div className={`
          relative h-[85vh] w-full bg-[#0a0a0a] border-t border-white/10 rounded-t-[2.5rem] overflow-hidden flex flex-col transition-transform duration-500
          ${showDrawer ? 'translate-y-0' : 'translate-y-full'}
        `}>
          <div className="px-8 py-6 flex items-center justify-between border-b border-white/5 bg-[#0a0a0a] z-10">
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

          <div className="flex-1 overflow-hidden relative">
             <div 
                ref={drawerScrollRef}
                className="h-full overflow-y-auto px-6 py-6 space-y-10 no-scrollbar pb-24"
                onScroll={handleDrawerScroll}
             >
                <CreativeConfigPanel 
                  posterType={posterType}
                  setPosterType={setPosterType}
                  aspectRatio={aspectRatio}
                  setAspectRatio={setAspectRatio}
                  quality={quality}
                  setQuality={setQuality}
                  onGenerate={() => handleGenerate({ posterType, aspectRatio, quality })}
                  isSubmitting={isSubmitting}
                />
             </div>

             {/* --- SCROLL HINT: DRAWER --- */}
             <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none transition-all duration-500 ${showDrawerHint ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                <div className="flex flex-col items-center gap-1 animate-bounce">
                    <div className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full shadow-lg">
                        <span className="text-[8px] font-black text-white uppercase tracking-widest">Scroll for Action</span>
                    </div>
                    <svg className="w-4 h-4 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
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
const CreativeStudioModal: React.FC<ModalProps> = (props) => {
  const [isMobile, setIsMobile] = useState(false);
  
  // State for Configuration
  const [posterType, setPosterType] = useState<PosterType>('Wishing');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [quality, setQuality] = useState(1);

  // State for Job/Processing
  const [viewState, setViewState] = useState<'config' | 'queue' | 'processing'>('config');
  // 'generation' = first pass (multiple variations), 'enhancement' = final pass (one high res)
  const [workflowStage, setWorkflowStage] = useState<'generation' | 'enhancement'>('generation');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // API SIMULATION LOGIC: INITIAL GENERATION
  const handleGenerateRequest = async (config: any) => {
    setIsSubmitting(true);
    
    // SUCCESS SIMULATION
    setTimeout(() => {
        const mockJobId = `JOB-${Math.floor(Math.random() * 1000000)}`;
        setJobId(mockJobId);
        setWorkflowStage('generation'); // Ensure we are in generation mode
        
        // 2. Stop loader and Move to Queue
        setIsSubmitting(false);
        setViewState('queue');
        console.log(`[System] Generation Job ${mockJobId} queued.`);

        // 3. Simulate Queue Wait Time (4s) -> Then Processing
        setTimeout(() => {
            setViewState('processing');
            console.log(`[System] Generation Job ${mockJobId} processing started.`);
        }, 4000);

    }, 1500);
  };

  // API SIMULATION LOGIC: ENHANCEMENT
  const handleEnhanceRequest = async (selectedUrl: string) => {
    if (!jobId) return;

    // Simulate Network Request Delay
    console.log("[System] Enhancement Request Sent", {
        jobId: jobId,
        image_url: selectedUrl,
        action: 'upscale_enhance'
    });

    // SUCCESS LOGIC: Trigger Enhancement Workflow
    
    // 1. Transition State
    setWorkflowStage('enhancement');
    setViewState('queue'); // Go back to queue for the enhancement job
    
    // 2. Simulate Queue Wait Time
    setTimeout(() => {
        setViewState('processing');
        console.log(`[System] Enhancement Job ${jobId} processing started.`);
    }, 2500); // 2.5s queue wait
  };

  const sharedProps = {
    posterType, setPosterType,
    aspectRatio, setAspectRatio,
    quality, setQuality,
    viewState,
    workflowStage,
    jobId,
    isSubmitting,
    errorMsg, // Share error state
    onErrorClear: () => setErrorMsg(null), // Call this to clear error immediately on retry
    handleGenerate: handleGenerateRequest,
    handleEnhance: handleEnhanceRequest
  };

  if (isMobile) {
    return <CreativeMobileView {...props} {...sharedProps} />;
  }

  // DESKTOP/TABLET VIEW
  const { template, onClose } = props;

  // If Processing, show full screen processing immediately
  if (viewState === 'processing') {
    return (
      <div className="w-full h-full bg-primaryDark relative flex items-center justify-center">
        {/* Render Toast here explicitly for processing view */}
        {errorMsg && <ErrorToast message={errorMsg} />}

        <div className="absolute top-8 right-8 z-50">
          <button 
            onClick={onClose} 
            className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white transition-all group"
          >
            <svg className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <ProcessingStatusPanel 
            key={workflowStage} // Key forces reset of the panel state/timer
            jobId={jobId || '---'} 
            template={template} 
            config={{ posterType, aspectRatio, quality }}
            mode={workflowStage}
            onEnhance={handleEnhanceRequest}
            errorMsg={errorMsg}
            onClearError={() => setErrorMsg(null)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-row h-full w-full bg-primaryDark overflow-hidden relative">
      
      {/* Error Toast Overlay (Desktop Config/Queue View) */}
      {errorMsg && <ErrorToast message={errorMsg} />}

      {/* QUEUE OVERLAY: Full Screen, Fade In */}
      {viewState === 'queue' && (
        <div className="absolute inset-0 z-[100] animate-in fade-in duration-700 bg-primaryDark">
           <DeckQueueModal 
             isOpen={true} 
             onClose={onClose} 
             template={template} 
             onGenerate={() => {}} 
           />
        </div>
      )}

      {/* Immersive Image Stage (Left) */}
      <div className="relative w-[40%] md:w-[45%] h-full bg-black/40 flex flex-col border-r border-white/10 group transition-all duration-1000">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(0,223,216,0.1)_0%,_transparent_80%)] opacity-100" />
        
        {/* Header Metadata */}
        <div className="absolute top-6 left-6 md:top-10 md:left-10 z-20 pointer-events-none">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-accent/20 border border-accent/30 px-2 py-0.5 rounded text-[8px] md:text-[9px] font-black text-accent uppercase tracking-[0.2em] backdrop-blur-md">
              {template.type}
            </span>
            <span className="text-[8px] md:text-[9px] text-white/40 font-bold uppercase tracking-widest">ID: {template.id}</span>
          </div>
          <h2 className="text-2xl md:text-4xl font-black text-white leading-none tracking-tighter uppercase italic drop-shadow-[0_4px_12px_rgba(0,0,0,1)]">
            {template.name}
          </h2>
        </div>

        {/* Image Container */}
        <div className="flex-1 w-full min-h-0 p-6 md:p-8 lg:p-12 flex items-center justify-center relative z-10">
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute inset-0 bg-accent/5 blur-[80px] rounded-full scale-75 opacity-50" />
            <img 
              src={template.imageUrl} 
              alt={template.name} 
              className="max-w-full max-h-full object-contain rounded shadow-[0_40px_100px_rgba(0,0,0,0.8)] transition-all duration-1000 scale-100 group-hover:scale-[1.02]"
            />
          </div>
        </div>

        {/* Footer Status */}
        <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 z-20 flex items-center gap-3">
          <div className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-full flex items-center gap-2 shadow-xl border-accent/50">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse shadow-[0_0_8px_currentColor]" />
            <span className="text-[8px] md:text-[10px] font-black text-white uppercase tracking-widest">
              Active Preview
            </span>
          </div>
        </div>
      </div>

      {/* Configuration Hub (Right) */}
      <div className="w-[60%] md:w-[55%] flex-1 flex flex-col min-h-0 bg-gradient-to-br from-primaryLight/30 to-primaryDark/80 relative">
        <div className="absolute top-0 right-0 p-4 md:p-8 z-30">
          <button 
            onClick={onClose} 
            className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white transition-all group"
          >
            <svg className="w-4 h-4 md:w-5 md:h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Dynamic Content Area */}
        <div className="flex-1 h-full overflow-y-auto px-6 md:px-10 lg:px-20 pt-16 md:pt-20 lg:pt-32 pb-24 md:pb-16 lg:pb-12 no-scrollbar relative">
          <CreativeConfigPanel 
            posterType={posterType}
            setPosterType={setPosterType}
            aspectRatio={aspectRatio}
            setAspectRatio={setAspectRatio}
            quality={quality}
            setQuality={setQuality}
            onGenerate={() => handleGenerateRequest({ posterType, aspectRatio, quality })}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default CreativeStudioModal;
