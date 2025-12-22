import React from 'react';

export const QueuedAnimation: React.FC = () => {
  return (
    <div className='relative h-full w-full overflow-hidden'>
      {/* Gradient Background */}
      <div
        className='animate-wave-gradient absolute inset-0 bg-gradient-to-br from-teal-500 via-cyan-500 to-blue-500'
        style={{ backgroundSize: '200% 200%' }}
      />

      {/* Floating Particles */}
      <div className='absolute inset-0'>
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className='animate-float-gentle absolute h-2 w-2 rounded-full bg-white/60'
            style={{
              left: `${i * 25}%`,
              animationDelay: `${(i - 1) * 1.5}s`,
            }}
          />
        ))}
      </div>

      {/* Center Content */}
      <div className='absolute inset-0 flex flex-col items-center justify-center'>
        {/* Hourglass Icon */}
        <div className='animate-gentle-rotate mb-4 text-5xl'>⏳</div>

        {/* Text */}
        <p className='px-4 text-center text-lg font-semibold text-white'>
          Your request is in the queue
        </p>
        <p className='mt-2 px-4 text-center text-sm text-white/80'>
          Processing will start shortly...
        </p>
      </div>

      <style>{`
        @keyframes wave-gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes float-gentle {
          0% {
            transform: translateY(0) translateX(0);
            opacity: 0;
          }
          10% { opacity: 0.6; }
          50% { opacity: 0.8; }
          90% { opacity: 0.6; }
          100% {
            transform: translateY(-80px) translateX(15px);
            opacity: 0;
          }
        }
        
        @keyframes gentle-rotate {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(15deg); }
          75% { transform: rotate(-15deg); }
        }
        
        .animate-wave-gradient {
          animation: wave-gradient 8s ease-in-out infinite;
        }
        
        .animate-float-gentle {
          animation: float-gentle 6s ease-in-out infinite;
        }
        
        .animate-gentle-rotate {
          animation: gentle-rotate 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
