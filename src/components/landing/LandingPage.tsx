/**
 * LandingPage - Main container component
 *
 * Composes all landing page sections in the correct order.
 * Manages scroll behavior and provides consistent spacing.
 *
 * Dependencies:
 * - React
 * - All section components
 *
 * Reusability: Fully self-contained, no external dependencies
 */

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { LandingPageProps } from './types';
import LandingHeader from './LandingHeader';
import HeroSection from './HeroSection';
import ProblemSection from './ProblemSection';
import SolutionSection from './SolutionSection';
import HowItWorksSection from './HowItWorksSection';
import FeaturesSection from './FeaturesSection';
import SocialProofSection from './SocialProofSection';
import TemplateGallerySection from './TemplateGallerySection';
import PricingSection from './PricingSection';
import FAQSection from './FAQSection';
import FinalCTASection from './FinalCTASection';
import LandingFooter from './LandingFooter';

const LandingPage: React.FC<LandingPageProps> = () => {
  const navigate = useNavigate();

  // Enable smooth scroll behavior
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';

    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  // Navigation handlers
  const handleSignup = () => {
    navigate('/login');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleViewTemplates = () => {
    navigate('/templates');
  };

  const handleViewAllTemplates = () => {
    navigate('/templates');
  };

  const scrollToPricing = () => {
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className='min-h-screen bg-white transition-colors duration-300 dark:bg-black'>
      {/* Skip to main content link for keyboard navigation */}
      <a
        href='#main-content'
        className='sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-teal-600 focus:px-6 focus:py-3 focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2'
      >
        Skip to main content
      </a>

      {/* Header - Sticky navigation */}
      <LandingHeader onSignupClick={handleSignup} onLoginClick={handleLogin} />

      {/* Main content */}
      <main id='main-content' className='w-full'>
        {/* Hero Section */}
        <section aria-labelledby='hero-heading' className='w-full'>
          <div className='mx-auto'>
            <HeroSection
              primaryCTA={{
                text: 'Start Creating Free',
                onClick: handleSignup,
              }}
              secondaryCTA={{
                text: 'View Templates',
                onClick: handleViewTemplates,
              }}
            />
          </div>
        </section>

        {/* Problem Section */}
        <section
          aria-labelledby='problems-heading'
          className='w-full py-12 md:py-20'
        >
          <div className='mx-auto'>
            <ProblemSection />
          </div>
        </section>

        {/* Solution Section */}
        <section
          aria-labelledby='solutions-heading'
          className='w-full py-12 md:py-20'
        >
          <div className='mx-auto'>
            <SolutionSection />
          </div>
        </section>

        {/* How It Works Section */}
        <section
          aria-labelledby='how-it-works-heading'
          id='how-it-works'
          className='w-full py-12 md:py-20'
        >
          <div className='mx-auto'>
            <HowItWorksSection />
          </div>
        </section>

        {/* Features Section */}
        <section
          aria-labelledby='features-heading'
          id='features'
          className='w-full py-12 md:py-20'
        >
          <div className='mx-auto'>
            <FeaturesSection />
          </div>
        </section>

        {/* Social Proof Section */}
        <section
          aria-labelledby='social-proof-heading'
          className='w-full py-12 md:py-20'
        >
          <div className='mx-auto'>
            <SocialProofSection />
          </div>
        </section>

        {/* Template Gallery Section */}
        <section
          aria-labelledby='templates-heading'
          id='templates'
          className='w-full py-12 md:py-20'
        >
          <div className='mx-auto'>
            <TemplateGallerySection onViewAll={handleViewAllTemplates} />
          </div>
        </section>

        {/* Pricing Section */}
        <section
          aria-labelledby='pricing-heading'
          id='pricing'
          className='w-full py-12 md:py-20'
        >
          <div className='mx-auto'>
            <PricingSection />
          </div>
        </section>

        {/* FAQ Section */}
        <section
          aria-labelledby='faq-heading'
          id='faq'
          className='w-full py-12 md:py-20'
        >
          <div className='mx-auto'>
            <FAQSection />
          </div>
        </section>

        {/* Final CTA Section */}
        <section aria-label='Get started with JOMO' className='w-full pt-12'>
          <div className='mx-auto'>
            <FinalCTASection
              primaryCTA={{
                text: 'Start Creating Free',
                onClick: handleSignup,
              }}
              secondaryCTA={{ text: 'View Pricing', onClick: scrollToPricing }}
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
};

export default LandingPage;
