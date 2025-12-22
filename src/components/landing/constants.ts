/**
 * Static content data for Landing Page components
 *
 * This file contains all the static content used across the landing page,
 * making it easy to update copy and maintain consistency.
 */

import {
  Clock,
  DollarSign,
  Palette,
  Calendar,
  CheckCircle,
  Users,
  Layout,
  Sparkles,
  Download,
  Coins,
  Building,
  Star,
  Twitter,
  Facebook,
  Instagram,
} from 'lucide-react';

import type {
  Problem,
  Solution,
  Step,
  Feature,
  Statistic,
  Testimonial,
  FAQ,
  FooterSection,
  SocialLink,
} from './types';

// ============================================================================
// Hero Section Content
// ============================================================================

export const HERO_CONTENT = {
  headline: 'Create Professional Festival Posters in Seconds with AI',
  subheadline:
    'Perfect for businesses, social media managers, and celebrations - No design skills required',
  primaryCTA: 'Start Creating Free',
  secondaryCTA: 'View Templates',
  showcaseImages: [
    'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
  ],
};

// ============================================================================
// Problem Section Content
// ============================================================================

export const PROBLEMS: Problem[] = [
  {
    icon: Clock,
    title: 'Time-Consuming Design Process',
    description:
      'Creating festival posters from scratch takes hours of work, pulling you away from running your business.',
  },
  {
    icon: DollarSign,
    title: 'Expensive Professional Designers',
    description:
      'Hiring designers for every festival is costly and not sustainable for small businesses.',
  },
  {
    icon: Palette,
    title: 'Inconsistent Branding',
    description:
      'Without a design system, your social media posts look different every time, hurting brand recognition.',
  },
  {
    icon: Calendar,
    title: 'Missing Festival Opportunities',
    description:
      'By the time you create content, the festival moment has passed and engagement opportunities are lost.',
  },
];

export const PROBLEM_SECTION_HEADING = 'The Challenge';

// ============================================================================
// Solution Section Content
// ============================================================================

export const SOLUTIONS: Solution[] = [
  {
    icon: CheckCircle,
    title: 'Create Posters in Seconds',
    description:
      'AI generates professional festival posters instantly with your brand information.',
    benefit: 'Save hours of design time',
  },
  {
    icon: CheckCircle,
    title: 'Affordable Subscription Plans',
    description:
      'Pay a fraction of designer costs with flexible monthly plans that fit your budget.',
    benefit: 'Save up to 90% on design costs',
  },
  {
    icon: CheckCircle,
    title: 'Automatic Brand Consistency',
    description:
      'Your logo, colors, and fonts are automatically applied to every poster you create.',
    benefit: 'Build stronger brand recognition',
  },
  {
    icon: CheckCircle,
    title: '500+ Festival Templates Ready',
    description:
      'Every major festival covered with multiple template options to choose from.',
    benefit: 'Never miss a festival moment',
  },
];

export const SOLUTION_SECTION_HEADING = 'The Solution';

// ============================================================================
// How It Works Section Content
// ============================================================================

export const STEPS: Step[] = [
  {
    number: 1,
    icon: Building,
    title: 'Create Your Brand',
    description:
      'Set up your business profile with logo, colors, and details in minutes.',
    image: '/screenshots/brand-creation.png',
  },
  {
    number: 2,
    icon: Layout,
    title: 'Choose a Template',
    description:
      'Browse 500+ festival templates for every occasion and celebration.',
    image: '/screenshots/template-gallery.png',
  },
  {
    number: 3,
    icon: Sparkles,
    title: 'Generate & Download',
    description:
      'AI creates your custom poster instantly - download and share immediately.',
    image: '/screenshots/generated-poster.png',
  },
];

export const HOW_IT_WORKS_HEADING = 'Create Stunning Posters in 3 Simple Steps';

// ============================================================================
// Features Section Content
// ============================================================================

export const FEATURES: Feature[] = [
  {
    icon: Layout,
    title: '500+ Festival Templates',
    description:
      'Professionally designed templates for every major festival and celebration.',
    benefit: 'Always have the perfect design ready',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Generation',
    description:
      'Advanced AI automatically applies your brand to templates in seconds.',
    benefit: 'No design skills needed',
  },
  {
    icon: Palette,
    title: 'Brand Consistency',
    description:
      'Your logo, colors, and fonts automatically applied to every poster.',
    benefit: 'Build stronger brand recognition',
  },
  {
    icon: Users,
    title: 'Multiple Brand Profiles',
    description: 'Manage multiple businesses or brands from a single account.',
    benefit: 'Perfect for agencies and multi-brand businesses',
  },
  {
    icon: Download,
    title: 'Instant Downloads',
    description:
      'Download high-resolution posters immediately in multiple formats.',
    benefit: 'Ready to post on social media instantly',
  },
  {
    icon: Coins,
    title: 'Credit-Based System',
    description:
      'Flexible credit system lets you create posters as needed without waste.',
    benefit: 'Pay only for what you use',
  },
];

