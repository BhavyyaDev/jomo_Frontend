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
      className="py-12 md:py-20 bg-gray-50 dark:bg-gray-900/50"
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-4xl">
        {/* Section Header */}
        <div
          className={`
            text-center mb-12 md:mb-16
            transition-all duration-700 ease-out
            ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
          `}
        >
          <h2 id="faq-heading" className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
            {heading}
          </h2>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const delay = index * 50;

            return (
              <div
                key={index}
                className={`
                  transition-all duration-700 ease-out
                  ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
                `}
                style={{
                  transitionDelay: isVisible ? `${delay}ms` : '0ms',
                }}
              >
                {/* FAQ Item */}
                <div
                  className={`
                    bg-white dark:bg-gray-900
                    border border-gray-200 dark:border-gray-800
                    rounded-lg
                    overflow-hidden
                    transition-all duration-300
                    hover:border-teal-500/50
                    hover:shadow-lg hover:shadow-teal-500/5
                    ${isOpen ? 'border-teal-500/50 shadow-lg shadow-teal-500/10' : ''}
                  `}
                >
                  {/* Question Button */}
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="
                      w-full px-6 py-5 md:px-8 md:py-6
                      flex items-center justify-between gap-4
                      text-left
                      transition-colors duration-200
                      hover:bg-gray-50 dark:hover:bg-gray-800/50
                      focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-inset
                    "
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                  >
                    {/* Question Text */}
                    <span className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white pr-4">
                      {faq.question}
                    </span>

                    {/* Chevron Icon */}
                    <ChevronDown
                      className={`
                        w-5 h-5 md:w-6 md:h-6
                        text-teal-600 dark:text-teal-400
                        flex-shrink-0
                        transition-transform duration-300 ease-out
                        ${isOpen ? 'rotate-180' : 'rotate-0'}
                      `}
                      aria-hidden="true"
                    />
                  </button>

                  {/* Answer Panel */}
                  <div
                    id={`faq-answer-${index}`}
                    className={`
                      overflow-hidden
                      transition-all duration-300 ease-out
                      ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}
                    `}
                    aria-hidden={!isOpen}
                  >
                    <div className="px-6 pb-5 md:px-8 md:pb-6 pt-0">
                      <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
                        <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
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
          className={`
            mt-12 md:mt-16 text-center
            transition-all duration-700 ease-out delay-500
            ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
          `}
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Still have questions?
          </p>
          <a
            href="/support"
            className="
              inline-flex items-center gap-2
              text-teal-600 dark:text-teal-400
              font-medium
              hover:text-teal-700 dark:hover:text-teal-300
              transition-colors duration-200
              focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2
              dark:focus:ring-offset-black
              rounded-lg px-4 py-2
            "
          >
            Contact Support
            <ChevronDown className="w-4 h-4 -rotate-90" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
