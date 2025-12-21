
import React from 'react';
import { PosterType } from '../../../types';
import { POSTER_TYPE_INFO, ASPECT_RATIOS, QUALITY_OPTIONS } from '../../../constants';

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
  isSubmitting
}) => {

  const getAspectRatioDetails = (value: string) => {
    switch (value) {
      case '1:1': return { label: 'Instagram Post', css: 'aspect-square' };
      case '9:16': return { label: 'Story / Reel', css: 'aspect-[9/16]' };
      case '16:9': return { label: 'Youtube / Web', css: 'aspect-[16/9]' };
      case '4:3': return { label: 'Presentation', css: 'aspect-[4/3]' };
      default: return { label: 'Social Media', css: 'aspect-square' };
    }
  };

  const getTimeEstimate = (q: number) => {
    if (q <= 0.5) return "~ 2 mins";
    if (q === 1) return "~ 4 mins";
    return "> 5 mins";
  };

  return (
    <div className="max-w-xl mx-auto space-y-10 md:space-y-16 animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
      {/* 01. Strategy Selection */}
      <section>
        <div className="flex items-baseline gap-3 mb-6 md:mb-10 select-none">
          <div className="flex items-baseline font-black text-accent opacity-20 leading-none">
             <span className="text-3xl md:text-6xl">0</span>
             <span className="text-2xl md:text-4xl">1</span>
          </div>
          <label className="text-sm md:text-lg font-black text-white uppercase tracking-[0.3em]">Strategy Vibe</label>
        </div>
        <div className="space-y-3">
          {(['Wishing', 'Awareness', 'CTA'] as PosterType[]).map((type) => (
            <button
              key={type}
              onClick={() => setPosterType(type)}
              className={`w-full group p-4 md:p-6 rounded-2xl cursor-pointer transition-all border-2 flex items-center gap-4 md:gap-6 ${
                posterType === type 
                  ? 'bg-accent/10 border-accent shadow-[0_0_20px_rgba(0,223,216,0.1)]' 
                  : 'bg-primaryDark/40 border-white/5 hover:border-white/20'
              }`}
            >
              <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl flex items-center justify-center transition-all duration-500 flex-shrink-0 ${posterType === type ? 'bg-accent text-primaryDark rotate-6 shadow-[0_0_10px_#00dfd8]' : 'bg-white/5 text-textDim'}`}>
                {type === 'Wishing' && <svg className="w-5 h-5 md:w-7 md:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
                {type === 'Awareness' && <svg className="w-5 h-5 md:w-7 md:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                {type === 'CTA' && <svg className="w-5 h-5 md:w-7 md:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" /></svg>}
              </div>
              <div className="text-left min-w-0">
                <p className={`text-base md:text-xl font-black truncate ${posterType === type ? 'text-white' : 'text-textDim'}`}>{type}</p>
                <p className="text-[10px] md:text-xs text-textDim/60 font-medium truncate">{POSTER_TYPE_INFO[type]}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 02. Aspect Ratio */}
      <section>
        <div className="flex items-baseline gap-3 mb-6 md:mb-10 select-none">
          <div className="flex items-baseline font-black text-accent opacity-20 leading-none">
             <span className="text-3xl md:text-6xl">0</span>
             <span className="text-2xl md:text-4xl">2</span>
          </div>
          <label className="text-sm md:text-lg font-black text-white uppercase tracking-[0.3em]">Aspect Ratio</label>
        </div>
        <div className="grid grid-cols-4 gap-3 md:gap-4 items-end">
          {ASPECT_RATIOS.map((ratio) => {
            const details = getAspectRatioDetails(ratio.value);
            const isSelected = aspectRatio === ratio.value;
            return (
                <button
                key={ratio.value}
                onClick={() => setAspectRatio(ratio.value)}
                className="group flex flex-col items-center gap-3"
                >
                    <div 
                        className={`w-full rounded-lg md:rounded-xl border-2 transition-all duration-300 relative overflow-hidden ${
                            isSelected
                            ? 'bg-accent border-accent shadow-[0_0_15px_rgba(0,223,216,0.3)]' 
                            : 'bg-primaryDark/40 border-white/10 group-hover:border-white/30'
                        } ${details.css}`}
                    >
                        {/* Inner visual lines to make it look like a frame */}
                        <div className={`absolute inset-0 opacity-20 ${isSelected ? 'bg-black' : 'bg-white/5'}`} />
                        <div className={`absolute inset-1 border rounded-md ${isSelected ? 'border-primaryDark/30' : 'border-white/10'}`} />
                        
                        {/* Center text for the ratio value */}
                        <div className="absolute inset-0 flex items-center justify-center">
                             <span className={`text-[10px] md:text-xs font-black ${isSelected ? 'text-primaryDark' : 'text-white/40'}`}>{ratio.value}</span>
                        </div>
                    </div>
                    
                    <div className="text-center">
                        <span className={`block text-[8px] md:text-[9px] font-bold uppercase tracking-wider leading-tight ${isSelected ? 'text-white' : 'text-textDim/60'}`}>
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
        <div className="flex items-baseline gap-3 mb-6 md:mb-10 select-none">
          <div className="flex items-baseline font-black text-accent opacity-20 leading-none">
             <span className="text-3xl md:text-6xl">0</span>
             <span className="text-2xl md:text-4xl">3</span>
          </div>
          <label className="text-sm md:text-lg font-black text-white uppercase tracking-[0.3em]">Rendering Core</label>
        </div>
        <div className="grid grid-cols-3 gap-2 md:gap-4">
          {QUALITY_OPTIONS.map(opt => (
            <button 
              key={opt.value}
              onClick={() => setQuality(opt.value)}
              className={`p-4 md:p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 relative overflow-hidden group ${
                quality === opt.value 
                  ? 'bg-white border-white text-primaryDark shadow-xl' 
                  : 'bg-primaryDark/40 border-white/5 text-textDim hover:border-white/20'
              }`}
            >
              <span className="text-xl md:text-3xl font-black leading-none">{opt.value}X</span>
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-center opacity-70">
                {opt.label.split(' ')[1]}
              </span>
              
              {/* Highlight bar for selection */}
              {/* {quality === opt.value && (
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-accent" />
              )} */}
            </button>
          ))}
        </div>
        
        {/* Expected Time Display */}
        <div className="mt-4 flex justify-center">
             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/5">
                <svg className="w-3 h-3 text-accent animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-[10px] text-textDim font-medium uppercase tracking-widest">
                    Expected Generation: <span className="text-white font-bold">{getTimeEstimate(quality)}</span>
                </span>
             </div>
        </div>
      </section>

      {/* Action Button */}
      <div className="pt-4 md:pt-8 pb-12">
        <button 
          onClick={onGenerate}
          disabled={isSubmitting}
          className="group relative w-full overflow-hidden rounded-full bg-accent py-6 md:py-8 text-primaryDark shadow-[0_15px_40px_-10px_rgba(0,223,216,0.5)] transition-all active:scale-[0.98] disabled:cursor-not-allowed"
        >
          {/* Loading State Overlay */}
          <div className={`absolute inset-0 bg-white/30 transition-transform duration-500 italic flex items-center justify-center font-black pointer-events-none ${isSubmitting ? 'translate-x-0' : '-translate-x-full'}`}>
            CREATING MAGIC...
          </div>
          
          {/* Default Text */}
          <span className={`relative font-black uppercase tracking-[0.4em] md:tracking-[0.5em] text-xs md:text-sm flex items-center justify-center gap-3 transition-opacity ${isSubmitting ? 'opacity-0' : 'opacity-100'}`}>
            RENDER
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
          </span>
        </button>
        <p className="text-center mt-4 md:mt-6 text-[9px] md:text-[10px] text-textDim font-bold uppercase tracking-[0.3em] opacity-40">
          Ready to Synthesize
        </p>
      </div>
    </div>
  );
};

export default CreativeConfigPanel;
