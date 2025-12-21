
import React from 'react';
import { ModalProps } from '../../types';

const KineticSculptureModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-[#121212] relative overflow-hidden font-['Plus_Jakarta_Sans']">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#121212] to-[#080808]" />

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-blue-400/50 uppercase tracking-[0.3em]">Queue Concept B</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Kinetic Sculpture</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        
        {/* The Floating Geometry */}
        <div className="relative w-64 h-64 flex items-center justify-center">
            
            {/* Shape 1: Triangle */}
            <div className="absolute border border-accent/60 w-24 h-24 opacity-60 animate-[drift_8s_ease-in-out_infinite]"
                 style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)', animationDelay: '0s' }} 
            />
            
            {/* Shape 2: Circle */}
            <div className="absolute border border-white/40 w-20 h-20 rounded-full opacity-60 animate-[drift_7s_ease-in-out_infinite_reverse]"
                 style={{ animationDelay: '1s' }} 
            />

            {/* Shape 3: Square */}
            <div className="absolute border border-blue-400/40 w-16 h-16 opacity-50 animate-[drift_9s_ease-in-out_infinite]"
                 style={{ animationDelay: '2s', transform: 'rotate(45deg)' }} 
            />
            
            {/* Connecting Lines (Faint) */}
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <div className="w-[1px] h-32 bg-white animate-pulse" />
                <div className="h-[1px] w-32 bg-white absolute animate-pulse delay-75" />
            </div>

        </div>

        {/* Text Copy */}
        <div className="mt-8 text-center space-y-3 z-10 px-4">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Securing GPU Canvas</h3>
            <div className="flex flex-col items-center gap-2">
                <p className="text-textDim text-xs">Gathering resources for high-fidelity generation.</p>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full mt-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                    <span className="text-[9px] font-mono text-white/60 uppercase">Awaiting Assembly</span>
                </div>
            </div>
        </div>
      </div>

      <style>{`
        @keyframes drift {
            0%, 100% { transform: translate(0, 0) rotate(0deg); }
            25% { transform: translate(10px, -15px) rotate(5deg); }
            50% { transform: translate(-5px, 10px) rotate(-5deg); }
            75% { transform: translate(-10px, -5px) rotate(2deg); }
        }
      `}</style>
    </div>
  );
};

export default KineticSculptureModal;