export const FEATURES_SECTION_HEADING =
  'Everything You Need to Shine on Social Media';
export const FEATURES_SECTION_SUBHEADING =
  'Powerful features designed to make festival marketing effortless';

// ============================================================================
// Social Proof Section Content
// ============================================================================

export const STATISTICS: Statistic[] = [
  {
    value: '10000',
    label: 'Posters Created',
    icon: Star,
  },
  {
    value: '500',
    label: 'Active Businesses',
    icon: Building,
  },
  {
    value: '50',
    label: 'Festival Categories',
    icon: Calendar,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'JOMO has transformed how we handle festival marketing. We used to spend hours creating posters, now it takes seconds!',
    author: 'Priya Sharma',
    role: 'Marketing Manager',
    company: 'Sweet Delights Bakery',
    avatar: '/avatars/priya.jpg',
  },
  {
    quote:
      "As a small business owner, I can't afford a designer. JOMO gives me professional results at a fraction of the cost.",
    author: 'Rajesh Kumar',
    role: 'Owner',
    company: 'Kumar Electronics',
    avatar: '/avatars/rajesh.jpg',
  },
  {
    quote:
      'The brand consistency feature is a game-changer. All our festival posts now look professional and on-brand.',
    author: 'Anita Desai',
    role: 'Social Media Manager',
    company: 'Fashion Forward',
    avatar: '/avatars/anita.jpg',
  },
  {
    quote:
      'I manage 5 different brands and JOMO makes it so easy to create content for all of them. Highly recommended!',
    author: 'Vikram Patel',
    role: 'Agency Owner',
    company: 'Digital Boost Agency',
    avatar: '/avatars/vikram.jpg',
  },
  {
    quote:
      'The template variety is amazing. We never run out of fresh designs for our festival campaigns.',
    author: 'Meera Reddy',
    role: 'Content Creator',
    company: 'Spice Garden Restaurant',
    avatar: '/avatars/meera.jpg',
  },
  {
    quote:
      'JOMO has helped us never miss a festival opportunity. Our engagement has increased by 40% since we started using it.',
    author: 'Arjun Singh',
    role: 'Marketing Head',
    company: 'Tech Solutions Inc',
    avatar: '/avatars/arjun.jpg',
  },
];

// ============================================================================
// Pricing Section Content
// ============================================================================

export const PRICING_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'monthly' as const,
    credits: 3,
    brandProfiles: 1,
    features: [
      '3 credits per month',
      '1 brand profile',
      'Access to all templates',
      'Email support',
      'High-resolution downloads',
    ],
    popular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 2600,
    interval: 'monthly' as const,
    credits: 100,
    brandProfiles: 5,
    features: [
      '100 credits per month',
      '5 brand profiles',
      'Access to all templates',
      'Priority email support',
      'High-resolution downloads',
      'Advanced customization',
    ],
    popular: true,
  },
  {
    id: 'max',
    name: 'Max',
    price: 8800,
    interval: 'monthly' as const,
    credits: 500,
    brandProfiles: 20,
    features: [
      '500 credits per month',
      '20 brand profiles',
      'Access to all templates',
      'Priority support',
      'High-resolution downloads',
      'Advanced customization',
      'API access',
      'Dedicated account manager',
    ],
    popular: false,
  },
];

export const PRICING_SECTION_HEADING = 'Simple, Transparent Pricing';
export const PRICING_SECTION_SUBHEADING =
  'Choose the perfect plan for your business needs';

// ============================================================================
// FAQ Section Content
// ============================================================================

