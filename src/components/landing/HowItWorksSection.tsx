/**
 * HowItWorksSection - 3-step process visualization
 * 
 * Displays the three steps to use the product with horizontal timeline on desktop
 * and vertical timeline on mobile. Features scroll-triggered animations and hover effects.
 * 
 * @component
 * @example
 * ```tsx
 * <HowItWorksSection
 *   heading="Create Stunning Posters in 3 Simple Steps"
 *   steps={[
 *     {
 *       number: 1,
 *       icon: Building,
 *       title: "Create Your Brand",
 *       description: "Set up your business profile with logo, colors, and details in minutes.",
 *       image: "/screenshots/brand-creation.png"
 *     },
 *     // ... more steps
 *   ]}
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
import type { HowItWorksSectionProps } from './types';
import { STEPS, HOW_IT_WORKS_HEADING } from './constants';
import { useStaggeredAnimation } from './hooks/useScrollAnimation';

const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  heading = HOW_IT_WORKS_HEADING,
  steps = STEPS,
}) => {
  // Staggered animation for step cards
  const { ref: stepsRef, getItemProps } = useStaggeredAnimation({
    itemCount: steps.length,
    staggerDelay: 200,
    threshold: 0.1,
    triggerOnce: true,
  });

  // Track hover state for each step
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  return (
    <section className="py-12 md:py-20 bg-white dark:bg-black">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
        {/* Section Heading */}
        <div className="text-center mb-12 md:mb-16">
          <h2 id="how-it-works-heading" className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
            {heading}
          </h2>
        </div>

        {/* Steps Container */}
        <div ref={stepsRef} className="relative">
          {/* Desktop: Horizontal Timeline with Connecting Lines */}
          <div className="hidden lg:block">
            {/* Connecting Line */}
            <div className="absolute top-16 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-300 dark:via-teal-700 to-transparent" />
            
            {/* Dashed connecting lines between steps */}
            <div className="absolute top-16 left-1/6 right-1/6 flex justify-between">
              {steps.slice(0, -1).map((_, index) => (
                <div
                  key={index}
                  className="flex-1 h-0.5 border-t-2 border-dashed border-teal-400 dark:border-teal-600 mx-8"
                  style={{
                    width: `calc(100% / ${steps.length - 1})`,
                  }}
                />
              ))}
            </div>

            {/* Steps Grid */}
            <div className="grid grid-cols-3 gap-8">
              {steps.map((step, index) => {
                const itemProps = getItemProps(index);
                const isHovered = hoveredStep === index;

                return (
                  <div
                    key={step.number}
                    {...itemProps}
                    onMouseEnter={() => setHoveredStep(index)}
                    onMouseLeave={() => setHoveredStep(null)}
                    className={`
                      relative flex flex-col items-center
                      transition-all duration-500
                      ${itemProps.className}
                      ${isHovered ? 'scale-105' : 'scale-100'}
                    `}
                    style={itemProps.style}
                  >
                    {/* Number Badge */}
                    <div
                      className={`
                        relative z-10 w-16 h-16 rounded-full
                        bg-teal-600 dark:bg-teal-500
                        flex items-center justify-center
                        shadow-lg transition-all duration-300
                        ${isHovered ? 'shadow-2xl shadow-teal-500/50 scale-110' : 'shadow-teal-500/30'}
                      `}
                    >
                      <span className="text-2xl font-bold text-white">
                        {step.number}
                      </span>
                    </div>

                    {/* Step Card */}
                    <div
                      className={`
                        mt-8 p-6 rounded-xl
                        bg-gray-50 dark:bg-gray-900
                        border-2 transition-all duration-300
                        ${
                          isHovered
                            ? 'border-teal-500 shadow-xl shadow-teal-500/20'
                            : 'border-gray-200 dark:border-gray-800 shadow-md'
                        }
                      `}
                    >
                      {/* Icon */}
                      <div className="flex justify-center mb-4">
                        <div
                          className={`
                            p-3 rounded-lg
                            bg-teal-100 dark:bg-teal-900/30
                            transition-colors duration-300
                            ${isHovered ? 'bg-teal-200 dark:bg-teal-900/50' : ''}
                          `}
                        >
                          <step.icon className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-3">
                        {step.title}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-600 dark:text-gray-400 text-center leading-relaxed">
                        {step.description}
                      </p>

                      {/* Visual/Image */}
                      {step.image && (
                        <div className="mt-4 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-800 aspect-video">
                          <img
                            src={step.image}
                            alt={`Step ${step.number}: ${step.title} - Screenshot showing how to ${step.title.toLowerCase()}`}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={(e) => {
                              // Hide image if it fails to load
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile & Tablet: Vertical Timeline */}
          <div className="lg:hidden space-y-8">
            {steps.map((step, index) => {
              const itemProps = getItemProps(index);
              const isHovered = hoveredStep === index;
              const isLast = index === steps.length - 1;

              return (
                <div
                  key={step.number}
                  {...itemProps}
                  onMouseEnter={() => setHoveredStep(index)}
                  onMouseLeave={() => setHoveredStep(null)}
                  className={`
                    relative flex gap-4 md:gap-6
                    transition-all duration-500
                    ${itemProps.className}
                  `}
                  style={itemProps.style}
                >
                  {/* Left: Number Badge with Connecting Line */}
                  <div className="flex flex-col items-center flex-shrink-0">
                    {/* Number Badge */}
                    <div
                      className={`
                        w-12 h-12 md:w-16 md:h-16 rounded-full
                        bg-teal-600 dark:bg-teal-500
                        flex items-center justify-center
                        shadow-lg transition-all duration-300
                        ${isHovered ? 'shadow-2xl shadow-teal-500/50 scale-110' : 'shadow-teal-500/30'}
                      `}
                    >
                      <span className="text-xl md:text-2xl font-bold text-white">
                        {step.number}
                      </span>
                    </div>

                    {/* Vertical Connecting Line */}
                    {!isLast && (
                      <div className="w-0.5 flex-1 min-h-[80px] bg-gradient-to-b from-teal-400 via-teal-300 to-transparent dark:from-teal-600 dark:via-teal-700" />
                    )}
                  </div>

                  {/* Right: Step Card */}
                  <div className="flex-1 pb-8">
                    <div
                      className={`
                        p-4 md:p-6 rounded-xl
                        bg-gray-50 dark:bg-gray-900
                        border-2 transition-all duration-300
                        ${
                          isHovered
                            ? 'border-teal-500 shadow-xl shadow-teal-500/20'
                            : 'border-gray-200 dark:border-gray-800 shadow-md'
                        }
                      `}
                    >
                      {/* Icon */}
                      <div className="mb-4">
                        <div
                          className={`
                            inline-flex p-2 md:p-3 rounded-lg
                            bg-teal-100 dark:bg-teal-900/30
                            transition-colors duration-300
                            ${isHovered ? 'bg-teal-200 dark:bg-teal-900/50' : ''}
                          `}
                        >
                          <step.icon className="w-6 h-6 md:w-8 md:h-8 text-teal-600 dark:text-teal-400" />
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {step.title}
                      </h3>

                      {/* Description */}
                      <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                        {step.description}
                      </p>

                      {/* Visual/Image */}
                      {step.image && (
                        <div className="rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-800 aspect-video">
                          <img
                            src={step.image}
                            alt={`${step.title} screenshot`}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={(e) => {
                              // Hide image if it fails to load
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
