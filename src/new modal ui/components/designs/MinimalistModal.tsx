
import React, { useState } from 'react';
import { ModalProps, PosterType } from '../../types';
import { POSTER_TYPE_INFO, ASPECT_RATIOS, QUALITY_OPTIONS } from '../../constants';

const MinimalistModal: React.FC<ModalProps> = ({ template, onClose, onGenerate }) => {
  const [posterType, setPosterType] = useState<PosterType>('Wishing');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [quality, setQuality] = useState(1);

  return (
    <div className="flex flex-col h-full bg-primaryDark/40">
      <div className="px-8 py-6 border-b border-white/10 flex items-center justify-between bg-primaryDark/60 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="text-[10px] font-black text-accent uppercase tracking-[0.5em] border-r border-white/10 pr-4">Studio</div>
          <h2 className="text-xs font-bold text-white uppercase tracking-[0.2em]">{template.name}</h2>
        </div>
        <button onClick={onClose} className="text-textDim hover:text-white transition-colors duration-300">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Left: Centered Preview */}
        <div className="w-full lg:w-5/12 p-8 lg:p-16 flex items-center justify-center bg-black/20">
          <div className="relative group max-w-full max-h-full">
            <div className="absolute -inset-4 bg-accent/5 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <img 
              src={template.imageUrl} 
              alt={template.name} 
              className="relative max-w-full max-h-full object-contain rounded-sm shadow-2xl grayscale hover:grayscale-0 transition-all duration-700" 
            />
          </div>
        </div>

        {/* Right: Fine-tuned Controls */}
        <div className="w-full lg:w-7/12 p-8 lg:p-16 overflow-y-auto bg-primaryLight/10 border-l border-white/5">
          <div className="max-w-md mx-auto space-y-16">
            <section>
              <label className="text-[10px] font-black text-textDim uppercase tracking-[0.4em] mb-8 block">Config / Objective</label>
              <div className="flex flex-col gap-2">
                {(['Wishing', 'Awareness', 'CTA'] as PosterType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setPosterType(type)}
                    className={`px-6 py-4 rounded-lg text-xs text-left transition-all border ${
                      posterType === type 
                        ? 'bg-white border-white text-primaryDark font-black' 
                        : 'bg-transparent border-white/10 text-textDim hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="text-[10px] font-black text-textDim uppercase tracking-[0.4em] mb-8 block">Config / Format</label>
              <div className="grid grid-cols-2 gap-4">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value)}
                    className={`p-4 rounded border text-[10px] font-bold tracking-widest transition-all ${
                      aspectRatio === ratio.value 
                        ? 'border-accent bg-accent/5 text-accent' 
                        : 'border-white/5 text-textDim hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {ratio.label}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="text-[10px] font-black text-textDim uppercase tracking-[0.4em] mb-8 block">Config / Resolution</label>
              <div className="space-y-6">
                <div className="flex justify-between">
                  {QUALITY_OPTIONS.map(opt => (
                    <button 
                      key={opt.value}
                      onClick={() => setQuality(opt.value)}
                      className={`text-[10px] font-black tracking-widest transition-all ${quality === opt.value ? 'text-accent' : 'text-textDim hover:text-white'}`}
                    >
                      {opt.value}X
                    </button>
                  ))}
                </div>
                <div className="h-[2px] bg-white/5 relative">
                  <div 
                    className="absolute top-0 left-0 h-full bg-accent transition-all duration-700 ease-out shadow-[0_0_10px_#00dfd8]" 
                    style={{ width: `${quality === 0.5 ? '0%' : quality === 1 ? '50%' : '100%'}` }}
                  />
                </div>
              </div>
            </section>

            <button 
              onClick={() => onGenerate({ posterType, aspectRatio, quality })}
              className="w-full mt-10 py-6 bg-transparent border border-white/20 text-white hover:bg-white hover:text-primaryDark hover:border-white transition-all duration-500 font-black uppercase tracking-[0.6em] text-[10px] rounded-full"
            >
              Begin Rendering
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MinimalistModal;
