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
    <section className='bg-white py-12 dark:bg-black md:py-20'>
      <div className='container mx-auto max-w-7xl px-4 md:px-6 lg:px-8'>
        {/* Section Heading */}
        <div className='mb-12 text-center md:mb-16'>
          <h2
            id='problems-heading'
            className='text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl'
          >
            {heading}
          </h2>
        </div>

        {/* Problem Cards Grid */}
        <div
          ref={cardsRef}
          className='grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8'
        >
          {problems.map((problem, index) => {
            const itemProps = getItemProps(index);
            const Icon = problem.icon;

            return (
              <article
                key={index}
                {...itemProps}
                className={`group relative rounded-xl border border-gray-200 bg-gray-50 p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-gray-200/50 dark:border-gray-800 dark:bg-gray-900 dark:hover:shadow-gray-900/50 md:p-8 ${itemProps.className} `}
                style={itemProps.style}
              >
                {/* Icon with red/orange color to indicate pain point */}
                <div className='mb-4' aria-hidden='true'>
                  <div className='inline-flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 text-red-600 transition-transform duration-300 group-hover:scale-110 dark:bg-red-900/20 dark:text-red-400 md:h-14 md:w-14'>
                    <Icon className='h-6 w-6 md:h-7 md:w-7' />
                  </div>
                </div>

                {/* Title */}
                <h3 className='mb-3 text-xl font-bold text-gray-900 dark:text-white md:text-2xl'>
                  {problem.title}
                </h3>

                {/* Description */}
                <p className='text-base leading-relaxed text-gray-600 dark:text-gray-400 md:text-lg'>
                  {problem.description}
                </p>

                {/* Decorative element */}
                <div
                  className='pointer-events-none absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-gradient-to-br from-red-500/5 to-transparent'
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

export default ProblemSection;
