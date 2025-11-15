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
import { FEATURES, FEATURES_SECTION_HEADING, FEATURES_SECTION_SUBHEADING } from './constants';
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
    <section className="py-12 md:py-20 bg-white dark:bg-black">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2 id="features-heading" className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {heading}
          </h2>
          {subheading && (
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400">
              {subheading}
            </p>
          )}
        </div>

        {/* Features Grid */}
        <div
          ref={featuresRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
        >
          {features.map((feature, index) => {
            const itemProps = getItemProps(index);
            const Icon = feature.icon;

            return (
              <article
                key={index}
                {...itemProps}
                className={`
                  group relative p-6 md:p-8
                  bg-gray-50 dark:bg-gray-900
                  border border-gray-200 dark:border-gray-800
                  rounded-xl
                  transition-all duration-500 ease-out
                  hover:shadow-xl hover:shadow-teal-500/10
                  hover:-translate-y-2
                  hover:border-teal-500/50
                  ${itemProps.className}
                `}
                style={itemProps.style}
              >
                {/* Icon */}
                <div
                  className="
                    w-14 h-14 md:w-16 md:h-16
                    rounded-full
                    bg-teal-100 dark:bg-teal-900/30
                    flex items-center justify-center
                    mb-5 md:mb-6
                    transition-all duration-300
                    group-hover:bg-teal-500
                    group-hover:scale-110
                  "
                  aria-hidden="true"
                >
                  <Icon
                    className="
                      w-7 h-7 md:w-8 md:h-8
                      text-teal-600 dark:text-teal-400
                      transition-colors duration-300
                      group-hover:text-white
                    "
                  />
                </div>

                {/* Title */}
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-base text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                  {feature.description}
                </p>

                {/* Benefit */}
                <p className="text-sm font-medium text-teal-600 dark:text-teal-400 italic">
                  {feature.benefit}
                </p>

                {/* Hover gradient border effect */}
                <div
                  className="
                    absolute inset-0 rounded-xl
                    bg-gradient-to-br from-teal-500/0 via-teal-500/0 to-teal-500/0
                    group-hover:from-teal-500/10 group-hover:via-teal-500/5 group-hover:to-transparent
                    transition-all duration-500
                    pointer-events-none
                  "
                  aria-hidden="true"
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
