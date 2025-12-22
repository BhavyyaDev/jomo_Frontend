import React from 'react';
import { Mascot } from './Mascot';

export const ProcessingAnimation: React.FC = () => {
  return (
    <div className='relative h-full w-full overflow-hidden'>
      {/* Radial Gradient Background */}
      <div className='animate-pulse-radial bg-radial-processing absolute inset-0' />

      {/* Floating Particles (Multiple sizes) */}
      <div className='absolute inset-0'>
        {[1, 2, 3, 4, 5, 6].map(i => {
          const sizeClass =
            i % 3 === 0
              ? 'particle-large'
              : i % 2 === 0
                ? 'particle-medium'
                : 'particle-small';
          return (
            <div
              key={i}
              className={`absolute rounded-full ${sizeClass} animate-float-fast`}
              style={{
                left: `${10 + i * 15}%`,
                animationDelay: `${(i - 1) * 0.5}s`,
              }}
            />
          );
        })}
      </div>

      {/* Center Content */}
      <div className='absolute inset-0 flex flex-col items-center justify-center'>
        {/* Mascot with Glow */}
        <div className='animate-pulse-mascot relative'>
          {/* Glowing ring */}
          <div
            className='animate-glow-pulse absolute inset-0 -m-5 rounded-full'
            style={{
              background:
                'radial-gradient(circle, rgba(20, 184, 166, 0.4) 0%, rgba(6, 182, 212, 0.2) 50%, transparent 100%)',
            }}
          />

          {/* Mascot */}
          <div className='relative z-10'>
            <Mascot size='xl' animate={true} />
          </div>

          {/* Sparkles */}
          {[1, 2, 3, 4].map(i => (
            <div
              key={i}
              className='animate-sparkle-twinkle absolute h-1 w-1 rounded-full bg-white'
              style={{
                top: i === 1 ? '0' : i === 3 ? 'auto' : '25%',
                bottom: i === 3 ? '0' : 'auto',
                left: i === 4 ? '0' : i === 1 || i === 3 ? '50%' : 'auto',
                right: i === 2 ? '0' : 'auto',
                animationDelay: `${(i - 1) * 0.2}s`,
              }}
            />
          ))}
        </div>

        {/* Text */}
        <p className='mt-6 px-4 text-center text-lg font-semibold text-white'>
          Hold tight, magic in progress!
        </p>
        <p className='mt-2 px-4 text-center text-sm text-white/80'>
          Creating something amazing...
        </p>
      </div>

      <style>{`
        .bg-radial-processing {
          background: radial-gradient(
            circle at center,
            #14b8a6 0%,
            #06b6d4 30%,
            #0891b2 60%,
            #2563eb 100%
          );
        }
        
        @keyframes pulse-radial {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.95;
          }
        }
        
        .animate-pulse-radial {
          animation: pulse-radial 3s ease-in-out infinite;
        }
        
        .particle-small {
          width: 6px;
          height: 6px;
          background: rgba(255, 255, 255, 0.8);
        }
        
        .particle-medium {
          width: 10px;
          height: 10px;
          background: rgba(255, 255, 255, 0.6);
        }
        
        .particle-large {
          width: 14px;
          height: 14px;
          background: rgba(255, 255, 255, 0.4);
        }
        
        @keyframes float-fast {
          0% {
            transform: translateY(0) translateX(0) scale(0.5);
            opacity: 0;
          }
          10% {
            opacity: 1;
            transform: scale(1);
          }
          90% { opacity: 1; }
          100% {
            transform: translateY(-120px) translateX(30px) scale(0.5);
            opacity: 0;
          }
        }
        
        .animate-float-fast {
          animation: float-fast 3s ease-in-out infinite;
        }
        
        @keyframes pulse-mascot {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        
        .animate-pulse-mascot {
          animation: pulse-mascot 2s ease-in-out infinite;
        }
        
        @keyframes glow-pulse {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }
        
        .animate-glow-pulse {
          animation: glow-pulse 2s ease-in-out infinite;
        }
        
        @keyframes sparkle-twinkle {
          0%, 100% {
            opacity: 0;
            transform: scale(0);
          }
          50% {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-sparkle-twinkle {
          animation: sparkle-twinkle 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
