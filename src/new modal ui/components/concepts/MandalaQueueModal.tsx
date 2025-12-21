
import React from 'react';
import { ModalProps } from '../../types';

const MandalaQueueModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-[#1a0f15] relative overflow-hidden font-['Plus_Jakarta_Sans']">
      {/* Decorative BG */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#2d1b25_0%,_#1a0f15_70%)]" />

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-pink-400/50 uppercase tracking-[0.3em]">Queue State B</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Mandala</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        
        {/* The Mandala Assembly */}
        <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">
            
            {/* Ring 1 (Outer) */}
            <div className="absolute inset-0 border border-white/5 rounded-full" />
            <div className="absolute inset-0 rounded-full border-[1px] border-dashed border-pink-500/30 animate-[spin_20s_linear_infinite]" />

            {/* Ring 2 (Rotating Triangles) */}
            <div className="absolute inset-8 rounded-full animate-[spin_10s_linear_infinite_reverse]">
                 {[...Array(8)].map((_, i) => (
                    <div 
                        key={i} 
                        className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[16px] border-b-accent/40 origin-[50%_130px]"
                        style={{ transform: `rotate(${i * 45}deg)` }}
                    />
                 ))}
            </div>

            {/* Ring 3 (Inner Dashes) */}
            <div className="absolute inset-20 rounded-full border-2 border-dotted border-white/20 animate-[spin_8s_linear_infinite]" />

            {/* Center Core (Pulsing) */}
            <div className="absolute inset-28 bg-white/5 backdrop-blur-md rounded-full border border-white/10 flex items-center justify-center shadow-[0_0_30px_rgba(236,72,153,0.2)] animate-pulse">
                <span className="text-2xl font-black text-white">3</span>
            </div>
            
        </div>

        {/* Text */}
        <div className="mt-8 text-center space-y-2 z-10">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Weaving The Pattern</h3>
            <p className="text-textDim text-xs">Aligning creative geometry. You are 3rd in line.</p>
        </div>
      </div>
    </div>
  );
};

export default MandalaQueueModal;
