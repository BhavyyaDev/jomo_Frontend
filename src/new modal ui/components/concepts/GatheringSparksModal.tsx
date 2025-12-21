
import React from 'react';
import { ModalProps } from '../../types';

const GatheringSparksModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-primaryDark relative overflow-hidden font-['Plus_Jakarta_Sans']">
      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-accent uppercase tracking-[0.3em]">Concept 01</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Gathering Sparks</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        
        {/* The Central Void */}
        <div className="relative w-32 h-32 md:w-48 md:h-48 flex items-center justify-center">
            {/* The destination circle (faint) */}
            <div className="absolute inset-0 border border-white/5 rounded-full scale-50 opacity-0 animate-[ping_3s_ease-in-out_infinite]" />
            <div className="w-2 h-2 bg-accent rounded-full shadow-[0_0_20px_#00dfd8] animate-pulse" />
            
            {/* Orbiting Particles (The Sparks) */}
            {/* We create multiple rings of particles simulating them being 'sucked' in */}
            {[...Array(3)].map((_, i) => (
              <div 
                key={i}
                className="absolute inset-0 rounded-full animate-[spin_4s_linear_infinite]"
                style={{ 
                  animationDuration: `${3 + i * 2}s`,
                  animationDirection: i % 2 === 0 ? 'normal' : 'reverse'
                }}
              >
                <div 
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1 md:w-1.5 md:h-1.5 bg-accent rounded-full shadow-[0_0_10px_#00dfd8]" 
                  style={{ top: `${10 + (i * 15)}%`, opacity: 0.6 + (i * 0.1) }} 
                />
                 <div 
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 md:w-1.5 md:h-1.5 bg-white rounded-full shadow-[0_0_10px_#ffffff]" 
                  style={{ bottom: `${10 + (i * 15)}%`, opacity: 0.4 }} 
                />
              </div>
            ))}

            {/* Drifting Particles (Random placement simulation) */}
            <div className="absolute inset-[-100%] animate-[spin_12s_linear_infinite]">
                 {[...Array(8)].map((_, i) => (
                    <div 
                        key={`outer-${i}`}
                        className="absolute w-1 h-1 bg-accent/60 rounded-full"
                        style={{
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            transform: `scale(${Math.random() + 0.5})`,
                        }}
                    />
                 ))}
            </div>
        </div>

        {/* Text */}
        <div className="mt-12 text-center space-y-2 z-10">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Igniting the Fuse</h3>
            <p className="text-textDim text-xs">Your campaign is in line. Gathering creative sparks...</p>
        </div>
      </div>
    </div>
  );
};

export default GatheringSparksModal;
