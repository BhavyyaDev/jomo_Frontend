import React, { useState, useEffect } from 'react';

interface QueuedModalProps {
  jobId: string;
  templateName: string;
  onClose?: () => void;
}

// --- Configuration ---
const CYCLE_INTERVAL = 2000; // 1s for movement + 1s for reading
const TRANSITION_DURATION = 1000; // Slower, smoother movement

// Feature content to display on the cards
const DECK_FEATURES = [
  { title: 'High Fidelity', desc: '8K Resolution Export', tag: 'Quality' },
  { title: 'Smart Layout', desc: 'Auto-Adaptive Grids', tag: 'AI Layout' },
  { title: 'Brand Sync', desc: 'Color & Font Matching', tag: 'Identity' },
  { title: 'Instant Export', desc: 'Multi-Format Delivery', tag: 'Speed' },
  { title: 'Social Ready', desc: 'Optimized for Reach', tag: 'Viral' },
];

// Sample images for the deck cards
const SAMPLE_IMAGES = [
  'https://dalovinium-templates-bucket.s3.amazonaws.com/6a6e986c-332b-5ef8-b7bf-c4a890fa1f89.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/fa5da639-8185-5005-bd95-7fd272c70ca4.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/8a7a7fc0-705f-5d44-ad41-40c72ae34b00.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/2f8ada29-00fe-5ebc-aeee-43cd12470f26.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/38a88be4-e489-5abb-a8e3-8500e4651091.png',
];

// Ensure we always have 5 items for the stack logic
const CARDS = Array.from({ length: 5 }).map((_, i) => {
  const feature = DECK_FEATURES[i % DECK_FEATURES.length];
  return {
    ...feature,
    imageUrl: SAMPLE_IMAGES[i % SAMPLE_IMAGES.length],
    uniqueId: `card-${i}`,
  };
});

const HEADLINES = [
  'Reserving Creative Studio...',
  'You are on the Guest List',
  'Securing GPU Canvas...',
  'Awaiting Artist Assignment...',
];

