/**
 * FeaturesSection - Landing page features showcase
 *
 * Displays key features in a responsive grid with icons, descriptions,
 * and benefits. Includes scroll-triggered animations and hover effects.
 *
 * @component
 * @example
 * ```tsx
 * <FeaturesSection
 *   heading="Everything You Need"
 *   subheading="Powerful features for your business"
 *   features={[
 *     {
 *       icon: Layout,
 *       title: "500+ Templates",
 *       description: "Professionally designed templates",
 *       benefit: "Always have the perfect design ready"
 *     }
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

import React from 'react';
import type { FeaturesSectionProps } from './types';
import {
  FEATURES,
  FEATURES_SECTION_HEADING,
  FEATURES_SECTION_SUBHEADING,
} from './constants';
import { useStaggeredAnimation } from './hooks/useScrollAnimation';

const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  heading = FEATURES_SECTION_HEADING,
  subheading = FEATURES_SECTION_SUBHEADING,
  features = FEATURES,
}) => {
  // Staggered animation for feature cards
  const { ref: featuresRef, getItemProps } = useStaggeredAnimation({
    itemCount: features.length,
    staggerDelay: 100,
    threshold: 0.1,
    triggerOnce: true,
  });

  return (
    <section className='bg-white py-12 dark:bg-black md:py-20'>
      <div className='container mx-auto px-4 md:px-6 lg:px-8'>
        {/* Section Header */}
        <div className='mx-auto mb-12 max-w-3xl text-center md:mb-16'>
          <h2
            id='features-heading'
            className='mb-4 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl'
          >
            {heading}
          </h2>
          {subheading && (
            <p className='text-lg text-gray-600 dark:text-gray-400 md:text-xl'>
              {subheading}
            </p>
          )}
        </div>

        {/* Features Grid */}
        <div
          ref={featuresRef}
          className='grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3'
        >
          {features.map((feature, index) => {
            const itemProps = getItemProps(index);
            const Icon = feature.icon;

            return (
              <article
                key={index}
                {...itemProps}
                className={`group relative rounded-xl border border-gray-200 bg-gray-50 p-6 transition-all duration-500 ease-out hover:-translate-y-2 hover:border-teal-500/50 hover:shadow-xl hover:shadow-teal-500/10 dark:border-gray-800 dark:bg-gray-900 md:p-8 ${itemProps.className} `}
                style={itemProps.style}
              >
                {/* Icon */}
                <div
                  className='mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-teal-100 transition-all duration-300 group-hover:scale-110 group-hover:bg-teal-500 dark:bg-teal-900/30 md:mb-6 md:h-16 md:w-16'
                  aria-hidden='true'
                >
                  <Icon className='h-7 w-7 text-teal-600 transition-colors duration-300 group-hover:text-white dark:text-teal-400 md:h-8 md:w-8' />
                </div>

                {/* Title */}
                <h3 className='mb-3 text-xl font-bold text-gray-900 dark:text-white md:text-2xl'>
                  {feature.title}
                </h3>

                {/* Description */}
                <p className='mb-4 text-base leading-relaxed text-gray-600 dark:text-gray-400'>
                  {feature.description}
                </p>

                {/* Benefit */}
                <p className='text-sm font-medium italic text-teal-600 dark:text-teal-400'>
                  {feature.benefit}
                </p>

                {/* Hover gradient border effect */}
                <div
                  className='pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-teal-500/0 via-teal-500/0 to-teal-500/0 transition-all duration-500 group-hover:from-teal-500/10 group-hover:via-teal-500/5 group-hover:to-transparent'
                  aria-hidden='true'
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
