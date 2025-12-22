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
    <section
      className='bg-gray-50 py-12 dark:bg-gray-900 md:py-20'
      aria-labelledby='social-proof-heading'
    >
      <div className='container mx-auto max-w-7xl px-4'>
        {/* Hidden heading for accessibility */}
        <h2 id='social-proof-heading' className='sr-only'>
          Customer Success Stories and Statistics
        </h2>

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

const StatisticsBanner: React.FC<StatisticsBannerProps> = ({
  statistics = [],
}) => {
  return (
    <div
      className='mb-16 md:mb-24'
      role='region'
      aria-label='Platform statistics'
    >
      <div className='grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-12'>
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
      className='transform text-center transition-all duration-500 hover:scale-105'
      style={{
        animationDelay: `${index * 100}ms`,
      }}
    >
      {/* Icon */}
      <div className='mb-4 flex justify-center'>
        <div className='flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 dark:bg-teal-900/30'>
          <Icon className='h-8 w-8 text-teal-600 dark:text-teal-400' />
        </div>
      </div>

      {/* Animated Number */}
      <div className='mb-2 text-4xl font-bold text-teal-600 dark:text-teal-400 md:text-5xl'>
        {displayValue}
      </div>

      {/* Label */}
      <div className='text-lg font-medium text-gray-700 dark:text-gray-300 md:text-xl'>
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

const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  testimonials = [],
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play carousel on mobile
  useEffect(() => {
    if (!isAutoPlaying) return;

    autoPlayRef.current = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % testimonials.length);
    }, 5000);

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [isAutoPlaying, testimonials.length]);

  const handlePrevious = () => {
    setIsAutoPlaying(false);
    setCurrentIndex(
      prev => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  const handleNext = () => {
    setIsAutoPlaying(false);
    setCurrentIndex(prev => (prev + 1) % testimonials.length);
  };

  if (testimonials.length === 0) return null;

  return (
    <div role='region' aria-label='Customer testimonials'>
      {/* Section Heading */}
      <div className='mb-12 text-center'>
        <h3 className='mb-4 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl'>
          Loved by Businesses Everywhere
        </h3>
        <p className='mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400'>
          See what our customers have to say about transforming their festival
          marketing
        </p>
      </div>

      {/* Desktop: 3-column grid */}
      <div className='hidden gap-6 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-8'>
        {testimonials.map((testimonial, index) => (
          <TestimonialCard
            key={index}
            testimonial={testimonial}
            index={index}
          />
        ))}
      </div>

      {/* Mobile: Carousel */}
      <div className='md:hidden'>
        <div className='relative'>
          {/* Testimonial Card */}
          <div className='overflow-hidden'>
            <div
              className='flex transition-transform duration-500 ease-in-out'
              style={{
                transform: `translateX(-${currentIndex * 100}%)`,
              }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className='w-full flex-shrink-0 px-2'>
                  <TestimonialCard testimonial={testimonial} index={index} />
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className='mt-6 flex items-center justify-center gap-4'>
            <button
              onClick={handlePrevious}
              className='flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
              aria-label='Previous testimonial'
            >
              <ChevronLeft className='h-5 w-5 text-gray-700 dark:text-gray-300' />
            </button>

            {/* Dots Indicator */}
            <div className='flex gap-2'>
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setCurrentIndex(index);
                  }}
                  className={`h-2 w-2 rounded-full transition-all ${
                    index === currentIndex
                      ? 'w-6 bg-teal-600 dark:bg-teal-400'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              className='flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
              aria-label='Next testimonial'
            >
              <ChevronRight className='h-5 w-5 text-gray-700 dark:text-gray-300' />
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

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  testimonial,
  index,
}) => {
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
      className={`rounded-xl border border-gray-200 bg-white p-6 shadow-lg transition-all duration-500 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
      }`}
      style={{
        transitionDelay: `${index * 100}ms`,
      }}
    >
      {/* Quote Icon */}
      <div className='mb-4' aria-hidden='true'>
        <Quote className='h-8 w-8 text-teal-600 opacity-50 dark:text-teal-400' />
      </div>

      {/* Quote Text */}
      <blockquote className='mb-6 leading-relaxed text-gray-700 dark:text-gray-300'>
        "{testimonial.quote}"
      </blockquote>

      {/* Author Info */}
      <div className='flex items-center gap-4'>
        {/* Avatar */}
        <div
          className='flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-teal-600 text-lg font-bold text-white'
          aria-hidden='true'
        >
          {testimonial.author.charAt(0)}
        </div>

        {/* Author Details */}
        <div className='min-w-0 flex-1'>
          <div className='truncate font-semibold text-gray-900 dark:text-white'>
            {testimonial.author}
          </div>
          <div className='truncate text-sm text-gray-600 dark:text-gray-400'>
            {testimonial.role}
          </div>
          <div className='truncate text-sm text-teal-600 dark:text-teal-400'>
            {testimonial.company}
          </div>
        </div>
      </div>
    </article>
  );
};

export default SocialProofSection;
