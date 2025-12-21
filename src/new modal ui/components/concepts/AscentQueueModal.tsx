
import React from 'react';
import { ModalProps } from '../../types';

const AscentQueueModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-[#050a09] relative overflow-hidden font-['Plus_Jakarta_Sans']">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#001a1a] to-[#050a09]" />

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-accent/50 uppercase tracking-[0.3em]">Queue State A</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Ascent</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative w-full">
        
        {/* Floating Lanterns Layer */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
           {/* Background Lanterns (Blurry, far away) */}
           {[...Array(6)].map((_, i) => (
             <div 
               key={`bg-${i}`}
               className="absolute rounded-t-xl rounded-b-md bg-gradient-to-b from-accent/20 to-transparent blur-[2px] animate-[floatUp_15s_linear_infinite]"
               style={{
                 width: `${20 + Math.random() * 20}px`,
                 height: `${30 + Math.random() * 30}px`,
                 left: `${Math.random() * 100}%`,
                 bottom: '-10%',
                 animationDelay: `${Math.random() * 10}s`,
                 opacity: 0.3
               }}
             />
           ))}
        </div>

        {/* User's "Job" Lantern (Hero Element) */}
        <div className="relative z-10 flex flex-col items-center">
            <div className="relative animate-[floatBob_4s_ease-in-out_infinite]">
                {/* Lantern Body */}
                <div className="w-24 h-32 md:w-32 md:h-44 bg-gradient-to-b from-accent to-accentMuted rounded-t-[3rem] rounded-b-[1rem] shadow-[0_0_50px_rgba(0,223,216,0.4)] flex flex-col items-center justify-end pb-4 relative overflow-hidden">
                    {/* Inner Glow */}
                    <div className="absolute inset-4 bg-white/20 blur-xl rounded-full" />
                    
                    {/* Pattern Overlay */}
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay" />
                    
                    <span className="text-[10px] font-black text-primaryDark uppercase tracking-widest z-10 bg-white/20 px-2 py-1 rounded">#04</span>
                </div>
                {/* Flame/Light Source */}
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-4 bg-accent blur-xl opacity-50 animate-pulse" />
            </div>

            {/* Status Text */}
            <div className="mt-12 text-center space-y-3">
                <h3 className="text-white font-bold uppercase tracking-[0.2em] text-sm animate-pulse">Lifting Your Vision</h3>
                <p className="text-textDim text-xs max-w-[250px] mx-auto leading-relaxed">
                    Your campaign is rising through the queue. <br/>
                    <span className="text-accent">Estimated lift-off: 2 mins</span>
                </p>
            </div>
        </div>

      </div>

      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-120vh); opacity: 0; }
        }
        @keyframes floatBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
      `}</style>
    </div>
  );
};

export default AscentQueueModal;
