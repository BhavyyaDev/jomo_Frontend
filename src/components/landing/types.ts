/**
 * TypeScript interfaces for Landing Page components
 * 
 * These interfaces define the props and data structures used across
 * all landing page components, ensuring type safety and reusability.
 */

import type { LucideIcon } from 'lucide-react';

// ============================================================================
// Common Types
// ============================================================================

export interface CTAButton {
  text: string;
  onClick: () => void;
}

// ============================================================================
// Hero Section
// ============================================================================

export interface HeroSectionProps {
  headline?: string;
  subheadline?: string;
  primaryCTA?: CTAButton;
  secondaryCTA?: CTAButton;
  showcaseImages?: string[];
}

// ============================================================================
// Problem Section
// ============================================================================

export interface Problem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface ProblemSectionProps {
  heading?: string;
  problems?: Problem[];
}

// ============================================================================
// Solution Section
// ============================================================================

export interface Solution {
  icon: LucideIcon;
  title: string;
  description: string;
  benefit: string;
}

export interface SolutionSectionProps {
  heading?: string;
  solutions?: Solution[];
}

// ============================================================================
// How It Works Section
// ============================================================================

export interface Step {
  number: number;
  icon: LucideIcon;
  title: string;
  description: string;
  image?: string;
}

export interface HowItWorksSectionProps {
  heading?: string;
  steps?: Step[];
}

// ============================================================================
// Features Section
// ============================================================================

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  benefit: string;
}

export interface FeaturesSectionProps {
  heading?: string;
  subheading?: string;
  features?: Feature[];
}

// ============================================================================
// Social Proof Section
// ============================================================================

export interface Statistic {
  value: string;
  label: string;
  icon: LucideIcon;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar?: string;
}

export interface SocialProofSectionProps {
  statistics?: Statistic[];
  testimonials?: Testimonial[];
}

// ============================================================================
// Template Gallery Section
// ============================================================================

export interface TemplatePreview {
  id: string;
  name: string;
  category: string;
  thumbnail: string;
}

export interface TemplateGallerySectionProps {
  heading?: string;
  templates?: TemplatePreview[];
  onViewAll?: () => void;
}

// ============================================================================
// Pricing Section
// ============================================================================

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  credits: number;
  brandProfiles: number;
  features: string[];
  popular?: boolean;
  cta: CTAButton;
}

export interface PricingSectionProps {
  heading?: string;
  subheading?: string;
  plans?: PricingPlan[];
  billingToggle?: boolean;
}

// ============================================================================
// FAQ Section
// ============================================================================

export interface FAQ {
  question: string;
  answer: string;
}

export interface FAQSectionProps {
  heading?: string;
  faqs?: FAQ[];
}

// ============================================================================
// Final CTA Section
// ============================================================================

export interface FinalCTASectionProps {
  headline?: string;
  subheadline?: string;
  primaryCTA?: CTAButton;
  secondaryCTA?: CTAButton;
}

// ============================================================================
// Footer
// ============================================================================

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterSection {
  title: string;
  links: FooterLink[];
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: LucideIcon;
}

export interface LandingFooterProps {
  sections?: FooterSection[];
  socialLinks?: SocialLink[];
  copyright?: string;
}

// ============================================================================
// Header
// ============================================================================

export interface LandingHeaderProps {
  onSignupClick?: () => void;
  onLoginClick?: () => void;
}

// ============================================================================
// Main Landing Page
// ============================================================================

export interface LandingPageProps {
  // No props - fully self-contained
}
