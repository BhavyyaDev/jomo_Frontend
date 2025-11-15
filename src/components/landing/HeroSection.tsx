/**
 * HeroSection - Landing page hero with value proposition
 * 
 * Above-the-fold section with main headline, subheadline,
 * CTA buttons, and animated visual showcase.
 * 
 * @component
 * @example
 * ```tsx
 * <HeroSection
 *   headline="Create Professional Festival Posters in Seconds with AI"
 *   subheadline="Perfect for businesses, social media managers, and celebrations"
 *   primaryCTA={{ text: "Start Creating Free", onClick: handleSignup }}
 *   secondaryCTA={{ text: "View Templates", onClick: handleViewTemplates }}
 *   showcaseImages={['/img1.jpg', '/img2.jpg', '/img3.jpg']}
 * />
 * ```
 * 
 * Dependencies:
 * - lucide-react (icons)
 * - Tailwind CSS (styling)
 * 
 * Reusability: Can be extracted and used in any React project
 */

import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { HeroSectionProps } from './types';
import { HERO_CONTENT } from './constants';
import { useScrollAnimation } from './hooks/useScrollAnimation';

// Real template images from the gallery
const DEFAULT_SHOWCASE_IMAGES = [
  'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
];

const HeroSection: React.FC<HeroSectionProps> = ({
  headline = HERO_CONTENT.headline,
  subheadline = HERO_CONTENT.subheadline,
  primaryCTA,
  secondaryCTA,
  showcaseImages = DEFAULT_SHOWCASE_IMAGES,
}) => {
  // Animation for headline
  const { ref: headlineRef, isVisible: headlineVisible } = useScrollAnimation({
    threshold: 0.2,
    triggerOnce: true,
  });

  // Hover states for buttons
  const [primaryHovered, setPrimaryHovered] = useState(false);
  const [secondaryHovered, setSecondaryHovered] = useState(false);

  // Randomize and extend images array to have variety
  const shuffleArray = (array: string[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const extendedImages = [
    ...shuffleArray(showcaseImages),
    ...shuffleArray(showcaseImages),
  ];

  return (
    <section className="relative min-h-screen flex items-center  overflow-hidden bg-white dark:bg-black">
      {/* Enhanced Background decorative elements with teal gradients - responsive sizes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {/* Large teal gradient orbs - smaller on mobile */}
        <div className="absolute top-0 left-0 w-[300px] h-[300px] md:w-[600px] md:h-[600px] bg-gradient-to-br from-teal-400/30 via-teal-500/20 to-transparent dark:from-teal-400/40 dark:via-teal-500/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[350px] h-[350px] md:w-[700px] md:h-[700px] bg-gradient-to-tl from-teal-500/30 via-cyan-400/20 to-transparent dark:from-teal-500/40 dark:via-cyan-400/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] md:w-[500px] md:h-[500px] bg-gradient-to-r from-cyan-400/20 via-teal-400/20 to-teal-500/20 dark:from-cyan-400/30 dark:via-teal-400/30 dark:to-teal-500/30 rounded-full blur-3xl" />
        
        {/* Additional teal accent gradients - hidden on mobile for performance */}
        <div className="hidden md:block absolute top-1/4 right-1/4 w-96 h-96 bg-teal-300/20 dark:bg-teal-300/25 rounded-full blur-2xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="hidden md:block absolute bottom-1/3 left-1/3 w-80 h-80 bg-cyan-400/20 dark:bg-cyan-400/25 rounded-full blur-2xl animate-pulse" style={{ animationDuration: '5s' }} />
      </div>

      <div className="container mx-auto pt-4 sm:pt-2 md:pt-0 lg:pt-0 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Text Content - Left Side */}
          <div
            ref={headlineRef}
            className={`space-y-6 md:space-y-8 transition-all duration-700 ${
              headlineVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-10'
            }`}
          >
            {/* Trust Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50/80 dark:bg-white/10 backdrop-blur-sm rounded-full shadow-lg border border-teal-200 dark:border-white/20">
              <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span className="text-xs sm:text-sm text-gray-700 dark:text-gray-200">Trusted by 10,000+ businesses</span>
            </div>

            {/* Headline */}
            <h1 id="hero-heading" className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
              {headline}
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-lg md:text-xl text-gray-700 dark:text-gray-300 leading-relaxed max-w-xl">
              {subheadline}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              {/* Primary CTA */}
              {primaryCTA && (
                <button
                  onClick={primaryCTA.onClick}
                  onMouseEnter={() => setPrimaryHovered(true)}
                  onMouseLeave={() => setPrimaryHovered(false)}
                  className={`
                    group relative px-6 sm:px-8 py-3 sm:py-4 bg-teal-600 text-white font-semibold rounded-lg
                    transition-all duration-300 ease-out
                    hover:bg-teal-500 hover:shadow-xl hover:shadow-teal-500/30
                    focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-black
                    ${primaryHovered ? 'scale-105' : 'scale-100'}
                  `}
                  aria-label={primaryCTA.text}
                >
                  <span className="flex items-center justify-center gap-2">
                    {primaryCTA.text}
                    <ArrowRight
                      className={`w-5 h-5 transition-transform duration-300 ${
                        primaryHovered ? 'translate-x-1' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              )}

              {/* Secondary CTA */}
              {secondaryCTA && (
                <button
                  onClick={secondaryCTA.onClick}
                  onMouseEnter={() => setSecondaryHovered(true)}
                  onMouseLeave={() => setSecondaryHovered(false)}
                  className={`
                    px-6 sm:px-8 py-3 sm:py-4 bg-white dark:bg-white/10 backdrop-blur-sm text-gray-900 dark:text-white font-semibold rounded-lg
                    border-2 border-gray-300 dark:border-white/30 hover:border-teal-500 hover:bg-gray-50 dark:hover:bg-white/20
                    transition-all duration-300 ease-out
                    focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-black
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
          </div>

          {/* Visual Showcase - Right Side - Straight Grid with Scrolling Animation */}
          <div className="relative h-[400px] sm:h-[500px] md:h-[600px] lg:h-[815px]" role="region" aria-label="Example festival posters">
            {/* Straight container with teal gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-teal-400/25 via-cyan-400/15 to-teal-500/25 dark:from-teal-400/35 dark:via-cyan-400/25 dark:to-teal-500/35">
              {/* Grid of images - 2 columns on mobile, 3 on desktop with continuous scrolling */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3 md:gap-4 h-full overflow-hidden">
                {/* Column 1 - Scrolling Down */}
                <div className="flex flex-col gap-2 sm:gap-3 md:gap-4" style={{ animation: 'scrollDown 20s linear infinite' }}>
                  {[...extendedImages, ...extendedImages].map((image, index) => (
                    <div
                      key={`col1-${index}`}
                      className="relative flex-shrink-0 h-24 sm:h-32 md:h-40 overflow-hidden backdrop-blur-sm bg-white/20 dark:bg-white/10 shadow-xl md:shadow-2xl"
                    >
                      <img
                        src={image}
                        alt={`Festival poster ${index + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                {/* Column 2 - Scrolling Up */}
                <div className="flex flex-col gap-2 sm:gap-3 md:gap-4" style={{ animation: 'scrollUp 25s linear infinite' }}>
                  {[...extendedImages, ...extendedImages].map((image, index) => (
                    <div
                      key={`col2-${index}`}
                      className="relative flex-shrink-0 h-24 sm:h-32 md:h-40 overflow-hidden backdrop-blur-sm bg-white/20 dark:bg-white/10 shadow-xl md:shadow-2xl"
                    >
                      <img
                        src={image}
                        alt={`Festival poster ${index + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                {/* Column 3 - Scrolling Down (hidden on mobile) */}
                <div className="hidden md:flex flex-col gap-2 sm:gap-3 md:gap-4" style={{ animation: 'scrollDown 22s linear infinite' }}>
                  {[...extendedImages, ...extendedImages].map((image, index) => (
                    <div
                      key={`col3-${index}`}
                      className="relative flex-shrink-0 h-24 sm:h-32 md:h-40 overflow-hidden backdrop-blur-sm bg-white/20 dark:bg-white/10 shadow-xl md:shadow-2xl"
                    >
                      <img
                        src={image}
                        alt={`Festival poster ${index + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Enhanced gradient fade on edges - adaptive for light/dark mode */}
            <div className="absolute inset-0 pointer-events-none">
              {/* <div className="absolute inset-y-0 left-0 w-24 sm:w-32 md:w-48 lg:w-64 bg-gradient-to-r from-white dark:from-black via-white/60 dark:via-black/60 to-transparent" /> */}
              {/* <div className="absolute inset-y-0 right-0 w-24 sm:w-32 md:w-48 lg:w-64 bg-gradient-to-l from-white dark:from-black via-white/60 dark:via-black/60 to-transparent" /> */}
              <div className="absolute inset-x-0 top-0 h-24 sm:h-32 md:h-48 lg:h-64 bg-gradient-to-b from-white dark:from-black via-white/5 dark:via-black/5 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-24 sm:h-32 md:h-48 lg:h-64 bg-gradient-to-t from-white dark:from-black via-white/5 dark:via-black/5 to-transparent" />
            </div>
          </div>
        </div>
      </div>

      {/* Scrolling animation keyframes */}
      <style>{`
        @keyframes scrollDown {
          0% {
            transform: translateY(0);
          }
          100% {
            transform: translateY(-50%);
          }
        }
        
        @keyframes scrollUp {
          0% {
            transform: translateY(-50%);
          }
          100% {
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;
