/**
 * ProblemSection - Highlight common pain points
 * 
 * Displays customer pain points that the product solves,
 * using red/orange icons to indicate problems.
 * 
 * @component
 * @example
 * ```tsx
 * <ProblemSection
 *   heading="The Challenge"
 *   problems={[
 *     {
 *       icon: Clock,
 *       title: "Time-Consuming Design Process",
 *       description: "Creating festival posters from scratch takes hours..."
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
import type { ProblemSectionProps } from './types';
import { PROBLEMS, PROBLEM_SECTION_HEADING } from './constants';
import { useStaggeredAnimation } from './hooks/useScrollAnimation';

const ProblemSection: React.FC<ProblemSectionProps> = ({
  heading = PROBLEM_SECTION_HEADING,
  problems = PROBLEMS,
}) => {
  // Staggered animation for problem cards
  const { ref: cardsRef, getItemProps } = useStaggeredAnimation({
    itemCount: problems.length,
    staggerDelay: 150,
    threshold: 0.1,
    triggerOnce: true,
  });

  return (
    <section className="py-12 md:py-20 bg-white dark:bg-black">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
        {/* Section Heading */}
        <div className="text-center mb-12 md:mb-16">
          <h2 id="problems-heading" className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
            {heading}
          </h2>
        </div>

        {/* Problem Cards Grid */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8"
        >
          {problems.map((problem, index) => {
            const itemProps = getItemProps(index);
            const Icon = problem.icon;

            return (
              <article
                key={index}
                {...itemProps}
                className={`
                  group relative p-6 md:p-8
                  bg-gray-50 dark:bg-gray-900
                  border border-gray-200 dark:border-gray-800
                  rounded-xl
                  transition-all duration-500
                  hover:shadow-lg hover:shadow-gray-200/50 dark:hover:shadow-gray-900/50
                  hover:-translate-y-1
                  ${itemProps.className}
                `}
                style={itemProps.style}
              >
                {/* Icon with red/orange color to indicate pain point */}
                <div className="mb-4" aria-hidden="true">
                  <div
                    className="
                      inline-flex items-center justify-center
                      w-12 h-12 md:w-14 md:h-14
                      rounded-lg
                      bg-red-100 dark:bg-red-900/20
                      text-red-600 dark:text-red-400
                      transition-transform duration-300
                      group-hover:scale-110
                    "
                  >
                    <Icon className="w-6 h-6 md:w-7 md:h-7" />
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  {problem.title}
                </h3>

                {/* Description */}
                <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                  {problem.description}
                </p>

                {/* Decorative element */}
                <div
                  className="
                    absolute top-0 right-0 w-20 h-20
                    bg-gradient-to-br from-red-500/5 to-transparent
                    rounded-bl-full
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

export default ProblemSection;
