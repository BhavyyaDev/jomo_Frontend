
import React, { useState } from 'react';
import { ModalProps, PosterType } from '../../types';
import { POSTER_TYPE_INFO, ASPECT_RATIOS, QUALITY_OPTIONS } from '../../constants';

const ModernModal: React.FC<ModalProps> = ({ template, onClose, onGenerate }) => {
  const [posterType, setPosterType] = useState<PosterType>('Wishing');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [quality, setQuality] = useState(1);

  return (
    <div className="flex flex-col lg:flex-row h-full overflow-hidden bg-primaryDark">
      {/* Immersive Image Stage (Top on Mobile, Left on Desktop) */}
      <div className="relative w-full lg:w-[45%] h-[40vh] sm:h-[45vh] lg:h-full bg-black/40 flex flex-col border-b lg:border-b-0 lg:border-r border-white/10 group">
        {/* Ambient background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(0,223,216,0.1)_0%,_transparent_80%)]" />
        
        {/* Floating Metadata (Desktop Only Overlay - Hidden on Mobile to clear image) */}
        <div className="hidden lg:block absolute top-10 left-10 z-20 pointer-events-none">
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

        {/* The Image Preview - Full scale visibility */}
        <div className="flex-1 w-full h-full p-4 sm:p-6 lg:p-12 flex items-center justify-center relative z-10">
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute inset-0 bg-accent/5 blur-[80px] rounded-full scale-75 opacity-50" />
            <img 
              src={template.imageUrl} 
              alt={template.name} 
              className="max-w-full max-h-full object-contain rounded shadow-[0_20px_50px_rgba(0,0,0,0.7)] lg:shadow-[0_40px_100px_rgba(0,0,0,0.8)] transition-transform duration-700 group-hover:scale-[1.02]" 
            />
          </div>
        </div>

        {/* Status Indicator */}
        <div className="absolute bottom-4 left-6 lg:bottom-10 lg:left-10 z-20 flex items-center gap-3">
          <div className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1 lg:px-4 lg:py-2 rounded-full flex items-center gap-2 shadow-xl">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse shadow-[0_0_8px_#00dfd8]" />
            <span className="text-[8px] lg:text-[10px] font-black text-white uppercase tracking-widest">Active Preview</span>
          </div>
        </div>
      </div>

      {/* Configuration Hub (Bottom on Mobile, Right on Desktop) */}
      <div className="w-full lg:w-[55%] flex-1 flex flex-col min-h-0 bg-gradient-to-br from-primaryLight/30 to-primaryDark/80 relative">
        {/* Sticky Header for Mobile Accessibility */}
        <div className="sticky top-0 z-30 flex items-center justify-between p-4 lg:p-8 bg-primaryDark/60 lg:bg-transparent backdrop-blur-lg lg:backdrop-blur-0 lg:absolute lg:top-0 lg:right-0 lg:w-full lg:justify-end">
          <div className="lg:hidden">
             <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">{template.name}</h2>
             <p className="text-[9px] text-accent font-bold uppercase tracking-widest opacity-70">{template.type} Core</p>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 lg:w-12 lg:h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white transition-all group"
          >
            <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto px-6 py-8 lg:p-20 lg:pt-32">
          <div className="max-w-xl mx-auto space-y-12 lg:space-y-16">
            
            {/* 01. Strategy Selection */}
            <section>
              <div className="flex items-baseline gap-3 mb-6 lg:mb-10">
                <span className="text-3xl lg:text-5xl font-black text-accent opacity-20">01</span>
                <label className="text-xs lg:text-lg font-black text-white uppercase tracking-[0.3em]">Strategy Vibe</label>
              </div>
              <div className="space-y-3">
                {(['Wishing', 'Awareness', 'CTA'] as PosterType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setPosterType(type)}
                    className={`w-full group p-4 lg:p-6 rounded-2xl cursor-pointer transition-all border-2 flex items-center gap-4 lg:gap-6 ${
                      posterType === type 
                        ? 'bg-accent/10 border-accent shadow-[0_0_20px_rgba(0,223,216,0.1)] scale-[1.01]' 
                        : 'bg-primaryDark/40 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className={`w-10 h-10 lg:w-14 lg:h-14 rounded-xl flex items-center justify-center transition-all duration-500 ${posterType === type ? 'bg-accent text-primaryDark rotate-6 shadow-[0_0_10px_#00dfd8]' : 'bg-white/5 text-textDim'}`}>
                      {type === 'Wishing' && <svg className="w-5 h-5 lg:w-7 lg:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
                      {type === 'Awareness' && <svg className="w-5 h-5 lg:w-7 lg:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                      {type === 'CTA' && <svg className="w-5 h-5 lg:w-7 lg:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" /></svg>}
                    </div>
                    <div className="text-left">
                      <p className={`text-sm lg:text-xl font-black ${posterType === type ? 'text-white' : 'text-textDim'}`}>{type}</p>
                      <p className="text-[9px] lg:text-xs text-textDim/60 font-medium line-clamp-1">{POSTER_TYPE_INFO[type]}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* 02. Aspect Ratio */}
            <section>
              <div className="flex items-baseline gap-3 mb-6 lg:mb-10">
                <span className="text-3xl lg:text-5xl font-black text-accent opacity-20">02</span>
                <label className="text-xs lg:text-lg font-black text-white uppercase tracking-[0.3em]">Aspect Ratio</label>
              </div>
              <div className="grid grid-cols-4 gap-2 lg:gap-4">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value)}
                    className={`aspect-square rounded-xl lg:rounded-2xl flex flex-col items-center justify-center transition-all border-2 ${
                      aspectRatio === ratio.value 
                        ? 'bg-accent border-accent text-primaryDark shadow-lg scale-105' 
                        : 'bg-primaryDark/40 border-white/5 text-textDim hover:border-white/20'
                    }`}
                  >
                    <span className="text-[10px] lg:text-sm font-black italic">{ratio.value}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* 03. Resolution / Quality */}
            <section>
              <div className="flex items-baseline gap-3 mb-6 lg:mb-10">
                <span className="text-3xl lg:text-5xl font-black text-accent opacity-20">03</span>
                <label className="text-xs lg:text-lg font-black text-white uppercase tracking-[0.3em]">Rendering Core</label>
              </div>
              <div className="grid grid-cols-3 gap-2 lg:gap-4">
                {QUALITY_OPTIONS.map(opt => (
                  <button 
                    key={opt.value}
                    onClick={() => setQuality(opt.value)}
                    className={`p-4 lg:p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 ${
                      quality === opt.value 
                        ? 'bg-white border-white text-primaryDark shadow-xl' 
                        : 'bg-primaryDark/40 border-white/5 text-textDim'
                    }`}
                  >
                    <span className="text-lg lg:text-2xl font-black leading-none">{opt.value}X</span>
                    <span className="text-[7px] lg:text-[9px] font-bold uppercase tracking-widest text-center opacity-70">
                      {opt.label.split(' ')[1]}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* CTA Execution */}
            <div className="pt-8 pb-12">
              <button 
                onClick={() => onGenerate({ posterType, aspectRatio, quality })}
                className="group relative w-full overflow-hidden rounded-full bg-accent py-6 lg:py-8 text-primaryDark shadow-[0_15px_40px_-10px_rgba(0,223,216,0.5)] transition-all active:scale-[0.98]"
              >
                <div className="absolute inset-0 bg-white/30 -translate-x-full group-hover:translate-x-0 transition-transform duration-500 italic flex items-center justify-center font-black pointer-events-none">
                  INITIALIZING...
                </div>
                <span className="relative font-black uppercase tracking-[0.3em] lg:tracking-[0.5em] text-[10px] lg:text-sm flex items-center justify-center gap-3 group-hover:opacity-0 transition-opacity">
                  Execute Render
                  <svg className="w-5 h-5 lg:w-6 lg:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </span>
              </button>
              <p className="text-center mt-6 text-[8px] lg:text-[10px] text-textDim font-bold uppercase tracking-[0.3em] opacity-40">
                System Optimized / Latency &lt;300ms
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernModal;
