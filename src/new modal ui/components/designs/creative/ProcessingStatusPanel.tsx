import React, { useEffect, useState } from 'react';
import { Template, PosterType } from '../../../types';
import { BackgroundGradientAnimation } from '../../ui/background-gradient-animation';

interface Props {
  jobId: string;
  template: Template;
  config: {
    posterType: PosterType;
    aspectRatio: string;
    quality: number;
  };
  mode: 'generation' | 'enhancement';
  onEnhance: (selectedUrl: string) => void;
  errorMsg?: string | null;
  onClearError?: () => void;
}

const SYSTEM_STEPS_GEN = [
  "Analyzing Geometry",
  "Neural Synthesis",
  "Color Grading",
  "Refining Details",
  "Final Polish"
];

const SYSTEM_STEPS_ENHANCE = [
  "Upscaling Resolution",
  "Denoising Texture",
  "Enhancing Lighting",
  "Brand Calibration",
  "Finalizing Output"
];

const ProcessingStatusPanel: React.FC<Props> = ({ jobId, template, config, mode, onEnhance, errorMsg, onClearError }) => {
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showMobileInfoDrawer, setShowMobileInfoDrawer] = useState(false);
  
  // Immersive Mode State (Mobile)
  const [isImmersiveMode, setIsImmersiveMode] = useState(false);

  // Animation State for Enhance Button
  const [isExploding, setIsExploding] = useState(false);
  const [particles, setParticles] = useState<{id: number, style: React.CSSProperties}[]>([]);

  // Initialize particles for the Stardust effect
  useEffect(() => {
    const newParticles = Array.from({ length: 32 }).map((_, i) => {
        const angle = (i * (360/32)) + (Math.random() * 30 - 15);
        const distance = 160 + Math.random() * 180; 
        const size = 2 + Math.random() * 4;
        const tx = Math.cos(angle * Math.PI / 180) * distance;
        const ty = Math.sin(angle * Math.PI / 180) * distance;
        
        // TEAL COLOR PALETTE
        const colors = ['#00dfd8', '#33fff9', '#008080', '#ffffff'];
        const selectedColor = colors[Math.floor(Math.random() * colors.length)];

        return {
            id: i,
            style: {
                '--tx': `${tx}px`,
                '--ty': `${ty}px`,
                width: `${size}px`,
                height: `${size}px`,
                left: '50%',
                top: '50%',
                backgroundColor: selectedColor,
                borderRadius: Math.random() > 0.5 ? '50%' : '1px', 
                boxShadow: `0 0 8px ${selectedColor}`,
                animationDelay: '0s'
            } as React.CSSProperties
        };
    });
    setParticles(newParticles);
  }, []);

  // Monitor Error State to Reset Button
  useEffect(() => {
    // If an error exists and we are currently loading (exploding), reset the button state.
    if (errorMsg && isExploding) {
        setIsExploding(false);
    }
  }, [errorMsg, isExploding]);

  // Determine steps based on mode
  const stepsList = mode === 'enhancement' ? SYSTEM_STEPS_ENHANCE : SYSTEM_STEPS_GEN;

  // Simulation Logic
  useEffect(() => {
    const totalTime = mode === 'enhancement' ? 5000 : 6000;
    const intervalTime = 100;
    const steps = totalTime / intervalTime;
    
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const newProgress = Math.min((currentStep / steps) * 100, 100);
      setProgress(newProgress);

      const logStage = Math.floor((newProgress / 100) * (stepsList.length - 1));
      setStepIndex(logStage);

      if (currentStep >= steps) {
        clearInterval(timer);
        finishJob();
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  const finishJob = () => {
    if (mode === 'generation') {
        // MOCK DATA: Varied Aspect Ratios
        const mocks = [
            `https://picsum.photos/seed/${template.id}-v1/800/1420`,
            `https://picsum.photos/seed/${template.id}-v2/1420/800`,
            `https://picsum.photos/seed/${template.id}-v3/1000/1000`,
            `https://picsum.photos/seed/${template.id}-v4/1024/768`,
        ];
        setGeneratedImages(mocks);
    } else {
        // Enhancement Mode: Single high-res image (Using the template image as mock final)
        setGeneratedImages([template.imageUrl]); 
        setSelectedImageIndex(0);
    }
    setIsComplete(true);
  };

  const handleDownload = () => {
    alert("Downloading High-Fidelity Poster...");
  };

  const handleEnhanceClick = (url: string) => {
    if (isExploding) return; // Prevent double clicks
    
    // CRITICAL FIX: Clear any existing error state immediately upon retry.
    // This prevents the useEffect above from seeing an old 'errorMsg' and cancelling the animation.
    if (onClearError) onClearError();

    setIsExploding(true);
    // Delay action to let animation play
    setTimeout(() => {
      onEnhance(url);
    }, 2000); // Matched with new animation duration
  };

  return (
    <div className="relative flex flex-col md:flex-row w-full h-full bg-primaryDark text-white font-['Plus_Jakarta_Sans'] overflow-hidden animate-in fade-in duration-500">
      <style>{`
        @keyframes particle-explode {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          20% { opacity: 1; }
          100% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0); opacity: 0; }
        }
        @keyframes button-flash {
            0% { background-color: #00dfd8; box-shadow: 0 0 0 rgba(255,255,255,0); }
            10% { background-color: #ffffff; box-shadow: 0 0 50px rgba(255,255,255,0.8); }
            100% { background-color: #00dfd8; box-shadow: 0 0 0 rgba(255,255,255,0); }
        }
      `}</style>

      {/* --- MOBILE IMMERSIVE MODE OVERLAY (Z-Index 100 covers EVERYTHING) --- */}
      {isImmersiveMode && generatedImages.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center animate-in fade-in duration-300">
          {/* The Hero Image (Full Screen) */}
          <img
            src={generatedImages[selectedImageIndex]}
            className="w-full h-full object-contain p-2 rounded-2xl"
            alt="Immersive View"
          />

          {/* Exit Immersive Mode Button */}
          <button
            onClick={() => setIsImmersiveMode(!isImmersiveMode)}
            className="absolute bottom-8 right-8 w-12 h-12 rounded-full bg-black/60 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white shadow-2xl active:scale-90 transition-transform z-50 hover:bg-black/80"
          >
            {/* Eye Slash Icon */}
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
              />
            </svg>
          </button>
        </div>
      )}

      {/* --- VISUALIZER / HERO SECTION --- */}
      <div
        className={`
        relative overflow-hidden transition-all duration-700 group
        md:w-[40%] md:h-full md:border-r md:border-white/5
        absolute inset-0 w-full h-full z-0
      `}
      >
        {/* Background Base */}
        <div className="absolute inset-0 bg-[#0f1716]" />

        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#1a2423_0%,_#050a09_100%)] opacity-50" />

        {/* The Content Container */}
        <div className="relative z-10 w-full h-full flex items-center justify-center p-0">
          {/* 1. FLUID ANIMATION (While Processing) */}
          {!isComplete && (
            <div className="w-full h-full absolute inset-0">
              <div className="absolute inset-0 z-0 animate-fill-disperse">
                <BackgroundGradientAnimation
                  gradientBackgroundStart="15, 23, 22"
                  gradientBackgroundEnd="5, 10, 10"
                  firstColor="0, 223, 216" // Cyan (Accent)
                  secondColor="79, 70, 229" // Indigo
                  thirdColor="59, 130, 246" // Blue
                  fourthColor="168, 85, 247" // Purple
                  fifthColor="0, 223, 216" // Cyan
                  pointerColor="0, 223, 216"
                  size="80%"
                  blendingValue="hard-light"
                  interactive={true}
                  containerClassName="w-full h-full opacity-80"
                />
              </div>
              {/* Text Overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center z-50 pointer-events-none p-6">
                <h3 className="text-3xl md:text-3xl font-black text-white italic tracking-tighter uppercase drop-shadow-lg text-center animate-pulse">
                  {mode === "enhancement"
                    ? "Enhancing\nPoster"
                    : "Generating\nVisuals"}
                </h3>
              </div>
            </div>
          )}

          {/* 2. RESULT IMAGE (Complete) */}
          {isComplete && generatedImages.length > 0 && (
            <div className="w-full h-full relative animate-in fade-in zoom-in-95 duration-700 flex items-center justify-center overflow-hidden bg-black">
              {/* CINEMATIC BACKGROUND LAYER */}
              <div className="absolute inset-0 z-0">
                <img
                  key={`bg-${selectedImageIndex}`}
                  src={generatedImages[selectedImageIndex]}
                  className="w-full h-full object-cover blur-2xl scale-110 opacity-60"
                  alt="Ambient background"
                />
                <div className="absolute inset-0 bg-black/30" />
              </div>

              {/* HERO IMAGE LAYER */}
              <div className="relative z-10 w-full h-full flex items-center justify-center">
                <img
                  src={generatedImages[selectedImageIndex]}
                  alt="Generated Result"
                  className={`
                                w-full h-full 
                                object-contain 
                                drop-shadow-2xl rounded-2xl
                                transition-all duration-500
                                ${
                                  mode === "generation"
                                    ? "p-6 md:p-12"
                                    : "p-0 md:p-12"
                                } 
                            `}
                />
              </div>

              {/* DESKTOP IMMERSIVE TOGGLE (Visible only on desktop, bottom-right) */}
              <div className="hidden md:block absolute bottom-8 right-8 z-30">
                <button
                  onClick={() => setIsImmersiveMode(true)}
                  className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 active:scale-90 transition-transform hover:bg-black/60 hover:text-white"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- CONTROLS SECTION --- */}
      <div
        className={`
        flex flex-col z-20 transition-all duration-500
        md:relative md:w-[60%] md:h-full md:bg-gradient-to-br md:from-[#131d1c] md:to-[#0a100f] md:justify-start
        absolute bottom-0 w-full
        ${
          isComplete
            ? "h-auto bg-transparent pointer-events-none md:pointer-events-auto"
            : "h-auto md:h-full pointer-events-auto"
        }
      `}
      >
        {/* --- DESKTOP HEADER --- */}
        <div className="hidden md:flex p-12 pb-0 justify-between items-start">
          <div>
            <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter mb-2">
              {isComplete
                ? mode === "enhancement"
                  ? "Production Ready"
                  : "Ready to Enhance"
                : "Processing Job"}
            </h2>
            <p className="text-xs font-bold text-accent uppercase tracking-[0.3em] flex items-center gap-2">
              {isComplete ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_#00dfd8]" />
                  {mode === "enhancement"
                    ? "Enhancement Complete"
                    : "System Standby"}
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  ID: {jobId}
                </>
              )}
            </p>
          </div>
        </div>

        {/* --- DESKTOP CONTENT --- */}
        <div className="hidden md:flex flex-1 p-12 flex-col space-y-12 overflow-y-auto no-scrollbar">
          {/* Status Section */}
          <section className="relative">
            <div className="flex items-baseline justify-between mb-4 border-b border-white/5 pb-4">
              <label className="text-sm font-black text-white/50 uppercase tracking-[0.2em]">
                STATUS
              </label>
              <div className="text-right">
                <span className="text-5xl font-black text-white tracking-tighter leading-none">
                  {Math.floor(progress)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-textDim font-medium uppercase tracking-widest">
                {isComplete ? "Rendering Complete" : stepsList[stepIndex]}...
              </p>
              {!isComplete && (
                <div className="w-6 h-6 border-2 border-white/20 border-t-accent rounded-full animate-spin" />
              )}
            </div>
          </section>

          {/* GENERATION MODE: Show Thumbnails and Parameters */}
          {mode === "generation" && (
            <>
              <section>
                <div className="mb-6 border-b border-white/5 pb-2">
                  <label className="text-sm font-black text-white/50 uppercase tracking-[0.2em]">
                    PARAMETERS
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-primaryDark/50 border border-white/5">
                    <span className="block text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">
                      Strategy
                    </span>
                    <span className="text-sm font-bold text-white">
                      {config.posterType}
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-primaryDark/50 border border-white/5">
                    <span className="block text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">
                      Aspect
                    </span>
                    <span className="text-sm font-bold text-white">
                      {config.aspectRatio}
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-primaryDark/50 border border-white/5">
                    <span className="block text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">
                      Scale
                    </span>
                    <span className="text-sm font-bold text-accent">
                      {config.quality}X
                    </span>
                  </div>
                </div>
              </section>

              <section className="pb-4">
                <div className="mb-6 border-b border-white/5 pb-2">
                  <label className="text-sm font-black text-white/50 uppercase tracking-[0.2em]">
                    BASE IMAGES
                  </label>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {isComplete
                    ? generatedImages.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedImageIndex(idx)}
                          className={`relative aspect-[4/5] rounded-lg overflow-hidden transition-all duration-300 ${
                            selectedImageIndex === idx
                              ? "ring-2 ring-accent scale-105 z-10"
                              : "opacity-50 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={img}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))
                    : [0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="aspect-[4/5] rounded-lg bg-white/5 border border-white/5 animate-pulse"
                          style={{ animationDelay: `${i * 0.1}s` }}
                        />
                      ))}
                </div>
                {isComplete && (
                  <p className="text-[10px] text-textDim mt-3 font-medium">
                    Select one image to enhance.
                  </p>
                )}
              </section>

              {isComplete && (
                <div className="animate-in slide-in-from-bottom-4 pt-4 relative isolate z-10">
                  {/* Particles Effect Layer (BEHIND BUTTON: z-[-1]) */}
                  {isExploding &&
                    particles.map((p) => (
                      <div
                        key={p.id}
                        className="absolute left-1/2 top-1/2 z-[-1] pointer-events-none"
                        style={{
                          ...p.style,
                          transform: "translate(-50%, -50%)", // Centered initial
                          // MODIFIED ANIMATION TIMING: Slower (2s)
                          animation: `particle-explode 2s cubic-bezier(0.1, 0.9, 0.2, 1) forwards`,
                        }}
                      />
                    ))}

                  <button
                    onClick={() =>
                      handleEnhanceClick(generatedImages[selectedImageIndex])
                    }
                    disabled={isExploding}
                    className={`
                                    relative z-10 w-full py-5 text-primaryDark font-black uppercase tracking-[0.3em] text-xs rounded-lg transition-all duration-100 border border-white/10 flex items-center justify-center gap-3 overflow-visible
                                    bg-accent
                                    ${
                                      isExploding
                                        ? "animate-[button-flash_0.3s_ease-out] cursor-not-allowed"
                                        : "hover:bg-accentHover hover:scale-[1.02] shadow-[0_0_20px_rgba(0,223,216,0.3)]"
                                    }
                                `}
                  >
                    {/* NEW ICON: Constellation Cluster */}
                    <svg
                      className={`w-6 h-6 transition-transform duration-700 ${
                        isExploding ? "rotate-180 scale-50 opacity-0" : ""
                      }`}
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                      <path d="M18.5 3L19.5 6L22.5 7L19.5 8L18.5 11L17.5 8L14.5 7L17.5 6L18.5 3Z" />
                      <path d="M5.5 15L6.5 18L9.5 19L6.5 20L5.5 23L4.5 20L1.5 19L4.5 18L5.5 15Z" />
                    </svg>

                    <span
                      className={`transition-opacity duration-300 ${
                        isExploding ? "opacity-0" : "opacity-100"
                      }`}
                    >
                      ENHANCE
                    </span>

                    {isExploding && (
                      <span className="absolute inset-0 flex items-center justify-center text-primaryDark font-black tracking-widest animate-pulse">
                        INITIATING
                      </span>
                    )}
                  </button>
                </div>
              )}
            </>
          )}

          {/* ENHANCEMENT MODE: Show Details and Download */}
          {mode === "enhancement" && isComplete && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
              {/* Final Details */}
              <section>
                <div className="mb-6 border-b border-white/5 pb-2">
                  <label className="text-sm font-black text-white/50 uppercase tracking-[0.2em]">
                    POSTER DNA
                  </label>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-white/5 rounded-lg border border-white/5">
                    <span className="text-xs text-textDim uppercase tracking-widest">
                      Format
                    </span>
                    <span className="text-sm font-bold text-white">
                      {config.aspectRatio} / {config.posterType}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white/5 rounded-lg border border-white/5">
                    <span className="text-xs text-textDim uppercase tracking-widest">
                      Resolution
                    </span>
                    <span className="text-sm font-bold text-accent">
                      UHD 8K (Enhanced)
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white/5 rounded-lg border border-white/5">
                    <span className="text-xs text-textDim uppercase tracking-widest">
                      Brand Profile
                    </span>
                    <span className="text-sm font-bold text-white">
                      TealPoster Studio
                    </span>
                  </div>
                </div>
              </section>

              <div className="pt-4">
                <button
                  onClick={handleDownload}
                  className="w-full py-6 bg-white text-primaryDark hover:bg-gray-200 font-black uppercase tracking-[0.3em] text-sm rounded-lg transition-all duration-300 shadow-2xl hover:scale-[1.02] flex items-center justify-center gap-3"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  Download Poster
                </button>
              </div>
            </div>
          )}
        </div>

        {/* --- MOBILE OVERLAY CONTENT --- */}

        {/* Mobile: Processing State Overlay */}
        {!isComplete && (
          <div className="md:hidden w-full p-6 bg-gradient-to-t from-black/90 to-transparent pt-20 pointer-events-auto">
            <div className="flex justify-between items-end mb-2">
              <span className="text-xs font-black text-white uppercase tracking-widest">
                Processing...
              </span>
              <span className="text-4xl font-black text-white">
                {Math.floor(progress)}%
              </span>
            </div>
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[10px] text-white/50 mt-2 font-mono truncate">
              {stepsList[stepIndex]}
            </p>
          </div>
        )}

        {/* Mobile: Generation Complete */}
        {isComplete && mode === "generation" && (
          <div className="md:hidden w-full pointer-events-auto">
            <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none" />
            <div className="relative z-10 p-6 space-y-6">
              <div className="text-center pt-2">
                <p className="text-[10px] font-bold text-white/80 uppercase tracking-widest bg-black/40 backdrop-blur-md inline-block px-3 py-1 rounded-full border border-white/10 shadow-lg">
                  Select one image to enhance
                </p>
              </div>
              <div className="flex justify-center gap-3 overflow-x-auto pb-2 no-scrollbar">
                {generatedImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-14 h-18 shrink-0 rounded-lg overflow-hidden transition-all duration-300 border-2 ${
                      selectedImageIndex === idx
                        ? "border-accent scale-110 shadow-[0_0_15px_rgba(0,223,216,0.4)] z-10"
                        : "border-white/20 opacity-60 grayscale"
                    }`}
                  >
                    <img src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <div className="flex justify-center pb-4 relative isolate">
                {/* Particles Effect Layer for MOBILE (BEHIND BUTTON) */}
                {isExploding &&
                  particles.map((p) => (
                    <div
                      key={`mobile-${p.id}`}
                      className="absolute left-1/2 top-1/2 z-[-1] pointer-events-none"
                      style={{
                        ...p.style,
                        transform: "translate(-50%, -50%)",
                        // MODIFIED ANIMATION TIMING for Mobile too: Slower (2s)
                        animation: `particle-explode 2s cubic-bezier(0.1, 0.9, 0.2, 1) forwards`,
                      }}
                    />
                  ))}
                <button
                  onClick={() =>
                    handleEnhanceClick(generatedImages[selectedImageIndex])
                  }
                  disabled={isExploding}
                  className={`w-16 h-16 rounded-full border-2 border-white/20 text-primaryDark shadow-[0_0_30px_rgba(0,223,216,0.5)] flex items-center justify-center transition-all animate-in zoom-in duration-300 relative z-10
                            bg-accent
                            ${
                              isExploding
                                ? "animate-[button-flash_0.3s_ease-out] cursor-not-allowed scale-95"
                                : "active:scale-95 hover:scale-110"
                            }`}
                >
                  {/* Updated Mobile Icon: Constellation Cluster */}
                  <svg
                    className={`w-8 h-8 transition-opacity duration-300 ${
                      isExploding ? "opacity-0" : "opacity-100"
                    }`}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                    <path d="M18.5 3L19.5 6L22.5 7L19.5 8L18.5 11L17.5 8L14.5 7L17.5 6L18.5 3Z" />
                    <path d="M5.5 15L6.5 18L9.5 19L6.5 20L5.5 23L4.5 20L1.5 19L4.5 18L5.5 15Z" />
                  </svg>

                  {/* Mobile Loading Spinner */}
                  {isExploding && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-primaryDark border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Immersive Mode Toggle (Eye Icon) - Positioned above controls (visually bottom-right of image) */}
            <div className="relative z-50">
              <button
                title="Toggle Immersive Mode"
                onClick={() => setIsImmersiveMode(true)}
                className="absolute bottom-8 right-8 w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 active:scale-90 transition-transform shadow-[0_4px_20px_rgba(0,0,0,0.5)] z-50 hover:bg-black/80 hover:text-white"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Mobile: Enhancement Complete */}
        {isComplete && mode === "enhancement" && (
          <div className="md:hidden w-full pointer-events-auto">
            {/* Immersive Mode Toggle (Eye Icon) - Same position for final state */}
            <div className="relative z-50">
              <button
                onClick={() => setIsImmersiveMode(true)}
                className="absolute -top-16 right-6 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 active:scale-90 transition-transform shadow-[0_4px_20px_rgba(0,0,0,0.5)] z-50 hover:bg-black/80 hover:text-white"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </button>
            </div>

            <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none" />

            <div className="relative z-10 px-6 py-8 flex items-center justify-between gap-4">
              <button
                onClick={() => setShowMobileInfoDrawer(true)}
                className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center text-white active:scale-90 transition-transform"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </button>

              <button
                onClick={handleDownload}
                className="flex-1 h-14 bg-accent text-primaryDark rounded-full font-black uppercase tracking-widest text-xs flex items-center justify-center shadow-[0_0_25px_rgba(0,223,216,0.3)] active:scale-95 transition-transform"
              >
                Download
              </button>

              <div className="flex gap-3">
                <button className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center text-white active:scale-90 transition-transform">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button>
                <button className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center text-white active:scale-90 transition-transform">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* --- MOBILE INFO DRAWER --- */}
      <div
        className={`
        fixed inset-0 z-[60] flex flex-col justify-end transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden
        ${showMobileInfoDrawer ? "pointer-events-auto" : "pointer-events-none"}
      `}
      >
        <div
          className={`absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500 ${
            showMobileInfoDrawer ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setShowMobileInfoDrawer(false)}
        />

        <div
          className={`
          relative h-[60vh] w-full bg-gradient-to-b from-[#1a2423] to-black border-t border-white/10 rounded-t-[2.5rem] overflow-hidden flex flex-col transition-transform duration-500
          ${showMobileInfoDrawer ? "translate-y-0" : "translate-y-full"}
        `}
        >
          <div className="px-8 py-6 flex items-center justify-between border-b border-white/5">
            <div className="w-12 h-1 bg-white/10 rounded-full absolute top-3 left-1/2 -translate-x-1/2" />
            <div>
              <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">
                Poster DNA
              </h3>
            </div>
            <button
              title="Close"
              onClick={() => setShowMobileInfoDrawer(false)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 text-white/60"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-8 py-8 space-y-6">
            <div className="space-y-4">
              <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                <span className="text-[10px] text-accent uppercase tracking-widest block mb-1">
                  Configuration
                </span>
                <span className="text-lg font-bold text-white block">
                  {config.posterType} Strategy
                </span>
                <span className="text-xs text-white/50">
                  {config.aspectRatio} Aspect Ratio
                </span>
              </div>

              <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                <span className="text-[10px] text-accent uppercase tracking-widest block mb-1">
                  Brand Profile
                </span>
                <span className="text-lg font-bold text-white block">
                  TealPoster Studio
                </span>
                <span className="text-xs text-white/50">
                  Verified Professional Account
                </span>
              </div>

              <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                <span className="text-[10px] text-accent uppercase tracking-widest block mb-1">
                  Render Engine
                </span>
                <span className="text-lg font-bold text-white block">
                  UHD 8K Neural Core
                </span>
                <span className="text-xs text-white/50">
                  Quality Multiplier: {config.quality}X
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingStatusPanel;
