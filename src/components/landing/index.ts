/**
 * Landing Page Components - Barrel Export
 * 
 * Central export file for all landing page components, types, constants, and hooks.
 * This makes it easy to import components from a single location.
 * 
 * @example
 * ```tsx
 * import { LandingPage, HeroSection, HERO_CONTENT } from '@/components/landing';
 * ```
 */

// Main Components
export { default as LandingPage } from './LandingPage';
export { default as LandingHeader } from './LandingHeader';
export { default as HeroSection } from './HeroSection';
export { default as ProblemSection } from './ProblemSection';
export { default as SolutionSection } from './SolutionSection';
export { default as HowItWorksSection } from './HowItWorksSection';
export { default as FeaturesSection } from './FeaturesSection';
export { default as SocialProofSection } from './SocialProofSection';
export { default as TemplateGallerySection } from './TemplateGallerySection';
export { default as PricingSection } from './PricingSection';
export { default as FAQSection } from './FAQSection';
export { default as FinalCTASection } from './FinalCTASection';
export { default as LandingFooter } from './LandingFooter';

// Utility Components
export { OptimizedImage } from './OptimizedImage';
export type { OptimizedImageProps } from './OptimizedImage';

// Types
export type {
  // Common
  CTAButton,
  
  // Component Props
  LandingPageProps,
  LandingHeaderProps,
  HeroSectionProps,
  ProblemSectionProps,
  SolutionSectionProps,
  HowItWorksSectionProps,
  FeaturesSectionProps,
  SocialProofSectionProps,
  TemplateGallerySectionProps,
  PricingSectionProps,
  FAQSectionProps,
  FinalCTASectionProps,
  LandingFooterProps,
  
  // Data Types
  Problem,
  Solution,
  Step,
  Feature,
  Statistic,
  Testimonial,
  TemplatePreview,
  PricingPlan,
  FAQ,
  FooterLink,
  FooterSection,
  SocialLink,
} from './types';

// Constants
export {
  // Hero
  HERO_CONTENT,
  
  // Problem & Solution
  PROBLEMS,
  PROBLEM_SECTION_HEADING,
  SOLUTIONS,
  SOLUTION_SECTION_HEADING,
  
  // How It Works
  STEPS,
  HOW_IT_WORKS_HEADING,
  
  // Features
  FEATURES,
  FEATURES_SECTION_HEADING,
  FEATURES_SECTION_SUBHEADING,
  
  // Social Proof
  STATISTICS,
  TESTIMONIALS,
  
  // Template Gallery
  TEMPLATE_GALLERY_HEADING,
  TEMPLATE_PREVIEWS,
  
  // Pricing
  PRICING_PLANS,
  PRICING_SECTION_HEADING,
  PRICING_SECTION_SUBHEADING,
  
  // FAQ
  FAQS,
  FAQ_SECTION_HEADING,
  
  // Final CTA
  FINAL_CTA_CONTENT,
  
  // Footer
  FOOTER_SECTIONS,
  SOCIAL_LINKS,
  FOOTER_COPYRIGHT,
  FOOTER_TAGLINE,
} from './constants';

// Hooks
export {
  useScrollAnimation,
  useStaggeredAnimation,
  type UseScrollAnimationOptions,
  type UseScrollAnimationReturn,
  type UseStaggeredAnimationOptions,
  type UseStaggeredAnimationReturn,
} from './hooks/useScrollAnimation';

export {
  useIntersectionObserver,
  useIntersectionProgress,
  useLazyLoad,
  useCountUp,
  type UseIntersectionObserverOptions,
  type UseIntersectionObserverReturn,
  type UseIntersectionProgressReturn,
  type UseLazyLoadReturn,
  type UseCountUpOptions,
  type UseCountUpReturn,
} from './hooks/useIntersectionObserver';
