/**
 * FinalCTASection - Final call-to-action
 * 
 * Compelling final CTA with gradient background and animated elements.
 * Last conversion opportunity before footer with eye-catching design.
 * 
 * @component
 * @example
 * ```tsx
 * <FinalCTASection
 *   headline="Ready to Transform Your Social Media Presence?"
 *   subheadline="Join hundreds of businesses creating professional festival posters"
 *   primaryCTA={{ text: "Start Creating Free", onClick: handleSignup }}
 *   secondaryCTA={{ text: "View Pricing", onClick: handlePricing }}
 * />
 * ```
 * 
 * Dependencies:
 * - lucide-react (icons)
 * - Tailwind CSS (styling)
 * - Mascot component (optional decoration)
 * 
 * Reusability: Can be extracted and used in any React project
 */

import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { FinalCTASectionProps } from './types';
import { FINAL_CTA_CONTENT } from './constants';
import { useScrollAnimation } from './hooks/useScrollAnimation';
import { Mascot } from '../ui/Mascot';

const FinalCTASection: React.FC<FinalCTASectionProps> = ({
  headline = FINAL_CTA_CONTENT.headline,
  subheadline = FINAL_CTA_CONTENT.subheadline,
  primaryCTA,
  secondaryCTA,
}) => {
  // Animation on scroll
  const { ref: sectionRef, isVisible } = useScrollAnimation({
    threshold: 0.2,
    triggerOnce: true,
  });

  // Hover states for buttons
  const [primaryHovered, setPrimaryHovered] = useState(false);
  const [secondaryHovered, setSecondaryHovered] = useState(false);

  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      {/* Teal gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-teal-600 via-teal-700 to-teal-900" aria-hidden="true" />
      
      {/* Animated orbs in background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {/* Large orb - top left */}
        <div 
          className="absolute -top-24 -left-24 w-96 h-96 bg-teal-400/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDuration: '4s' }}
        />
        
        {/* Medium orb - bottom right */}
        <div 
          className="absolute -bottom-32 -right-32 w-80 h-80 bg-teal-500/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDuration: '5s', animationDelay: '1s' }}
        />
        
        {/* Small orb - center */}
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/10 rounded-full blur-2xl animate-pulse"
          style={{ animationDuration: '6s', animationDelay: '2s' }}
        />
      </div>

      {/* Content */}
      <div 
        ref={sectionRef}
        className="container mx-auto px-4 md:px-6 lg:px-8 relative z-10"
      >
        <div className="max-w-4xl mx-auto text-center">
          {/* Content wrapper with animation */}
          <div
            className={`
              space-y-6 md:space-y-8 transition-all duration-700
              ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
            `}
          >
            {/* Headline */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
              {headline}
            </h2>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl md:text-2xl text-teal-50 leading-relaxed max-w-3xl mx-auto">
              {subheadline}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 md:pt-6">
              {/* Primary CTA */}
              {primaryCTA && (
                <button
                  onClick={primaryCTA.onClick}
                  onMouseEnter={() => setPrimaryHovered(true)}
                  onMouseLeave={() => setPrimaryHovered(false)}
                  className={`
                    group relative px-8 py-4 bg-white text-teal-700 font-semibold rounded-lg
                    transition-all duration-300 ease-out
                    hover:bg-teal-50 hover:shadow-2xl hover:shadow-white/30
                    focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-teal-700
                    ${primaryHovered ? 'scale-105' : 'scale-100'}
                  `}
                  aria-label={primaryCTA.text}
                >
                  <span className="flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    {primaryCTA.text}
                    <ArrowRight
                      className={`w-5 h-5 transition-transform duration-300 ${
                        primaryHovered ? 'translate-x-1' : 'translate-x-0'
                      }`}
                    />
                  </span>
                  
                  {/* Glow effect */}
                  <div
                    className={`
                      absolute inset-0 rounded-lg bg-white/30 blur-xl
                      transition-opacity duration-300
                      ${primaryHovered ? 'opacity-100' : 'opacity-0'}
                    `}
                  />
                </button>
              )}

              {/* Secondary CTA */}
              {secondaryCTA && (
                <button
                  onClick={secondaryCTA.onClick}
                  onMouseEnter={() => setSecondaryHovered(true)}
                  onMouseLeave={() => setSecondaryHovered(false)}
                  className={`
                    px-8 py-4 bg-transparent text-white font-semibold rounded-lg
                    border-2 border-white/50 hover:border-white
                    transition-all duration-300 ease-out
                    hover:bg-white/10
                    focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-teal-700
                    ${secondaryHovered ? 'scale-105' : 'scale-100'}
                  `}
                  aria-label={secondaryCTA.text}
                >
                  <span className="flex items-center justify-center gap-2">
                    {secondaryCTA.text}
                    <ArrowRight
                      className={`w-5 h-5 transition-transform duration-300 ${
                        secondaryHovered ? 'translate-x-1' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              )}
            </div>

            {/* Optional Mascot decoration */}
            <div
              className={`
                flex justify-center pt-8 transition-all duration-700 delay-300
                ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}
              `}
            >
              <Mascot size="lg" animate={true} className="drop-shadow-2xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Top gradient fade for smooth transition from previous section */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white dark:from-black to-transparent pointer-events-none" aria-hidden="true" />
    </section>
  );
};

export default FinalCTASection;
