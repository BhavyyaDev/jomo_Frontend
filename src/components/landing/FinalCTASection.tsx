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
    <section className='relative overflow-hidden py-20 md:py-32'>
      {/* Teal gradient background */}
      <div
        className='absolute inset-0 bg-gradient-to-br from-teal-600 via-teal-700 to-teal-900'
        aria-hidden='true'
      />

      {/* Animated orbs in background */}
      <div
        className='pointer-events-none absolute inset-0 overflow-hidden'
        aria-hidden='true'
      >
        {/* Large orb - top left */}
        <div
          className='absolute -left-24 -top-24 h-96 w-96 animate-pulse rounded-full bg-teal-400/30 blur-3xl'
          style={{ animationDuration: '4s' }}
        />

        {/* Medium orb - bottom right */}
        <div
          className='absolute -bottom-32 -right-32 h-80 w-80 animate-pulse rounded-full bg-teal-500/20 blur-3xl'
          style={{ animationDuration: '5s', animationDelay: '1s' }}
        />

        {/* Small orb - center */}
        <div
          className='absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 transform animate-pulse rounded-full bg-white/10 blur-2xl'
          style={{ animationDuration: '6s', animationDelay: '2s' }}
        />
      </div>

      {/* Content */}
      <div
        ref={sectionRef}
        className='container relative z-10 mx-auto px-4 md:px-6 lg:px-8'
      >
        <div className='mx-auto max-w-4xl text-center'>
          {/* Content wrapper with animation */}
          <div
            className={`space-y-6 transition-all duration-700 md:space-y-8 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'} `}
          >
            {/* Headline */}
            <h2 className='text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl'>
              {headline}
            </h2>

            {/* Subheadline */}
            <p className='mx-auto max-w-3xl text-lg leading-relaxed text-teal-50 sm:text-xl md:text-2xl'>
              {subheadline}
            </p>

            {/* CTA Buttons */}
            <div className='flex flex-col justify-center gap-4 pt-4 sm:flex-row md:pt-6'>
              {/* Primary CTA */}
              {primaryCTA && (
                <button
                  onClick={primaryCTA.onClick}
                  onMouseEnter={() => setPrimaryHovered(true)}
                  onMouseLeave={() => setPrimaryHovered(false)}
                  className={`group relative rounded-lg bg-white px-8 py-4 font-semibold text-teal-700 transition-all duration-300 ease-out hover:bg-teal-50 hover:shadow-2xl hover:shadow-white/30 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-teal-700 ${primaryHovered ? 'scale-105' : 'scale-100'} `}
                  aria-label={primaryCTA.text}
                >
                  <span className='flex items-center justify-center gap-2'>
                    <Sparkles className='h-5 w-5' />
                    {primaryCTA.text}
                    <ArrowRight
                      className={`h-5 w-5 transition-transform duration-300 ${
                        primaryHovered ? 'translate-x-1' : 'translate-x-0'
                      }`}
                    />
                  </span>

                  {/* Glow effect */}
                  <div
                    className={`absolute inset-0 rounded-lg bg-white/30 blur-xl transition-opacity duration-300 ${primaryHovered ? 'opacity-100' : 'opacity-0'} `}
                  />
                </button>
              )}

              {/* Secondary CTA */}
              {secondaryCTA && (
                <button
                  onClick={secondaryCTA.onClick}
                  onMouseEnter={() => setSecondaryHovered(true)}
                  onMouseLeave={() => setSecondaryHovered(false)}
                  className={`rounded-lg border-2 border-white/50 bg-transparent px-8 py-4 font-semibold text-white transition-all duration-300 ease-out hover:border-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-teal-700 ${secondaryHovered ? 'scale-105' : 'scale-100'} `}
                  aria-label={secondaryCTA.text}
                >
                  <span className='flex items-center justify-center gap-2'>
                    {secondaryCTA.text}
                    <ArrowRight
                      className={`h-5 w-5 transition-transform duration-300 ${
                        secondaryHovered ? 'translate-x-1' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              )}
            </div>

            {/* Optional Mascot decoration */}
            <div
              className={`flex justify-center pt-8 transition-all delay-300 duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'} `}
            >
              <Mascot size='lg' animate={true} className='drop-shadow-2xl' />
            </div>
          </div>
        </div>
      </div>

      {/* Top gradient fade for smooth transition from previous section */}
      <div
        className='pointer-events-none absolute left-0 right-0 top-0 h-32 bg-gradient-to-b from-white to-transparent dark:from-black'
        aria-hidden='true'
      />
    </section>
  );
};

export default FinalCTASection;
