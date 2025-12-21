
import React from 'react';
import { ModalProps } from '../../types';

const NeonBreathModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-[#051010] relative overflow-hidden font-['Plus_Jakarta_Sans']">
      
      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-accent/50 uppercase tracking-[0.3em]">Queue Concept C</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Neon Breath</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        
        {/* The Breathing Ring */}
        <div className="relative w-72 h-72 flex items-center justify-center">
            {/* Base Glow */}
            <div className="absolute inset-0 bg-accent/5 blur-[50px] rounded-full animate-pulse" />
            
            {/* Main Ring */}
            <div className="absolute inset-10 border border-accent/30 rounded-full animate-[breathe_4s_ease-in-out_infinite]" />
            
            {/* Secondary Ring (Offset) */}
            <div className="absolute inset-16 border border-white/10 rounded-full animate-[breathe_4s_ease-in-out_infinite_reverse]" />
            
            {/* Center Dot */}
            <div className="w-2 h-2 bg-accent rounded-full shadow-[0_0_20px_#00dfd8] animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite]" />
            
            {/* Radar Scan Line */}
            <div className="absolute inset-0 rounded-full overflow-hidden opacity-20">
                 <div className="absolute top-1/2 left-1/2 w-[50%] h-[2px] bg-gradient-to-l from-accent to-transparent origin-left animate-[scan_4s_linear_infinite]" />
            </div>
        </div>

        {/* Text Copy */}
        <div className="mt-4 text-center space-y-3 z-10">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm animate-pulse">System Standby</h3>
            <p className="text-textDim text-xs font-medium opacity-80">Awaiting ignition. Preparing assets...</p>
            <div className="mt-4 pt-4 border-t border-white/5 w-32 mx-auto">
                 <p className="text-[9px] font-mono text-accent">QUEUE: ACTIVE</p>
            </div>
        </div>
      </div>

      <style>{`
        @keyframes breathe {
            0%, 100% { transform: scale(1); opacity: 0.5; }
            50% { transform: scale(1.1); opacity: 1; border-color: rgba(0, 223, 216, 0.6); }
        }
        @keyframes scan {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default NeonBreathModal;
