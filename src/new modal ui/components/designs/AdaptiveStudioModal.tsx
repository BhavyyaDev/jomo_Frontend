
import React, { useState, useEffect } from 'react';
import { ModalProps, PosterType } from '../../types';
import { POSTER_TYPE_INFO, ASPECT_RATIOS, QUALITY_OPTIONS } from '../../constants';
import MobileStudioModal from './MobileStudioModal';

const AdaptiveStudioModal: React.FC<ModalProps> = (props) => {
  const [isMobile, setIsMobile] = useState(false);
  const [posterType, setPosterType] = useState<PosterType>('Wishing');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [quality, setQuality] = useState(1);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) {
    return <MobileStudioModal {...props} />;
  }

  // DESKTOP VERSION (Keeping the high-end split layout as requested)
  const { template, onClose, onGenerate } = props;

  return (
    <div className="flex flex-row h-full w-full bg-primaryDark overflow-hidden">
      {/* Immersive Image Stage (Left) */}
      <div className="relative w-[45%] h-full bg-black/40 flex flex-col border-r border-white/10 group">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(0,223,216,0.1)_0%,_transparent_80%)]" />
        
        <div className="absolute top-10 left-10 z-20 pointer-events-none">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-accent/20 border border-accent/30 px-2 py-0.5 rounded text-[9px] font-black text-accent uppercase tracking-[0.2em] backdrop-blur-md">
              {template.type}
            </span>
            <span className="text-[9px] text-white/40 font-bold uppercase tracking-widest">ID: {template.id}</span>
          </div>
          <h2 className="text-4xl font-black text-white leading-none tracking-tighter uppercase italic drop-shadow-[0_4px_12px_rgba(0,0,0,1)]">
            {template.name}
          </h2>
        </div>

        <div className="flex-1 w-full h-full p-12 flex items-center justify-center relative z-10">
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute inset-0 bg-accent/5 blur-[80px] rounded-full scale-75 opacity-50" />
            <img 
              src={template.imageUrl} 
              alt={template.name} 
              className="max-w-full max-h-full object-contain rounded shadow-[0_40px_100px_rgba(0,0,0,0.8)] transition-transform duration-700 group-hover:scale-[1.02]" 
            />
          </div>
        </div>

        <div className="absolute bottom-10 left-10 z-20 flex items-center gap-3">
          <div className="bg-black/60 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full flex items-center gap-2 shadow-xl">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse shadow-[0_0_8px_#00dfd8]" />
            <span className="text-[10px] font-black text-white uppercase tracking-widest">Active Preview</span>
          </div>
        </div>
      </div>

      {/* Configuration Hub (Right) */}
      <div className="w-[55%] flex-1 flex flex-col min-h-0 bg-gradient-to-br from-primaryLight/30 to-primaryDark/80 relative">
        <div className="absolute top-0 right-0 p-8 z-30">
          <button 
            onClick={onClose} 
            className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white transition-all group"
          >
            <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-20 pt-32 pb-12 no-scrollbar">
          <div className="max-w-xl mx-auto space-y-16">
            <section>
              <div className="flex items-baseline gap-3 mb-10">
                <span className="text-5xl font-black text-accent opacity-20">01</span>
                <label className="text-lg font-black text-white uppercase tracking-[0.3em]">Strategy Vibe</label>
              </div>
              <div className="space-y-3">
                {(['Wishing', 'Awareness', 'CTA'] as PosterType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setPosterType(type)}
                    className={`w-full group p-6 rounded-2xl cursor-pointer transition-all border-2 flex items-center gap-6 ${
                      posterType === type 
                        ? 'bg-accent/10 border-accent shadow-[0_0_20px_rgba(0,223,216,0.1)]' 
                        : 'bg-primaryDark/40 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-500 ${posterType === type ? 'bg-accent text-primaryDark rotate-6 shadow-[0_0_10px_#00dfd8]' : 'bg-white/5 text-textDim'}`}>
                      {type === 'Wishing' && <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
                      {type === 'Awareness' && <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                      {type === 'CTA' && <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" /></svg>}
                    </div>
                    <div className="text-left">
                      <p className={`text-xl font-black ${posterType === type ? 'text-white' : 'text-textDim'}`}>{type}</p>
                      <p className="text-xs text-textDim/60 font-medium">{POSTER_TYPE_INFO[type]}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-baseline gap-3 mb-10">
                <span className="text-5xl font-black text-accent opacity-20">02</span>
                <label className="text-lg font-black text-white uppercase tracking-[0.3em]">Aspect Ratio</label>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value)}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center transition-all border-2 ${
                      aspectRatio === ratio.value 
                        ? 'bg-accent border-accent text-primaryDark shadow-lg scale-105' 
                        : 'bg-primaryDark/40 border-white/5 text-textDim hover:border-white/20'
                    }`}
                  >
                    <span className="text-sm font-black italic">{ratio.value}</span>
                  </button>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-baseline gap-3 mb-10">
                <span className="text-5xl font-black text-accent opacity-20">03</span>
                <label className="text-lg font-black text-white uppercase tracking-[0.3em]">Rendering Core</label>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {QUALITY_OPTIONS.map(opt => (
                  <button 
                    key={opt.value}
                    onClick={() => setQuality(opt.value)}
                    className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 ${
                      quality === opt.value 
                        ? 'bg-white border-white text-primaryDark shadow-xl' 
                        : 'bg-primaryDark/40 border-white/5 text-textDim'
                    }`}
                  >
                    <span className="text-2xl font-black leading-none">{opt.value}X</span>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-center opacity-70">
                      {opt.label.split(' ')[1]}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <div className="pt-8 pb-12">
              <button 
                onClick={() => onGenerate({ posterType, aspectRatio, quality })}
                className="group relative w-full overflow-hidden rounded-full bg-accent py-8 text-primaryDark shadow-[0_15px_40px_-10px_rgba(0,223,216,0.5)] transition-all active:scale-[0.98]"
              >
                <div className="absolute inset-0 bg-white/30 -translate-x-full group-hover:translate-x-0 transition-transform duration-500 italic flex items-center justify-center font-black pointer-events-none">
                  INITIALIZING...
                </div>
                <span className="relative font-black uppercase tracking-[0.5em] text-sm flex items-center justify-center gap-3 group-hover:opacity-0 transition-opacity">
                  Execute Render
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </span>
              </button>
              <p className="text-center mt-6 text-[10px] text-textDim font-bold uppercase tracking-[0.3em] opacity-40">
                System Optimized / Latency &lt;300ms
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdaptiveStudioModal;