export const FAQS: FAQ[] = [
  {
    question: 'How does the credit system work?',
    answer:
      'Each poster generation costs 1 credit. Credits are included in your subscription plan and refresh monthly. Free plan includes 3 credits/month, Pro includes 100 credits/month, and Max includes 500 credits/month. Unused credits do not roll over.',
  },
  {
    question: 'Can I use my own logo and colors?',
    answer:
      'Yes! You can upload your logo and define your brand colors when creating your brand profile. JOMO will automatically apply them to all your posters, ensuring consistent branding across all your festival content.',
  },
  {
    question: 'What festivals are covered?',
    answer:
      'We cover 50+ major festivals including Diwali, Christmas, New Year, Holi, Eid, Dussehra, Ganesh Chaturthi, Navratri, Pongal, Onam, and many more. We regularly add new templates for upcoming festivals and celebrations.',
  },
  {
    question: 'Can I cancel my subscription anytime?',
    answer:
      'Yes, you can cancel your subscription at any time from your account settings. Your subscription will remain active until the end of your current billing period, and you can continue using your remaining credits.',
  },
  {
    question: 'Do I need design skills to use JOMO?',
    answer:
      'Not at all! JOMO is designed for non-designers. Simply create your brand profile, choose a template, and our AI does all the design work for you. No Photoshop or design experience required.',
  },
  {
    question: 'What file formats are available for download?',
    answer:
      'All posters are available in high-resolution PNG format (1080x1080px), optimized for social media platforms like Instagram, Facebook, and WhatsApp. The files are ready to post immediately.',
  },
  {
    question: 'Can I create multiple brand profiles?',
    answer:
      'Yes! The number of brand profiles depends on your plan. Free plan includes 1 profile, Pro includes 5 profiles, and Max includes 20 profiles. This is perfect for agencies or businesses managing multiple brands.',
  },
  {
    question: 'Is there a free trial?',
    answer:
      'Yes! Our Free plan gives you 3 credits per month to try JOMO with no credit card required. You can create your brand profile and generate posters to see if JOMO is right for you before upgrading.',
  },
];

export const FAQ_SECTION_HEADING = 'Frequently Asked Questions';

// ============================================================================
// Final CTA Section Content
// ============================================================================

export const FINAL_CTA_CONTENT = {
  headline: 'Ready to Transform Your Social Media Presence?',
  subheadline:
    'Join hundreds of businesses creating professional festival posters in seconds',
  primaryCTA: 'Start Creating Free',
  secondaryCTA: 'View Pricing',
};

// ============================================================================
// Footer Content
// ============================================================================

export const FOOTER_SECTIONS: FooterSection[] = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Templates', href: '/templates' },
      { label: 'Gallery', href: '/gallery' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help Center', href: '/help' },
      { label: 'FAQ', href: '#faq' },
      { label: 'Contact Support', href: '/support' },
    ],
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    platform: 'Twitter',
    url: 'https://twitter.com/jomobit',
    icon: Twitter,
  },
  {
    platform: 'Facebook',
    url: 'https://facebook.com/jomobit',
    icon: Facebook,
  },
  {
    platform: 'Instagram',
    url: 'https://instagram.com/jomobit',
    icon: Instagram,
  },
];

// ============================================================================
// Template Gallery Section Content
// ============================================================================

export const TEMPLATE_GALLERY_HEADING = 'Explore Our Template Collection';

export const TEMPLATE_PREVIEWS = [
  {
    id: 'christmas-1',
    name: 'Christmas Celebration',
    category: 'Christmas',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
  },
  {
    id: 'newyear-1',
    name: 'New Year Sparkle',
    category: 'New Year',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
  },
  {
    id: 'holi-1',
    name: 'Holi Colors',
    category: 'Holi',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
  },
  {
    id: 'eid-1',
    name: 'Eid Mubarak',
    category: 'Eid',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
  },
  {
    id: 'independence-1',
    name: 'Independence Day',
    category: 'Independence Day',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
  },
  {
    id: 'rakhi-1',
    name: 'Raksha Bandhan',
    category: 'Raksha Bandhan',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
  },
  {
    id: 'dussehra-1',
    name: 'Dussehra Victory',
    category: 'Dussehra',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
  },
  {
    id: 'diwali-1',
    name: 'Diwali Festival of Lights',
    category: 'Diwali',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
  },
  {
    id: 'womens-day-1',
    name: "Women's Day Celebration",
    category: "Women's Day",
    thumbnail:
      'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
  },
  {
    id: 'chhath-1',
    name: 'Chhath Puja',
    category: 'Chhath Puja',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
  },
  {
    id: 'janmashtami-1',
    name: 'Janmashtami',
    category: 'Janmashtami',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
  },
  {
    id: 'christmas-2',
    name: 'Christmas Joy',
    category: 'Christmas',
    thumbnail:
      'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
  },
];

export const FOOTER_COPYRIGHT = `© ${new Date().getFullYear()} JOMO. All rights reserved.`;
export const FOOTER_TAGLINE = 'Create festival posters in seconds with AI';
