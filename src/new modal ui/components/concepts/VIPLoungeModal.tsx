
import React from 'react';
import { ModalProps } from '../../types';

const VIPLoungeModal: React.FC<ModalProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col h-full w-full bg-[#0a0a0a] relative overflow-hidden font-['Plus_Jakarta_Sans']">
      {/* Background - Subtle Noise/Texture */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10" />
      <div className="absolute top-[-20%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-accent/10 blur-[100px] rounded-full" />

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Queue Concept A</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">The VIP Lounge</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Animation Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative perspective-[1200px]">
        
        {/* The Glass Access Card */}
        <div className="relative group animate-[float_6s_ease-in-out_infinite]">
            <div 
                className="w-72 h-44 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-6 flex flex-col justify-between relative overflow-hidden"
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* Sheen Effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent translate-x-[-150%] animate-[sheen_3s_infinite]" />

                {/* Card Content */}
                <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                        <span className="text-[9px] text-accent font-black uppercase tracking-widest mb-1">Status</span>
                        <span className="text-white font-bold tracking-tight">Access Granted</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                        <div className="w-2 h-2 bg-accent rounded-full animate-pulse shadow-[0_0_10px_#00dfd8]" />
                    </div>
                </div>

                <div className="space-y-1">
                    <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    <div className="flex justify-between items-end pt-2">
                         <span className="text-[40px] leading-none font-black text-white/10 select-none">03</span>
                         <span className="text-[10px] text-white/40 font-mono">ID: STUDIO-88</span>
                    </div>
                </div>
            </div>

            {/* Reflection on floor */}
            <div className="absolute -bottom-12 left-8 right-8 h-4 bg-accent/20 blur-2xl opacity-40 rounded-[100%]" />
        </div>

        {/* Text Copy */}
        <div className="mt-16 text-center space-y-3 px-6 z-10">
            <h3 className="text-white font-bold uppercase tracking-[0.2em] text-sm bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/50">
                You are on the Guest List
            </h3>
            <p className="text-textDim text-xs font-medium leading-relaxed max-w-xs mx-auto">
                High festival traffic. Your spot is confirmed.<br/>
                <span className="text-accent/60">Preparing your private studio session...</span>
            </p>
        </div>
      </div>

      <style>{`
        @keyframes float {
            0%, 100% { transform: translateY(0px) rotateX(0deg); }
            50% { transform: translateY(-10px) rotateX(2deg); }
        }
        @keyframes sheen {
            0% { transform: translateX(-150%) skewX(-20deg); }
            40%, 100% { transform: translateX(200%) skewX(-20deg); }
        }
      `}</style>
    </div>
  );
};

export default VIPLoungeModal;
