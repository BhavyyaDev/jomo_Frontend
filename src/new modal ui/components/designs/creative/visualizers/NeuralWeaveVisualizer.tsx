
import React from 'react';

const NeuralWeaveVisualizer: React.FC<{ templateImage: string }> = ({ templateImage }) => {
  return (
    <div className="relative w-full h-full bg-[#020202] overflow-hidden flex items-center justify-center">
      
      {/* Ghost Image - Pixellated/Tech */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20">
         <img src={templateImage} className="max-w-[70%] max-h-[70%] object-contain contrast-150 grayscale" style={{ imageRendering: 'pixelated' }} />
      </div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00dfd810_1px,transparent_1px),linear-gradient(to_bottom,#00dfd810_1px,transparent_1px)] bg-[size:40px_40px] z-10" />

      {/* Pulsing Nodes */}
      <div className="absolute inset-0 z-20">
          {[...Array(8)].map((_, i) => (
              <div 
                key={i}
                className="absolute w-2 h-2 bg-accent rounded-full shadow-[0_0_15px_#00dfd8] animate-pulse"
                style={{
                    top: `${20 + Math.random() * 60}%`,
                    left: `${20 + Math.random() * 60}%`,
                    animationDuration: `${1 + Math.random()}s`
                }}
              >
                {/* Connecting lines simulation */}
                <div className="absolute top-1/2 left-1/2 w-[100px] h-[1px] bg-gradient-to-r from-accent to-transparent origin-left rotate-[${Math.random() * 360}deg]" />
              </div>
          ))}
      </div>

      {/* Central Core */}
      <div className="absolute z-30 w-32 h-32 border border-accent/30 rounded-full flex items-center justify-center animate-[spin_10s_linear_infinite]">
         <div className="w-24 h-24 border border-white/20 rounded-full border-dashed animate-[spin_5s_linear_infinite_reverse]" />
      </div>

    </div>
  );
};

export default NeuralWeaveVisualizer;
