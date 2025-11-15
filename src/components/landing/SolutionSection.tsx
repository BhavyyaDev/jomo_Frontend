/**
 * SolutionSection - Show how the product solves pain points
 * 
 * Displays solution cards with checkmark icons, benefits,
 * and teal accent colors for positive reinforcement.
 * 
 * @component
 * @example
 * ```tsx
 * <SolutionSection
 *   heading="The Solution"
 *   solutions={[
 *     {
 *       icon: CheckCircle,
 *       title: "Create Posters in Seconds",
 *       description: "AI generates professional festival posters instantly...",
 *       benefit: "Save hours of design time"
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
import type { SolutionSectionProps } from './types';
import { SOLUTIONS, SOLUTION_SECTION_HEADING } from './constants';
import { useStaggeredAnimation } from './hooks/useScrollAnimation';

const SolutionSection: React.FC<SolutionSectionProps> = ({
  heading = SOLUTION_SECTION_HEADING,
  solutions = SOLUTIONS,
}) => {
  // Staggered animation for solution cards
  const { ref: cardsRef, getItemProps } = useStaggeredAnimation({
    itemCount: solutions.length,
    staggerDelay: 150,
    threshold: 0.1,
    triggerOnce: true,
  });

  return (
    <section className="py-12 md:py-20 bg-gray-50 dark:bg-gray-950">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
        {/* Section Heading */}
        <div className="text-center mb-12 md:mb-16">
          <h2 id="solutions-heading" className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
            {heading}
          </h2>
        </div>

        {/* Solution Cards Grid */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8"
        >
          {solutions.map((solution, index) => {
            const itemProps = getItemProps(index);
            const Icon = solution.icon;

            return (
              <article
                key={index}
                {...itemProps}
                className={`
                  group relative p-6 md:p-8
                  bg-white dark:bg-gray-900
                  border-2 border-gray-200 dark:border-gray-800
                  rounded-xl
                  transition-all duration-500
                  hover:border-teal-500 dark:hover:border-teal-400
                  hover:shadow-xl hover:shadow-teal-500/10
                  hover:-translate-y-1
                  ${itemProps.className}
                `}
                style={itemProps.style}
              >
                {/* Gradient border effect on hover */}
                <div
                  className="
                    absolute inset-0 rounded-xl
                    bg-gradient-to-br from-teal-500/0 via-teal-500/0 to-teal-500/0
                    group-hover:from-teal-500/5 group-hover:via-teal-500/10 group-hover:to-teal-500/5
                    transition-all duration-500
                    pointer-events-none
                  "
                  aria-hidden="true"
                />

                {/* Content */}
                <div className="relative z-10">
                  {/* Icon with teal/green color to indicate solution */}
                  <div className="mb-4" aria-hidden="true">
                    <div
                      className="
                        inline-flex items-center justify-center
                        w-12 h-12 md:w-14 md:h-14
                        rounded-lg
                        bg-teal-100 dark:bg-teal-900/20
                        text-teal-600 dark:text-teal-400
                        transition-transform duration-300
                        group-hover:scale-110
                      "
                    >
                      <Icon className="w-6 h-6 md:w-7 md:h-7" />
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    {solution.title}
                  </h3>

                  {/* Description */}
                  <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                    {solution.description}
                  </p>

                  {/* Benefit - highlighted in teal */}
                  <div className="flex items-start gap-2 pt-2 border-t border-gray-200 dark:border-gray-800">
                    <div className="flex-shrink-0 mt-1" aria-hidden="true">
                      <svg
                        className="w-5 h-5 text-teal-600 dark:text-teal-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </div>
                    <p className="text-base md:text-lg font-semibold text-teal-600 dark:text-teal-400 italic">
                      {solution.benefit}
                    </p>
                  </div>
                </div>

                {/* Decorative element */}
                <div
                  className="
                    absolute top-0 right-0 w-24 h-24
                    bg-gradient-to-br from-teal-500/5 to-transparent
                    rounded-bl-full
                    pointer-events-none
                    opacity-0 group-hover:opacity-100
                    transition-opacity duration-500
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

export default SolutionSection;
