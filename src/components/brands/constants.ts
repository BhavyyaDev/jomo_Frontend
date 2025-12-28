/**
 * Brand Creation Constants
 * Shared constants for the brand creation flow
 */

/**
 * Predefined niche options for brand creation
 */
export const NICHES: string[] = [
  'Fashion & Accessories',
  'Beauty',
  'Electronics',
  'Food & Gourmet',
  'Sports',
  'Jewelry',
  'Cafe & Restaurants',
  'Health & Wellness',
  'Home & Kitchen',
  'Fitness Equipment',
  'Automotive Accessories',
  'Gaming',
  'Pet Supplies',
  'Travel Services',
  'Education Tools',
  'Real Estates',
  'Other',
];

/**
 * Brand description writing guidelines
 * Provides structured guidance for users writing brand descriptions
 */
export const DESCRIPTION_GUIDELINES = [
  {
    title: '1. Brand Basics',
    points: [
      'Brand name and current tagline',
      'What you do and why you exist',
      'Your mission in one sentence',
    ],
  },
  {
    title: '2. Your Audience',
    points: [
      'Who are your customers? (demographics + values)',
      'What problems do you solve for them?',
    ],
  },
  {
    title: '3. What Makes You Different',
    points: [
      'Your unique advantage over competitors',
      'Key benefits customers get from you',
      'Your brand promise',
    ],
  },
  {
    title: '4. Brand Personality',
    points: [
      '3-5 words that describe your brand character',
      'Your communication tone (professional, playful, bold, etc.)',
    ],
  },
  {
    title: '5. Your Story',
    points: [
      'Brief origin: why you started',
      'Where you are now',
      "Why you're rebranding (critical!)",
    ],
  },
  {
    title: '6. Core Values',
    points: [
      '3-5 fundamental beliefs that guide you',
      "What you'll never compromise on",
    ],
  },
  {
    title: '7. Current vs. Desired State',
    points: [
      "What's working in your current brand?",
      'What needs to change?',
      'How do you want to be perceived after the rebrand?',
    ],
  },
  {
    title: '8. Practical Details',
    points: [
      'Budget range',
      'Timeline',
      'Key touchpoints (website, packaging, retail, etc.)',
    ],
  },
];

/**
 * Get guideline titles for textarea placeholder
 */
export function getGuidelineTitles(): string {
  return DESCRIPTION_GUIDELINES.map(g => `• ${g.title}`).join('\n');
}
