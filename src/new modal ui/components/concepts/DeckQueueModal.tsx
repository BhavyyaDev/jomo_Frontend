
import React, { useState, useEffect } from 'react';
import { ModalProps } from '../../types';
import { SAMPLE_TEMPLATES } from '../../constants';

// --- Configuration ---

const CYCLE_INTERVAL = 2000;  // 1s for movement + 1s for reading
const TRANSITION_DURATION = 1000; // Slower, smoother movement

// Feature content to display on the cards
const DECK_FEATURES = [
  { title: "High Fidelity", desc: "8K Resolution Export", tag: "Quality" },
  { title: "Smart Layout", desc: "Auto-Adaptive Grids", tag: "AI Layout" },
  { title: "Brand Sync", desc: "Color & Font Matching", tag: "Identity" },
  { title: "Instant Export", desc: "Multi-Format Delivery", tag: "Speed" },
  { title: "Social Ready", desc: "Optimized for Reach", tag: "Viral" },
];

// Ensure we always have 5 items for the stack logic
const CARDS = Array.from({ length: 5 }).map((_, i) => {
  const template = SAMPLE_TEMPLATES[i % SAMPLE_TEMPLATES.length];
  const feature = DECK_FEATURES[i % DECK_FEATURES.length];
  return { ...template, ...feature, uniqueId: `card-${i}` };
});

const HEADLINES = [
  "Reserving Creative Studio...",
  "You are on the Guest List",
  "Securing GPU Canvas...",
  "Awaiting Artist Assignment..."
];

const DeckQueueModal: React.FC<ModalProps> = ({ onClose }) => {
  const [step, setStep] = useState(0);
  const [textIndex, setTextIndex] = useState(0);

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
      setTextIndex((prev) => (prev + 1) % HEADLINES.length);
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
    
    const slot = ((index - step) % 5 + 5) % 5;
    const isInitialHidden = step === 0 && slot === 4;

    // CRITICAL: We delay the z-index change by the duration of the transition.
    // When dropping (0 -> 4): Card stays Z=40 during the 1s drop, then switches to Z=0 at the bottom.
    // When returning (4 -> 3): Card stays Z=0 during the 1s return (flying behind stack), then switches to Z=10.
    const baseTransition = `transform ${TRANSITION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1), filter ${TRANSITION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${TRANSITION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1), z-index 0s linear ${TRANSITION_DURATION}ms`;

    const styles: Record<number, React.CSSProperties> = {
      // SLOT 0: FRONT
      0: {
        zIndex: 40,
        transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
        filter: 'blur(0px) brightness(1)',
        opacity: 1,
        transition: baseTransition
      },
      // SLOT 1: STACK 1
      1: {
        zIndex: 30,
        transform: 'translate3d(-8%, -6%, -20px) scale(0.95) rotate(-4deg)',
        filter: 'blur(1px) brightness(0.9)',
        opacity: 0.9,
        transition: baseTransition
      },
      // SLOT 2: STACK 2
      2: {
        zIndex: 20,
        transform: 'translate3d(-16%, -12%, -40px) scale(0.9) rotate(-8deg)',
        filter: 'blur(2px) brightness(0.8)',
        opacity: 0.8,
        transition: baseTransition
      },
      // SLOT 3: BACK (Target for returning card)
      3: {
        zIndex: 10,
        transform: 'translate3d(-24%, -18%, -60px) scale(0.85) rotate(-12deg)',
        filter: 'blur(4px) brightness(0.6)',
        opacity: 0.6,
        transition: baseTransition
      },
      // SLOT 4: DOWN (Dropped State)
      4: {
        zIndex: 0, // Lowest Z-index, but applied AFTER delay so it drops in front
        // 115% ensures it clears the card behind it
        transform: 'translate3d(0, 115%, 20px) scale(1) rotate(5deg)',
        filter: 'blur(0px) brightness(1)',
        opacity: isInitialHidden ? 0 : 1, 
        transition: baseTransition
      }
    };

    return styles[slot];
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0a0a0a] relative overflow-hidden font-['Plus_Jakarta_Sans']">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#1a1a1a_0%,_#000000_100%)]" />
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-black via-black/80 to-transparent z-30 pointer-events-none" />

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-40 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Queue Concept A</span>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">The Deck</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Deck Container - Shifted UP (-translate-y-12) to make space for text */}
      <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden -translate-y-12">
        
        {/* Card Stage - Centered, 70% width constrained */}
        <div className="relative w-[70vw] max-w-[300px] aspect-[4/5] perspective-[1000px]">
          
          {CARDS.map((card, index) => (
            <div
              key={card.uniqueId}
              className="absolute inset-0 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-[#151515]"
              style={getCardStyle(index)}
            >
              {/* Image Layer */}
              <img src={card.imageUrl} className="absolute inset-0 w-full h-full object-cover opacity-80" />
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

              {/* Minimalist Professional Content */}
              <div className="absolute inset-0 p-6 flex flex-col justify-between">
                
                {/* Top Badge */}
                <div className="flex justify-between items-start">
                  <div className="bg-black/40 backdrop-blur-md border border-white/10 px-2 py-1 rounded text-[9px] font-black text-white uppercase tracking-widest">
                    {card.tag}
                  </div>
                  {/* Decorative Icon */}
                  <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center bg-white/5">
                    <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
                  </div>
                </div>

                {/* Bottom Text */}
                <div>
                  <h3 className="text-2xl font-black text-white uppercase italic leading-none mb-1">{card.title}</h3>
                  <p className="text-[10px] font-medium text-textDim uppercase tracking-widest border-l-2 border-accent pl-2">
                    {card.desc}
                  </p>
                </div>

              </div>
              
              {/* Shine Effect - Only visible when card is Front (Slot 0) */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 animate-pulse pointer-events-none" />
            </div>
          ))}

        </div>

      </div>

      {/* Text Copy - Lowered and separated from deck */}
      <div className="absolute bottom-12 left-0 w-full text-center space-y-3 z-40 px-6">
        <h3 className="text-white font-bold uppercase tracking-[0.2em] text-sm animate-pulse">
            {HEADLINES[textIndex]}
        </h3>
        <p className="text-textDim text-xs font-medium leading-relaxed max-w-xs mx-auto">
            High festival traffic. Your spot is confirmed.<br/>
            <span className="text-accent/60">Preparing high-fidelity assets for your campaign.</span>
        </p>
      </div>

    </div>
  );
};

export default DeckQueueModal;