export const QueuedModal: React.FC<QueuedModalProps> = ({
  jobId,
  templateName,
  onClose,
}) => {
  const [step, setStep] = useState(0);
  const [textIndex, setTextIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile view
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // --- Animation Loop ---
  useEffect(() => {
    const interval = setInterval(() => {
      setStep(prev => prev + 1);
    }, CYCLE_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  // Text Rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex(prev => (prev + 1) % HEADLINES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // --- Style Calculator ---
  const getCardStyle = (index: number) => {
    // 5 positions cycle: 0 -> 4 -> 3 -> 2 -> 1 -> 0
    // 0: Front
    // 1: Stack 1
    // 2: Stack 2
    // 3: Back (Behind stack)
    // 4: Down (Dropped)

    const slot = (((index - step) % 5) + 5) % 5;
    const isInitialHidden = step === 0 && slot === 4;

    const baseTransition = `transform ${TRANSITION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1), filter ${TRANSITION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${TRANSITION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1), z-index 0s linear ${TRANSITION_DURATION}ms`;

    // Use different drop distance for mobile vs desktop
    const dropDistance = isMobile ? '140%' : '115%';

    const styles: Record<number, React.CSSProperties> = {
      // SLOT 0: FRONT
      0: {
        zIndex: 40,
        transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
        filter: 'blur(0px) brightness(1)',
        opacity: 1,
        transition: baseTransition,
      },
      // SLOT 1: STACK 1
      1: {
        zIndex: 30,
        transform: 'translate3d(-8%, -6%, -20px) scale(0.95) rotate(-4deg)',
        filter: 'blur(1px) brightness(0.9)',
        opacity: 0.9,
        transition: baseTransition,
      },
      // SLOT 2: STACK 2
      2: {
        zIndex: 20,
        transform: 'translate3d(-16%, -12%, -40px) scale(0.9) rotate(-8deg)',
        filter: 'blur(2px) brightness(0.8)',
        opacity: 0.8,
        transition: baseTransition,
      },
      // SLOT 3: BACK (Target for returning card)
      3: {
        zIndex: 10,
        transform: 'translate3d(-24%, -18%, -60px) scale(0.85) rotate(-12deg)',
        filter: 'blur(4px) brightness(0.6)',
        opacity: 0.6,
        transition: baseTransition,
      },
      // SLOT 4: DOWN (Dropped State) - Different for mobile vs desktop
      4: {
        zIndex: 0,
        transform: `translate3d(0, ${dropDistance}, 20px) scale(1) rotate(5deg)`,
        filter: 'blur(0px) brightness(1)',
        opacity: isInitialHidden ? 0 : 1,
        transition: baseTransition,
      },
    };

    return styles[slot];
  };

  return (
    <div className="fixed inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-[#0a0a0a] font-['Plus_Jakarta_Sans']">
      {/* Background Ambience */}
      <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_#1a1a1a_0%,_#000000_100%)]' />
      <div className='pointer-events-none absolute inset-x-0 bottom-0 z-[50] h-40 bg-gradient-to-t from-black via-black/80 to-transparent' />

      {/* Header */}
      <div className='absolute left-0 top-0 z-40 flex w-full items-start justify-between p-6'>
        <div>
          <span className='text-[10px] font-black uppercase tracking-[0.3em] text-white/30'>
            Queue Status
          </span>
          <h2 className='text-2xl font-black uppercase italic tracking-tighter text-white'>
            {templateName}
          </h2>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className='rounded-full bg-white/5 p-2 transition-colors hover:bg-white/10'
          >
            <svg
              className='h-6 w-6 text-white'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M6 18L18 6M6 6l12 12'
              />
            </svg>
          </button>
        )}
      </div>

      {/* Deck Container - Shifted UP (-translate-y-12) to make space for text */}
      <div className='relative flex flex-1 flex-col items-center justify-center overflow-hidden'>
        {/* Card Stage - Centered, 70% width constrained */}
        <div className='perspective-[1000px] relative aspect-[4/5] w-[70vw] max-w-[300px]'>
          {CARDS.map((card, index) => (
            <div
              key={card.uniqueId}
              className='absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-[#151515] shadow-2xl'
              style={getCardStyle(index)}
            >
              {/* Image Layer */}
              <img
                src={card.imageUrl}
                alt={card.title}
                className='absolute inset-0 h-full w-full object-cover opacity-80'
              />

              {/* Gradient Overlay */}
              <div className='absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent' />

              {/* Minimalist Professional Content */}
              <div className='absolute inset-0 flex flex-col justify-between p-6'>
                {/* Top Badge */}
                <div className='flex items-start justify-between'>
                  <div className='rounded border border-white/10 bg-black/40 px-2 py-1 text-[9px] font-black uppercase tracking-widest text-white backdrop-blur-md'>
                    {card.tag}
                  </div>
                  {/* Decorative Icon */}
                  <div className='flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-white/5'>
                    <div className='h-1.5 w-1.5 animate-pulse rounded-full bg-accent' />
                  </div>
                </div>

                {/* Bottom Text */}
                <div>
                  <h3 className='mb-1 text-2xl font-black uppercase italic leading-none text-white'>
                    {card.title}
                  </h3>
                  <p className='border-l-2 border-accent pl-2 text-[10px] font-medium uppercase tracking-widest text-textDim'>
                    {card.desc}
                  </p>
                </div>
              </div>

              {/* Shine Effect */}
              <div className='pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0' />
            </div>
          ))}
        </div>
      </div>

      {/* Text Copy - Lowered and separated from deck */}
      <div className='absolute bottom-12 left-0 z-[55] w-full space-y-3 px-6 text-center'>
        <h3 className='animate-pulse text-sm font-bold uppercase tracking-[0.2em] text-white'>
          {HEADLINES[textIndex]}
        </h3>
        <p className='mx-auto max-w-xs text-xs font-medium leading-relaxed text-textDim'>
          High festival traffic. Your spot is confirmed.
          <br />
          <span className='text-accent/60'>Job ID: {jobId.slice(-8)}</span>
        </p>
      </div>
    </div>
  );
};
