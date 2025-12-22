/**
 * FAQSection - Frequently asked questions accordion
 *
 * Displays FAQs in an expandable accordion format with smooth animations.
 * Only one FAQ can be open at a time for better UX.
 *
 * @component
 * @example
 * ```tsx
 * <FAQSection
 *   heading="Frequently Asked Questions"
 *   faqs={[
 *     {
 *       question: "How does it work?",
 *       answer: "It's simple and easy to use..."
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

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FAQSectionProps } from './types';
import { FAQS, FAQ_SECTION_HEADING } from './constants';
import { useScrollAnimation } from './hooks/useScrollAnimation';

const FAQSection: React.FC<FAQSectionProps> = ({
  heading = FAQ_SECTION_HEADING,
  faqs = FAQS,
}) => {
  // Track which FAQ is currently open (only one at a time)
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Scroll animation for section
  const { ref: sectionRef, isVisible } = useScrollAnimation({
    threshold: 0.1,
    triggerOnce: true,
  });

  // Toggle FAQ open/closed
  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      ref={sectionRef}
      className='bg-gray-50 py-12 dark:bg-gray-900/50 md:py-20'
    >
      <div className='container mx-auto max-w-4xl px-4 md:px-6 lg:px-8'>
        {/* Section Header */}
        <div
          className={`mb-12 text-center transition-all duration-700 ease-out md:mb-16 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'} `}
        >
          <h2
            id='faq-heading'
            className='text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl'
          >
            {heading}
          </h2>
        </div>

        {/* FAQ Accordion */}
        <div className='space-y-4'>
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const delay = index * 50;

            return (
              <div
                key={index}
                className={`transition-all duration-700 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'} `}
                style={{
                  transitionDelay: isVisible ? `${delay}ms` : '0ms',
                }}
              >
                {/* FAQ Item */}
                <div
                  className={`overflow-hidden rounded-lg border border-gray-200 bg-white transition-all duration-300 hover:border-teal-500/50 hover:shadow-lg hover:shadow-teal-500/5 dark:border-gray-800 dark:bg-gray-900 ${isOpen ? 'border-teal-500/50 shadow-lg shadow-teal-500/10' : ''} `}
                >
                  {/* Question Button */}
                  <button
                    onClick={() => toggleFAQ(index)}
                    className='flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors duration-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-teal-500 dark:hover:bg-gray-800/50 md:px-8 md:py-6'
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                  >
                    {/* Question Text */}
                    <span className='pr-4 text-lg font-semibold text-gray-900 dark:text-white md:text-xl'>
                      {faq.question}
                    </span>

                    {/* Chevron Icon */}
                    <ChevronDown
                      className={`h-5 w-5 flex-shrink-0 text-teal-600 transition-transform duration-300 ease-out dark:text-teal-400 md:h-6 md:w-6 ${isOpen ? 'rotate-180' : 'rotate-0'} `}
                      aria-hidden='true'
                    />
                  </button>

                  {/* Answer Panel */}
                  <div
                    id={`faq-answer-${index}`}
                    className={`overflow-hidden transition-all duration-300 ease-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'} `}
                    aria-hidden={!isOpen}
                  >
                    <div className='px-6 pb-5 pt-0 md:px-8 md:pb-6'>
                      <div className='border-t border-gray-200 pt-4 dark:border-gray-800'>
                        <p className='text-base leading-relaxed text-gray-600 dark:text-gray-400 md:text-lg'>
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional: Contact Support CTA */}
        <div
          className={`mt-12 text-center transition-all delay-500 duration-700 ease-out md:mt-16 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'} `}
        >
          <p className='mb-4 text-gray-600 dark:text-gray-400'>
            Still have questions?
          </p>
          <a
            href='/support'
            className='inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium text-teal-600 transition-colors duration-200 hover:text-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 dark:text-teal-400 dark:hover:text-teal-300 dark:focus:ring-offset-black'
          >
            Contact Support
            <ChevronDown className='h-4 w-4 -rotate-90' />
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
