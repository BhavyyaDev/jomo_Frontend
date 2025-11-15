/**
 * PricingSection - Pricing plans display
 * 
 * Displays pricing tiers with features and CTA buttons.
 * Includes optional billing toggle and visual emphasis for popular plans.
 * 
 * @component
 * @example
 * ```tsx
 * <PricingSection
 *   heading="Simple, Transparent Pricing"
 *   subheading="Choose the perfect plan"
 *   plans={[
 *     {
 *       id: 'pro',
 *       name: 'Pro',
 *       price: 2600,
 *       interval: 'monthly',
 *       credits: 100,
 *       brandProfiles: 5,
 *       features: ['100 credits/month', '5 brand profiles'],
 *       popular: true,
 *       cta: { text: 'Get Started', onClick: handleSignup }
 *     }
 *   ]}
 *   billingToggle={false}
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
import { Check, Sparkles } from 'lucide-react';
import type { PricingSectionProps, PricingPlan } from './types';
import { PRICING_PLANS, PRICING_SECTION_HEADING, PRICING_SECTION_SUBHEADING } from './constants';
import { useStaggeredAnimation } from './hooks/useScrollAnimation';

const PricingSection: React.FC<PricingSectionProps> = ({
  heading = PRICING_SECTION_HEADING,
  subheading = PRICING_SECTION_SUBHEADING,
  plans: propPlans,
  billingToggle = false,
}) => {
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');

  // Use provided plans or default plans with CTA handlers
  const plans: PricingPlan[] = propPlans || PRICING_PLANS.map(plan => ({
    ...plan,
    cta: {
      text: plan.id === 'free' ? 'Get Started Free' : 'Get Started',
      onClick: () => {
        // Default handler - navigate to signup
        window.location.href = '/signup';
      },
    },
  }));

  // Staggered animation for pricing cards
  const { ref: plansRef, getItemProps } = useStaggeredAnimation({
    itemCount: plans.length,
    staggerDelay: 150,
    threshold: 0.1,
    triggerOnce: true,
  });

  // Format price for display
  const formatPrice = (price: number) => {
    if (price === 0) return '₹0';
    return `₹${price.toLocaleString('en-IN')}`;
  };

  return (
    <section id="pricing" className="py-12 md:py-20 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2 id="pricing-heading" className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {heading}
          </h2>
          {subheading && (
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400">
              {subheading}
            </p>
          )}

          {/* Billing Toggle (if enabled) */}
          {billingToggle && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <span
                className={`text-base font-medium transition-colors ${
                  billingInterval === 'monthly'
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-500 dark:text-gray-500'
                }`}
              >
                Monthly
              </span>
              <button
                onClick={() => setBillingInterval(billingInterval === 'monthly' ? 'yearly' : 'monthly')}
                className="
                  relative w-14 h-7 rounded-full
                  bg-gray-300 dark:bg-gray-700
                  transition-colors duration-300
                  focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2
                  dark:focus:ring-offset-gray-900
                "
                aria-label="Toggle billing interval"
              >
                <span
                  className={`
                    absolute top-1 left-1 w-5 h-5 rounded-full
                    bg-white dark:bg-gray-300
                    transition-transform duration-300
                    ${billingInterval === 'yearly' ? 'translate-x-7' : 'translate-x-0'}
                  `}
                />
              </button>
              <span
                className={`text-base font-medium transition-colors ${
                  billingInterval === 'yearly'
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-500 dark:text-gray-500'
                }`}
              >
                Yearly
                <span className="ml-2 text-sm text-teal-600 dark:text-teal-400 font-semibold">
                  Save 20%
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Pricing Cards Grid */}
        <div
          ref={plansRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto"
        >
          {plans.map((plan, index) => {
            const itemProps = getItemProps(index);
            const isPopular = plan.popular;

            return (
              <article
                key={plan.id}
                {...itemProps}
                className={`
                  relative p-8 md:p-10
                  bg-white dark:bg-black
                  rounded-2xl
                  transition-all duration-500 ease-out
                  ${itemProps.className}
                  ${
                    isPopular
                      ? 'border-2 border-teal-500 shadow-2xl shadow-teal-500/20 scale-105 md:scale-110'
                      : 'border border-gray-200 dark:border-gray-800 shadow-lg hover:shadow-xl'
                  }
                `}
                style={itemProps.style}
                aria-label={`${plan.name} plan - ${formatPrice(plan.price)} per ${plan.interval === 'monthly' ? 'month' : 'year'}`}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div
                      className="
                        flex items-center gap-1.5 px-4 py-1.5
                        bg-gradient-to-r from-teal-500 to-teal-600
                        text-white text-sm font-semibold
                        rounded-full shadow-lg
                      "
                      aria-label="Most popular plan"
                    >
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      Most Popular
                    </div>
                  </div>
                )}

                {/* Plan Name */}
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {plan.name}
                </h3>

                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
                      {formatPrice(plan.price)}
                    </span>
                    <span className="text-lg text-gray-600 dark:text-gray-400">
                      /{plan.interval === 'monthly' ? 'mo' : 'yr'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    {plan.credits} credits per {plan.interval === 'monthly' ? 'month' : 'year'}
                  </p>
                </div>

                {/* CTA Button */}
                <button
                  onClick={plan.cta.onClick}
                  className={`
                    w-full py-3 px-6 rounded-lg
                    font-semibold text-base
                    transition-all duration-300
                    focus:outline-none focus:ring-2 focus:ring-offset-2
                    dark:focus:ring-offset-black
                    ${
                      isPopular
                        ? 'bg-teal-600 hover:bg-teal-700 text-white focus:ring-teal-500 shadow-lg hover:shadow-xl hover:scale-105'
                        : 'bg-white dark:bg-gray-900 border-2 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:border-teal-500 dark:hover:border-teal-500 focus:ring-teal-500'
                    }
                  `}
                >
                  {plan.cta.text}
                </button>

                {/* Features List */}
                <ul className="mt-8 space-y-4">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <Check
                        className={`
                          w-5 h-5 flex-shrink-0 mt-0.5
                          ${isPopular ? 'text-teal-600 dark:text-teal-400' : 'text-gray-600 dark:text-gray-400'}
                        `}
                      />
                      <span className="text-base text-gray-700 dark:text-gray-300">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Popular plan glow effect */}
                {isPopular && (
                  <div
                    className="
                      absolute inset-0 rounded-2xl
                      bg-gradient-to-br from-teal-500/10 via-transparent to-teal-500/5
                      pointer-events-none
                    "
                    aria-hidden="true"
                  />
                )}
              </article>
            );
          })}
        </div>

        {/* Additional Info */}
        <div className="text-center mt-12">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            All plans include access to 500+ festival templates and high-resolution downloads.
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Need a custom plan?{' '}
            <a
              href="/contact"
              className="text-teal-600 dark:text-teal-400 hover:underline font-medium"
            >
              Contact us
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
