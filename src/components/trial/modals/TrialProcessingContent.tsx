import React, { useEffect, useState } from 'react';
import { BackgroundGradientAnimation } from '../../ui/background-gradient-animation';

interface TrialProcessingContentProps {
  jobData: any;
}

// Time estimate for 1x quality (default for trial)
const QUALITY_TIME_ESTIMATE = 120; // 2 minutes in seconds

const SYSTEM_STEPS = [
  'Analyzing Geometry',
  'Neural Synthesis',
  'Color Grading',
  'Refining Details',
  'Final Polish',
];

/**
 * Trial Processing Content Component
 * Shows gradient blob animation with progress for processing state
 * Uses 1x quality (120 seconds) for progress calculation
 * Progress caps at 95% until status changes
 */
export const TrialProcessingContent: React.FC<TrialProcessingContentProps> = ({
  jobData,
}) => {
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Progress calculation based on 1x quality (120 seconds)
  useEffect(() => {
    const intervalTime = 100; // Update every 100ms
    const totalSteps = (QUALITY_TIME_ESTIMATE * 1000) / intervalTime;

    let currentStep = 0;

    const timer = setInterval(() => {
      if (isPaused) return;

      currentStep++;
      let newProgress = (currentStep / totalSteps) * 100;

      // Cap at 95% if still processing
      if (newProgress >= 95) {
        newProgress = 95;
        setIsPaused(true);
      } else {
        newProgress = Math.min(newProgress, 100);
      }

      setProgress(newProgress);

      // Update step index based on progress
      const logStage = Math.floor(
        (newProgress / 100) * (SYSTEM_STEPS.length - 1)
      );
      setStepIndex(logStage);
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <>
      {/* --- DESKTOP CONTENT --- */}
      <div className='no-scrollbar hidden flex-1 flex-col space-y-12 overflow-y-auto p-12 md:flex'>
        {/* Desktop Header */}
        <div className='hidden items-start justify-between pb-0 md:flex'>
          <div>
            <h2 className='mb-2 text-4xl font-black uppercase italic tracking-tighter text-white'>
              Processing Job
            </h2>
            <p className='flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-accent'>
              <span className='h-2 w-2 animate-pulse rounded-full bg-white' />
              ID: {jobData?._id?.slice(-8) || 'Loading...'}
            </p>
          </div>
        </div>

        {/* Status Section */}
        <section className='relative'>
          <div className='mb-4 flex items-baseline justify-between border-b border-white/5 pb-4'>
            <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
              STATUS
            </span>
            <div className='text-right'>
              <span className='text-5xl font-black leading-none tracking-tighter text-white'>
                {Math.floor(progress)}%
              </span>
            </div>
          </div>
          <div className='flex items-center justify-between'>
            <p className='text-xs font-medium uppercase tracking-widest text-textDim'>
              {SYSTEM_STEPS[stepIndex]}...
            </p>
            <div className='h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-accent' />
          </div>
        </section>

        {/* Parameters Section */}
        <section>
          <div className='mb-6 border-b border-white/5 pb-2'>
            <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
              PARAMETERS
            </span>
          </div>
          <div className='grid grid-cols-3 gap-4'>
            <div className='rounded-xl border border-white/5 bg-primaryDark/50 p-4'>
              <span className='mb-1 block text-[9px] font-black uppercase tracking-widest text-white/30'>
                Strategy
              </span>
              <span className='text-sm font-bold text-white'>Wishing</span>
            </div>
            <div className='rounded-xl border border-white/5 bg-primaryDark/50 p-4'>
              <span className='mb-1 block text-[9px] font-black uppercase tracking-widest text-white/30'>
                Aspect
              </span>
              <span className='text-sm font-bold text-white'>1:1</span>
            </div>
            <div className='rounded-xl border border-white/5 bg-primaryDark/50 p-4'>
              <span className='mb-1 block text-[9px] font-black uppercase tracking-widest text-white/30'>
                Scale
              </span>
              <span className='text-sm font-bold text-accent'>1X</span>
            </div>
          </div>
        </section>

        {/* Base Images Preview (Skeleton) */}
        <section className='pb-4'>
          <div className='mb-6 border-b border-white/5 pb-2'>
            <span className='text-sm font-black uppercase tracking-[0.2em] text-white/50'>
              BASE IMAGES
            </span>
          </div>
          <div className='grid grid-cols-4 gap-3'>
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className='aspect-[4/5] animate-pulse rounded-lg border border-white/5 bg-white/5'
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        </section>
      </div>

      {/* --- MOBILE CONTENT --- */}
      <div className='pointer-events-auto w-full bg-gradient-to-t from-black/90 to-transparent p-6 pt-20 md:hidden'>
        <div className='mb-2 flex items-end justify-between'>
          <span className='text-xs font-black uppercase tracking-widest text-white'>
            Processing...
          </span>
          <span className='text-4xl font-black text-white'>
            {Math.floor(progress)}%
          </span>
        </div>
        <div className='h-1 w-full overflow-hidden rounded-full bg-white/10'>
          <div
            className='h-full bg-accent transition-all duration-300'
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className='mt-2 truncate font-mono text-[10px] text-white/50'>
          {SYSTEM_STEPS[stepIndex]}
        </p>
      </div>
    </>
  );
};

/**
 * Left Section Component - Gradient Blob Animation
 */
export const TrialProcessingLeftSection: React.FC = () => {
  return (
    <div className='absolute inset-0 h-full w-full'>
      <div className='animate-fill-disperse absolute inset-0 z-0'>
        <BackgroundGradientAnimation
          gradientBackgroundStart='15, 23, 22'
          gradientBackgroundEnd='5, 10, 10'
          firstColor='0, 223, 216' // Cyan (Accent)
          secondColor='79, 70, 229' // Indigo
          thirdColor='59, 130, 246' // Blue
          fourthColor='168, 85, 247' // Purple
          fifthColor='0, 223, 216' // Cyan
          pointerColor='0, 223, 216'
          size='80%'
          blendingValue='hard-light'
          interactive={true}
          containerClassName='w-full h-full opacity-80'
        />
      </div>
      {/* Text Overlay */}
      <div className='pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center p-6'>
        <h3 className='animate-pulse text-center text-3xl font-black uppercase italic tracking-tighter text-white drop-shadow-lg md:text-3xl'>
          Generating
          <br />
          Visuals
        </h3>
      </div>
    </div>
  );
};
