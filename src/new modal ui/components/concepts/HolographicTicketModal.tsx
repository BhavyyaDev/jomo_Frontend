
import React from 'react';
import { ModalProps } from '../../types';

const HolographicTicketModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-primaryDark relative overflow-hidden font-['Plus_Jakarta_Sans'] perspective-1000">
      {/* Background Gradient Mesh */}
      <div className="absolute top-[-20%] right-[-20%] w-[50%] h-[50%] bg-accent/10 blur-[100px] rounded-full" />
      <div className="absolute bottom-[-20%] left-[-20%] w-[50%] h-[50%] bg-purple-500/10 blur-[100px] rounded-full" />

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-accent uppercase tracking-[0.3em]">Concept 02</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Holographic Ticket</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative perspective-[1000px]">
        
        {/* The 3D Ticket */}
        <div className="group relative w-64 h-36 md:w-80 md:h-48 transition-transform duration-500 hover:scale-105">
            {/* Card Body with 3D Rotate */}
            <div 
                className="absolute inset-0 bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col justify-between p-6"
                style={{ 
                    transform: 'rotateY(-10deg) rotateX(10deg)',
                    transformStyle: 'preserve-3d' 
                }}
            >
                {/* Holographic Sheen Overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent translate-x-[-100%] animate-[shimmer_2.5s_infinite]" />
                
                {/* Ticket Content */}
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <div className="text-[9px] font-black text-white/40 uppercase tracking-widest">Admit One</div>
                        <div className="text-lg md:text-xl font-black text-white uppercase italic">Brand<br/>Studio</div>
                    </div>
                    <div className="w-8 h-8 md:w-10 md:h-10 border border-white/20 rounded-full flex items-center justify-center">
                        <span className="text-accent font-black text-xs">#1</span>
                    </div>
                </div>

                <div className="flex justify-between items-end border-t border-white/10 pt-3">
                    <div className="text-[8px] font-mono text-accent">ID: Q-8921</div>
                    <div className="flex gap-1">
                        {[1,2,3,4].map(i => <div key={i} className="w-0.5 h-3 bg-white/20" />)}
                    </div>
                </div>
            </div>

            {/* Reflection/Shadow beneath */}
            <div 
                className="absolute -bottom-10 left-4 right-4 h-4 bg-accent/20 blur-xl rounded-full" 
                style={{ transform: 'rotateY(-10deg) rotateX(10deg)' }}
            />
        </div>

        {/* Text */}
        <div className="mt-16 text-center space-y-2 z-10">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Reservation Confirmed</h3>
            <p className="text-textDim text-xs">You are next in line for the Studio. Please hold...</p>
        </div>
      </div>
      
      <style>{`
        @keyframes shimmer {
            0% { transform: translateX(-150%) skewX(-20deg); }
            50% { transform: translateX(150%) skewX(-20deg); }
            100% { transform: translateX(150%) skewX(-20deg); }
        }
      `}</style>
    </div>
  );
};

export default HolographicTicketModal;
