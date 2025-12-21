
import React, { useState, useEffect } from 'react';
import { SAMPLE_TEMPLATES } from '../../../constants';

// --- Configuration ---

const CYCLE_INTERVAL = 2000;
const TRANSITION_DURATION = 1000;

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

const DeckQueuePanel: React.FC = () => {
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
    // Calculate current slot based on step
    const slot = ((index - step) % 5 + 5) % 5;

    // Initial State Check
    const isInitialHidden = step === 0 && slot === 4;

    // CRITICAL: Delay z-index transition so the card stays in front during the drop, 
    // and stays in back during the return flight.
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
        zIndex: 0, 
        transform: 'translate3d(0, 115%, 20px) scale(1) rotate(5deg)',
        filter: 'blur(0px) brightness(1)',
        opacity: isInitialHidden ? 0 : 1, 
        transition: baseTransition
      }
    };

    return styles[slot];
  };

  return (
    <div className="flex flex-col h-full w-full relative overflow-hidden font-['Plus_Jakarta_Sans'] rounded-3xl bg-[#0a0a0a] border border-white/5 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_#1a1a1a_0%,_#000000_100%)]" />
      <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black via-black/80 to-transparent z-30 pointer-events-none" />

      {/* Deck Container */}
      <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden -translate-y-6">
        
        {/* Card Stage */}
        <div className="relative w-[70%] max-w-[260px] aspect-[4/5] perspective-[1000px]">
          
          {CARDS.map((card, index) => (
            <div
              key={card.uniqueId}
              className="absolute inset-0 rounded-xl overflow-hidden border border-white/10 shadow-2xl bg-[#151515]"
              style={getCardStyle(index)}
            >
              {/* Image Layer */}
              <img src={card.imageUrl} className="absolute inset-0 w-full h-full object-cover opacity-80" />
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

              {/* Minimalist Professional Content */}
              <div className="absolute inset-0 p-5 flex flex-col justify-between">
                
                {/* Top Badge */}
                <div className="flex justify-between items-start">
                  <div className="bg-black/40 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded text-[8px] font-black text-white uppercase tracking-widest">
                    {card.tag}
                  </div>
                </div>

                {/* Bottom Text */}
                <div>
                  <h3 className="text-xl font-black text-white uppercase italic leading-none mb-1">{card.title}</h3>
                  <p className="text-[9px] font-medium text-textDim uppercase tracking-widest border-l-2 border-accent pl-2">
                    {card.desc}
                  </p>
                </div>

              </div>
            </div>
          ))}

        </div>

      </div>

      {/* Text Copy */}
      <div className="absolute bottom-10 left-0 w-full text-center space-y-3 z-40 px-6">
        <h3 className="text-white font-bold uppercase tracking-[0.2em] text-xs animate-pulse">
            {HEADLINES[textIndex]}
        </h3>
        <p className="text-textDim text-[10px] font-medium leading-relaxed max-w-xs mx-auto">
            High festival traffic. Your spot is confirmed.<br/>
            <span className="text-accent/60">Queue ID: #8821-X</span>
        </p>
      </div>

    </div>
  );
};

export default DeckQueuePanel;
