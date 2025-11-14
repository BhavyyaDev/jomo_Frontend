/**
 * HowItWorksSection - 3-step process visualization
 * 
 * Split layout: Left side shows steps with mascot, right side shows images.
 * Steps auto-play with smooth transitions.
 * 
 * @component
 * 
 * Dependencies:
 * - lucide-react (icons)
 * - Tailwind CSS (styling)
 * - Mascot component
 * 
 * Reusability: Can be extracted and used in any React project
 */

import React, { useState, useEffect } from 'react';
import type { HowItWorksSectionProps } from './types';
import { STEPS, HOW_IT_WORKS_HEADING } from './constants';
import { Mascot } from '../ui/Mascot';
import step1Image from '../../assets/step1-create-brand.webp';
import step2Image from '../../assets/step2-choose-templates.png';

// Showcase images for step 3 slider
const DEFAULT_SHOWCASE_IMAGES = [
  'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
];

const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  heading = HOW_IT_WORKS_HEADING,
  steps = STEPS,
}) => {
  // Auto-play through steps
  const [activeStep, setActiveStep] = useState<number>(1);
  
  // Auto-rotating slider for step 3 (faster to show all images)
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Track if section is in view
  const [isInView, setIsInView] = useState(false);
  const sectionRef = React.useRef<HTMLElement>(null);
  
  // Intersection Observer to detect when section comes into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          setActiveStep(1); // Reset to step 1 when section comes into view
          setCurrentSlide(0); // Reset slider
        } else {
          setIsInView(false);
        }
      },
      { threshold: 0.3 } // Trigger when 30% of section is visible
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);
  
  // Auto-play steps every 5 seconds (only when in view)
  useEffect(() => {
    if (!isInView) return;
    
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev % steps.length) + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, [steps.length, isInView]);
  
  // Fast auto-rotate slider for step 3 (800ms per image to show all 6 in ~5 seconds)
  useEffect(() => {
    if (activeStep === 3) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % DEFAULT_SHOWCASE_IMAGES.length);
      }, 800); // Fast cycling to show all images
      return () => clearInterval(interval);
    } else {
      setCurrentSlide(0); // Reset to first image when not on step 3
      return undefined;
    }
  }, [activeStep]);
  
  // Get the appropriate image for each step
  const getStepImage = (stepNumber: number) => {
    if (stepNumber === 1) return step1Image;
    if (stepNumber === 2) return step2Image;
    return null; // Step 3 uses slider
  };

  const activeStepData = steps.find(s => s.number === activeStep);
  const activeStepImage = getStepImage(activeStep);

  return (
    <section 
      ref={sectionRef}
      className="py-16 md:py-24 bg-gradient-to-br from-teal-50 via-white to-cyan-50 dark:from-gray-900 dark:via-black dark:to-teal-950 relative overflow-hidden"
    >
      {/* Gradient Background Decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-teal-200/30 to-transparent dark:from-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-tl from-cyan-200/30 to-transparent dark:from-cyan-500/10 rounded-full blur-3xl" />
      </div>
      
      <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl relative z-10">
        
        {/* Section Heading */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {heading}
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Transform your festival marketing in minutes with our simple 3-step process
          </p>
        </div>

        {/* Split Layout Container */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          
          {/* LEFT SIDE - Steps */}
          <div className="relative">
            {/* Steps List */}
            <div className="relative z-10 space-y-4">
              {steps.map((step) => {
                const isActive = activeStep === step.number;

                return (
                  <div
                    key={step.number}
                    onClick={() => setActiveStep(step.number)}
                    className={`
                      relative rounded-2xl transition-all duration-500 cursor-pointer overflow-hidden
                      ${isActive 
                        ? 'bg-gradient-to-r from-teal-50 via-cyan-50 to-teal-50 dark:from-teal-900/30 dark:via-cyan-900/30 dark:to-teal-900/30 border-2 border-teal-500 dark:border-teal-400 shadow-xl shadow-teal-500/20 scale-[1.02]' 
                        : 'bg-white dark:bg-gray-800/50 border-2 border-gray-200 dark:border-gray-700 hover:border-teal-300 dark:hover:border-teal-600 shadow-md hover:shadow-lg'
                      }
                    `}
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        {/* Step Number Badge */}
                        <div 
                          className={`
                            flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl
                            transition-all duration-300
                            ${isActive 
                              ? 'bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-lg' 
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                            }
                          `}
                        >
                          {step.number}
                        </div>

                        {/* Step Content */}
                        <div className="flex-1 min-w-0">
                          <h3 
                            className={`
                              text-lg md:text-xl font-bold mb-2 transition-colors duration-300
                              ${isActive 
                                ? 'text-teal-900 dark:text-teal-100' 
                                : 'text-gray-900 dark:text-white'
                              }
                            `}
                          >
                            {step.title}
                          </h3>
                          <p 
                            className={`
                              text-sm md:text-base leading-relaxed transition-colors duration-300
                              ${isActive 
                                ? 'text-teal-700 dark:text-teal-300' 
                                : 'text-gray-600 dark:text-gray-400'
                              }
                            `}
                          >
                            {step.description}
                          </p>
                        </div>

                        {/* Icon */}
                        <div className="flex-shrink-0 hidden sm:block">
                          <div 
                            className={`
                              p-3 rounded-lg transition-all duration-300
                              ${isActive 
                                ? 'bg-teal-100 dark:bg-teal-800/30' 
                                : 'bg-gray-100 dark:bg-gray-700/30'
                              }
                            `}
                          >
                            <step.icon 
                              className={`
                                w-6 h-6 transition-colors duration-300
                                ${isActive 
                                  ? 'text-teal-600 dark:text-teal-400' 
                                  : 'text-gray-500 dark:text-gray-400'
                                }
                              `}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Active Gradient Highlight */}
                    {isActive && (
                      <>
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-teal-400 via-cyan-400 to-teal-600 rounded-l-2xl" />
                        <div className="absolute inset-0 bg-gradient-to-r from-teal-500/5 via-transparent to-cyan-500/5 pointer-events-none" />
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Progress Indicators */}
            <div className="flex justify-center gap-2 mt-6">
              {steps.map((step) => (
                <button
                  key={step.number}
                  onClick={() => setActiveStep(step.number)}
                  className={`
                    h-2 rounded-full transition-all duration-300
                    ${activeStep === step.number 
                      ? 'w-8 bg-teal-500' 
                      : 'w-2 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                    }
                  `}
                  aria-label={`Go to step ${step.number}`}
                />
              ))}
            </div>
          </div>

          {/* RIGHT SIDE - Image Display */}
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 shadow-2xl aspect-square lg:aspect-auto lg:h-[600px] border-2 border-teal-200 dark:border-teal-800">
              {/* Step 3 - Image Slider */}
              {activeStep === 3 ? (
                <>
                  <div className="relative w-full h-full">
                    {DEFAULT_SHOWCASE_IMAGES.map((img, imgIndex) => (
                      <img
                        key={imgIndex}
                        src={img}
                        alt={`Generated poster example ${imgIndex + 1}`}
                        className={`
                          absolute inset-0 w-full h-full object-cover
                          transition-opacity duration-500
                          ${currentSlide === imgIndex ? 'opacity-100' : 'opacity-0'}
                        `}
                        loading="lazy"
                      />
                    ))}
                  </div>
                  {/* Slider indicators */}
                  <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
                    {DEFAULT_SHOWCASE_IMAGES.map((_, imgIndex) => (
                      <button
                        key={imgIndex}
                        onClick={() => setCurrentSlide(imgIndex)}
                        className={`
                          h-2 rounded-full transition-all duration-300
                          ${currentSlide === imgIndex 
                            ? 'w-8 bg-teal-500' 
                            : 'w-2 bg-white/60 hover:bg-white/80'
                          }
                        `}
                        aria-label={`Go to slide ${imgIndex + 1}`}
                      />
                    ))}
                  </div>
                </>
              ) : activeStepImage ? (
                // Steps 1 & 2 - Static Images
                <img
                  src={activeStepImage}
                  alt={activeStepData?.title || `Step ${activeStep}`}
                  className="w-full h-full object-cover transition-opacity duration-500"
                  loading="lazy"
                />
              ) : null}

              {/* Decorative gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-teal-900/10 via-transparent to-cyan-900/10 pointer-events-none" />
            </div>

            {/* Floating Step Label with Gradient */}
            <div className="absolute top-6 left-6 bg-gradient-to-r from-teal-500 to-cyan-500 px-4 py-2 rounded-full shadow-lg">
              <span className="text-sm font-bold text-white">
                Step {activeStep} of {steps.length}
              </span>
            </div>
          </div>
        </div>

        {/* CTA Button with Gradient */}
        <div className="text-center mt-12">
          <button className="px-8 py-4 bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-600 hover:from-teal-700 hover:via-cyan-700 hover:to-teal-700 text-white rounded-xl font-semibold text-lg shadow-lg shadow-teal-500/30 hover:shadow-xl hover:shadow-teal-500/50 transition-all duration-200 hover:scale-105">
            Start Creating Free
          </button>
        </div>
      </div>
      
      {/* Large Mascot at Bottom Right - Outside container, fills half the section */}
      <div className="absolute bottom-0 right-0 z-0 opacity-15 dark:opacity-10 pointer-events-none overflow-hidden">
        <div className="w-[300px] h-[300px] lg:w-[600px] lg:h-[600px] translate-x-1/4 translate-y-1/4">
          <Mascot size="2xl" animate={false} className="w-full h-full" />
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
