
import React from 'react';
import { ModalProps } from '../../types';

const ConductorsBatonModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-primaryDark relative overflow-hidden font-['Plus_Jakarta_Sans']">
      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-accent uppercase tracking-[0.3em]">Concept 03</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Conductor's Baton</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        
        {/* The Equalizer */}
        <div className="flex items-end justify-center gap-1.5 md:gap-3 h-24 md:h-32 mb-8">
            {[1, 2, 3, 4, 5].map((i) => (
                <div 
                    key={i}
                    className="w-3 md:w-5 bg-gradient-to-t from-accent/20 to-accent rounded-t-sm animate-[pulseHeight_2s_ease-in-out_infinite]"
                    style={{ 
                        animationDelay: `${i * 0.2}s`,
                        height: '30%' // Base height
                    }}
                />
            ))}
        </div>

        {/* Text */}
        <div className="text-center space-y-2 z-10">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Tuning the Orchestra</h3>
            <p className="text-textDim text-xs">Preparing audio-visual synthesizers for your moment...</p>
        </div>
      </div>

      <style>{`
        @keyframes pulseHeight {
            0%, 100% { height: 30%; opacity: 0.5; }
            50% { height: 100%; opacity: 1; box-shadow: 0 0 20px #00dfd8; }
        }
      `}</style>
    </div>
  );
};

export default ConductorsBatonModal;
