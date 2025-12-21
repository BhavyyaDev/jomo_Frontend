
import React, { useState, useEffect } from 'react';
import { ModalProps } from '../../types';
import { SAMPLE_TEMPLATES } from '../../constants';

const HEADLINES = [
  "Reserving Creative Studio...",
  "You are on the Guest List",
  "Securing GPU Canvas...",
  "Awaiting Artist Assignment..."
];

const SUBTEXTS = [
  "High festival traffic. Your spot is confirmed.",
  "Preparing high-fidelity assets for your campaign.",
  "The stage is being set for your brand."
];

const StreamQueueModal: React.FC<ModalProps> = ({ onClose }) => {
  const [textIndex, setTextIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % HEADLINES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Double the list for infinite seamless loop
  const marqueeItems = [...SAMPLE_TEMPLATES, ...SAMPLE_TEMPLATES];

  return (
    <div className="flex flex-col h-full w-full bg-[#0a0a0a] relative overflow-hidden font-['Plus_Jakarta_Sans']">
      
      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-30 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-accent/50 uppercase tracking-[0.3em]">Queue Concept B</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">The Stream</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col justify-center relative overflow-hidden">
        
        {/* Gradient Masks */}
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0a0a0a] to-transparent z-20" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0a0a0a] to-transparent z-20" />

        {/* Marquee Track */}
        <div className="relative w-full py-10">
            <div className="flex gap-6 animate-[scroll_40s_linear_infinite] w-max">
                {marqueeItems.map((item, idx) => (
                    <div 
                        key={`${item.id}-${idx}`}
                        className="relative w-56 h-80 md:w-64 md:h-96 rounded-2xl overflow-hidden border border-white/5 shadow-xl group shrink-0"
                    >
                        <img src={item.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-80" />
                        
                        <div className="absolute bottom-4 left-4 right-4">
                             <p className="text-[9px] font-black text-accent uppercase tracking-widest mb-1">{item.type}</p>
                             <h3 className="text-lg font-bold text-white leading-tight">{item.name}</h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Text Copy - Absolute Center Bottom */}
        <div className="absolute bottom-12 w-full text-center space-y-3 z-30 px-6">
            <h3 className="text-white font-bold uppercase tracking-[0.2em] text-sm animate-pulse">
                {HEADLINES[textIndex]}
            </h3>
            <p className="text-textDim text-xs font-medium leading-relaxed max-w-xs mx-auto">
                 {SUBTEXTS[textIndex % SUBTEXTS.length]}
            </p>
        </div>

      </div>

      <style>{`
        @keyframes scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};

export default StreamQueueModal;
