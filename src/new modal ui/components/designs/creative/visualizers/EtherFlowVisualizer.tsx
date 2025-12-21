
import React from 'react';

const EtherFlowVisualizer: React.FC<{ templateImage: string }> = ({ templateImage }) => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#050505]">
      {/* Ghost Image Layer - Deeply blended */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20 mix-blend-soft-light">
         <img src={templateImage} className="max-w-[80%] max-h-[80%] object-contain blur-sm" />
      </div>

      {/* Fluid Orbs */}
      <div className="absolute inset-0 z-10 filter blur-[80px] opacity-60">
        {/* Orb 1: Accent (Cyan) */}
        <div className="absolute top-[-20%] left-[-20%] w-[70%] h-[70%] bg-accent rounded-full opacity-60 animate-[drift_15s_infinite_alternate]" />
        
        {/* Orb 2: Deep Teal */}
        <div className="absolute bottom-[-20%] right-[-20%] w-[70%] h-[70%] bg-[#008080] rounded-full opacity-60 animate-[drift_12s_infinite_alternate_reverse]" />
        
        {/* Orb 3: Purple (Complementary depth) */}
        <div className="absolute top-[30%] left-[30%] w-[50%] h-[50%] bg-indigo-900 rounded-full opacity-50 animate-[pulse_8s_infinite]" />
      </div>

      {/* Noise Overlay for Texture */}
      <div className="absolute inset-0 z-20 opacity-[0.05] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      {/* CSS Animations */}
      <style>{`
        @keyframes drift {
          0% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(10%, 15%) rotate(10deg); }
          100% { transform: translate(-5%, -10%) rotate(-5deg); }
        }
      `}</style>
    </div>
  );
};

export default EtherFlowVisualizer;
