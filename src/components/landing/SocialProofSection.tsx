/**
 * SocialProofSection - Statistics and testimonials
 * 
 * Displays statistics with animated counters and customer testimonials.
 * 
 * Dependencies:
 * - lucide-react (icons)
 * - Tailwind CSS (styling)
 * 
 * Reusability: Can be extracted and used in any React project
 */

import React, { useState, useEffect, useRef } from 'react';
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import type { SocialProofSectionProps } from './types';
import { useCountUp } from './hooks/useIntersectionObserver';
import { STATISTICS, TESTIMONIALS } from './constants';

const SocialProofSection: React.FC<SocialProofSectionProps> = ({
  statistics = STATISTICS,
  testimonials = TESTIMONIALS,
}) => {
  return (
    <section className="py-12 md:py-20 bg-gray-50 dark:bg-gray-900" aria-labelledby="social-proof-heading">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Hidden heading for accessibility */}
        <h2 id="social-proof-heading" className="sr-only">Customer Success Stories and Statistics</h2>
        
        {/* Statistics Banner */}
        <StatisticsBanner statistics={statistics} />
        
        {/* Testimonials Section */}
        <TestimonialsSection testimonials={testimonials} />
      </div>
    </section>
  );
};

// ============================================================================
// Statistics Banner Component
// ============================================================================

interface StatisticsBannerProps {
  statistics: SocialProofSectionProps['statistics'];
}

const StatisticsBanner: React.FC<StatisticsBannerProps> = ({ statistics = [] }) => {
  return (
    <div className="mb-16 md:mb-24" role="region" aria-label="Platform statistics">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
        {statistics.map((stat, index) => (
          <StatisticCard key={index} statistic={stat} index={index} />
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// Statistic Card with Animated Counter
// ============================================================================

interface StatisticCardProps {
  statistic: NonNullable<SocialProofSectionProps['statistics']>[number];
  index: number;
}

const StatisticCard: React.FC<StatisticCardProps> = ({ statistic, index }) => {
  const Icon = statistic.icon;
  const targetValue = parseInt(statistic.value.replace(/\D/g, ''), 10);
  const hasPlus = statistic.value.includes('+');
  
  const { ref, count } = useCountUp({
    start: 0,
    end: targetValue,
    duration: 2000,
    threshold: 0.3,
    easing: 'easeOutCubic',
  });

  // Format the count with commas
  const formattedCount = count.toLocaleString();
  const displayValue = hasPlus ? `${formattedCount}+` : formattedCount;

  return (
    <div
      ref={ref}
      className="text-center transform transition-all duration-500 hover:scale-105"
      style={{
        animationDelay: `${index * 100}ms`,
      }}
    >
      {/* Icon */}
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
          <Icon className="w-8 h-8 text-teal-600 dark:text-teal-400" />
        </div>
      </div>
      
      {/* Animated Number */}
      <div className="text-4xl md:text-5xl font-bold text-teal-600 dark:text-teal-400 mb-2">
        {displayValue}
      </div>
      
      {/* Label */}
      <div className="text-lg md:text-xl text-gray-700 dark:text-gray-300 font-medium">
        {statistic.label}
      </div>
    </div>
  );
};

// ============================================================================
// Testimonials Section
// ============================================================================

interface TestimonialsSectionProps {
  testimonials: SocialProofSectionProps['testimonials'];
}

const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ testimonials = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play carousel on mobile
  useEffect(() => {
    if (!isAutoPlaying) return;

    autoPlayRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [isAutoPlaying, testimonials.length]);

  const handlePrevious = () => {
    setIsAutoPlaying(false);
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setIsAutoPlaying(false);
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  if (testimonials.length === 0) return null;

  return (
    <div role="region" aria-label="Customer testimonials">
      {/* Section Heading */}
      <div className="text-center mb-12">
        <h3 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Loved by Businesses Everywhere
        </h3>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          See what our customers have to say about transforming their festival marketing
        </p>
      </div>

      {/* Desktop: 3-column grid */}
      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {testimonials.map((testimonial, index) => (
          <TestimonialCard
            key={index}
            testimonial={testimonial}
            index={index}
          />
        ))}
      </div>

      {/* Mobile: Carousel */}
      <div className="md:hidden">
        <div className="relative">
          {/* Testimonial Card */}
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * 100}%)`,
              }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="w-full flex-shrink-0 px-2">
                  <TestimonialCard testimonial={testimonial} index={index} />
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-center items-center gap-4 mt-6">
            <button
              onClick={handlePrevious}
              className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>

            {/* Dots Indicator */}
            <div className="flex gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setCurrentIndex(index);
                  }}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? 'bg-teal-600 dark:bg-teal-400 w-6'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              aria-label="Next testimonial"
            >
              <ChevronRight className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Testimonial Card Component
// ============================================================================

interface TestimonialCardProps {
  testimonial: NonNullable<SocialProofSectionProps['testimonials']>[number];
  index: number;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial, index }) => {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={cardRef}
      className={`bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-500 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
      style={{
        transitionDelay: `${index * 100}ms`,
      }}
    >
      {/* Quote Icon */}
      <div className="mb-4" aria-hidden="true">
        <Quote className="w-8 h-8 text-teal-600 dark:text-teal-400 opacity-50" />
      </div>

      {/* Quote Text */}
      <blockquote className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
        "{testimonial.quote}"
      </blockquote>

      {/* Author Info */}
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0" aria-hidden="true">
          {testimonial.author.charAt(0)}
        </div>

        {/* Author Details */}
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-900 dark:text-white truncate">
            {testimonial.author}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
            {testimonial.role}
          </div>
          <div className="text-sm text-teal-600 dark:text-teal-400 truncate">
            {testimonial.company}
          </div>
        </div>
      </div>
    </article>
  );
};

export default SocialProofSection;
