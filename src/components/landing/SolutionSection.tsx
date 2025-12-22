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
    <section className='bg-gray-50 py-12 dark:bg-gray-950 md:py-20'>
      <div className='container mx-auto max-w-7xl px-4 md:px-6 lg:px-8'>
        {/* Section Heading */}
        <div className='mb-12 text-center md:mb-16'>
          <h2
            id='solutions-heading'
            className='text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl'
          >
            {heading}
          </h2>
        </div>

        {/* Solution Cards Grid */}
        <div
          ref={cardsRef}
          className='grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8'
        >
          {solutions.map((solution, index) => {
            const itemProps = getItemProps(index);
            const Icon = solution.icon;

            return (
              <article
                key={index}
                {...itemProps}
                className={`group relative rounded-xl border-2 border-gray-200 bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:border-teal-500 hover:shadow-xl hover:shadow-teal-500/10 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-teal-400 md:p-8 ${itemProps.className} `}
                style={itemProps.style}
              >
                {/* Gradient border effect on hover */}
                <div
                  className='pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-teal-500/0 via-teal-500/0 to-teal-500/0 transition-all duration-500 group-hover:from-teal-500/5 group-hover:via-teal-500/10 group-hover:to-teal-500/5'
                  aria-hidden='true'
                />

                {/* Content */}
                <div className='relative z-10'>
                  {/* Icon with teal/green color to indicate solution */}
                  <div className='mb-4' aria-hidden='true'>
                    <div className='inline-flex h-12 w-12 items-center justify-center rounded-lg bg-teal-100 text-teal-600 transition-transform duration-300 group-hover:scale-110 dark:bg-teal-900/20 dark:text-teal-400 md:h-14 md:w-14'>
                      <Icon className='h-6 w-6 md:h-7 md:w-7' />
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className='mb-3 text-xl font-bold text-gray-900 dark:text-white md:text-2xl'>
                    {solution.title}
                  </h3>

                  {/* Description */}
                  <p className='mb-4 text-base leading-relaxed text-gray-600 dark:text-gray-400 md:text-lg'>
                    {solution.description}
                  </p>

                  {/* Benefit - highlighted in teal */}
                  <div className='flex items-start gap-2 border-t border-gray-200 pt-2 dark:border-gray-800'>
                    <div className='mt-1 flex-shrink-0' aria-hidden='true'>
                      <svg
                        className='h-5 w-5 text-teal-600 dark:text-teal-400'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M13 7l5 5m0 0l-5 5m5-5H6'
                        />
                      </svg>
                    </div>
                    <p className='text-base font-semibold italic text-teal-600 dark:text-teal-400 md:text-lg'>
                      {solution.benefit}
                    </p>
                  </div>
                </div>

                {/* Decorative element */}
                <div
                  className='pointer-events-none absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-gradient-to-br from-teal-500/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100'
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

export default SolutionSection;
