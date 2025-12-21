
import React from 'react';

const CrystallineVisualizer: React.FC<{ templateImage: string }> = ({ templateImage }) => {
  return (
    <div className="relative w-full h-full bg-[#0a0a0a] overflow-hidden flex items-center justify-center">
      
      {/* Ghost Image - Distorted */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-30 mix-blend-overlay">
         <img src={templateImage} className="max-w-[90%] max-h-[90%] object-contain" />
      </div>

      {/* Rotating Prisms */}
      <div className="absolute inset-0 z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-white/5 rotate-45 animate-[spin_60s_linear_infinite]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-accent/10 rotate-12 animate-[spin_40s_linear_infinite_reverse]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-white/10 rotate-45 animate-[spin_30s_linear_infinite]" />
      </div>

      {/* Glass overlay effect */}
      <div className="absolute inset-0 z-20 backdrop-blur-[2px] bg-gradient-to-tr from-white/5 via-transparent to-accent/5" />

      {/* Floating Shards */}
      {[...Array(5)].map((_, i) => (
          <div 
            key={i}
            className="absolute bg-white/5 border border-white/20 backdrop-blur-md animate-[floatShard_10s_ease-in-out_infinite]"
            style={{
                width: `${50 + Math.random() * 100}px`,
                height: `${50 + Math.random() * 100}px`,
                top: `${Math.random() * 80}%`,
                left: `${Math.random() * 80}%`,
                animationDelay: `${i * 2}s`,
                clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
            }}
          />
      ))}

      <style>{`
        @keyframes spin {
            from { transform: translate(-50%, -50%) rotate(0deg); }
            to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes floatShard {
            0%, 100% { transform: translate(0,0) rotate(0deg); }
            50% { transform: translate(20px, -20px) rotate(10deg); }
        }
      `}</style>
    </div>
  );
};

export default CrystallineVisualizer;
