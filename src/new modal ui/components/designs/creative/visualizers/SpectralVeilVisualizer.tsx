
import React from 'react';

const SpectralVeilVisualizer: React.FC<{ templateImage: string }> = ({ templateImage }) => {
  return (
    <div className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center">
       {/* Ghost Image */}
       <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20">
         <img src={templateImage} className="max-w-[80%] max-h-[80%] object-contain opacity-50 filter sepia brightness-50" />
      </div>

      {/* Light Curtains */}
      <div className="absolute inset-0 z-10 flex justify-between items-center opacity-50 blur-xl">
          {[...Array(12)].map((_, i) => (
              <div 
                key={i}
                className="h-[200%] w-[5%] bg-gradient-to-b from-transparent via-accent to-transparent animate-[veil_4s_ease-in-out_infinite]"
                style={{
                    animationDelay: `${i * 0.3}s`,
                    animationDuration: `${3 + Math.random() * 4}s`,
                    opacity: 0.3 + Math.random() * 0.4
                }}
              />
          ))}
      </div>

       {/* Scan Line */}
       <div className="absolute top-0 w-full h-[5px] bg-white/20 blur-md animate-[scanDown_3s_linear_infinite]" />

       <style>{`
        @keyframes veil {
            0%, 100% { transform: translateY(-20%) scaleY(1); }
            50% { transform: translateY(20%) scaleY(1.2); }
        }
        @keyframes scanDown {
            0% { top: -10%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 110%; opacity: 0; }
        }
       `}</style>
    </div>
  );
};

export default SpectralVeilVisualizer;
