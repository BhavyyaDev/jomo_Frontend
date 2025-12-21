
import React from 'react';
import { ModalProps } from '../../types';

const IgniteQueueModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-[#080808] relative overflow-hidden font-['Plus_Jakarta_Sans']">
      
      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-orange-500/50 uppercase tracking-[0.3em]">Queue State C</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Ignite</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative px-8">
        
        {/* The Fuse Container */}
        <div className="w-full max-w-md relative h-2">
            {/* Track */}
            <div className="absolute inset-0 bg-white/10 rounded-full" />
            
            {/* Burning Path (Progress) */}
            <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-600 via-orange-400 to-yellow-200 rounded-full w-[0%] animate-[burn_4s_linear_infinite]" />

            {/* The Spark (Head) */}
            <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_20px_#f97316] animate-[travel_4s_linear_infinite]">
                 {/* Spark Particles */}
                 <div className="absolute inset-0 animate-ping opacity-75 bg-orange-500 rounded-full" />
                 {[...Array(6)].map((_, i) => (
                    <div 
                        key={i}
                        className="absolute top-1/2 left-1/2 w-1 h-1 bg-yellow-200 rounded-full animate-[sparkle_0.5s_linear_infinite]"
                        style={{
                            transform: `translate(-50%, -50%) rotate(${i * 60}deg) translateX(${6}px)`,
                            animationDelay: `${Math.random() * 0.2}s`
                        }}
                    />
                 ))}
            </div>
        </div>

        {/* Text */}
        <div className="mt-16 text-center space-y-4">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Sparking The Fuse</h3>
            <p className="text-textDim text-xs opacity-70">
                The grand finale is loading. <br/>
                Creation begins in moments.
            </p>
        </div>
      </div>

      <style>{`
        @keyframes burn {
            0% { width: 0%; }
            100% { width: 100%; }
        }
        @keyframes travel {
            0% { left: 0%; }
            100% { left: 100%; }
        }
        @keyframes sparkle {
            0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            100% { opacity: 0; transform: translate(-50%, -50%) scale(0) translate(${Math.random() * 10}px, ${Math.random() * 10}px); }
        }
      `}</style>
    </div>
  );
};

export default IgniteQueueModal;
