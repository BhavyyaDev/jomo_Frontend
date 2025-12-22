// import {
//   PosterType,
//   AspectRatio,
//   QualityOption,
//   Template,
// } from '../types/modal';

import type {
  PosterType,
  AspectRatio,
  QualityOption,
  Template,
} from '../types/modal';

export const POSTER_TYPE_INFO: Record<PosterType, string> = {
  Wishing:
    'Spread joy! Perfect for festivals, birthdays, and celebrations that connect your brand with heart.',
  Awareness:
    'Educate & Inform. Ideal for sharing brand values, news, or helpful tips with your audience.',
  CTA: 'Drive Action. High-impact designs crafted to convert viewers into customers with clear calls-to-action.',
};

export const ASPECT_RATIOS: AspectRatio[] = [
  { label: '1:1 Square', value: '1:1' },
  { label: '9:16 Portrait', value: '9:16' },
  { label: '16:9 Landscape', value: '16:9' },
  { label: '4:3 Classic', value: '4:3' },
];

export const QUALITY_OPTIONS: QualityOption[] = [
  {
    label: '0.5x Low',
    value: 0.5,
    description: 'Draft mode. Rapid results for quick conceptualizing.',
  },
  {
    label: '1.0x Standard',
    value: 1,
    description:
      'The sweet spot. Balanced speed and detail for most social posts.',
  },
  {
    label: '2.0x High',
    value: 2,
    description:
      'Masterpiece quality. High-definition rendering for professional printing.',
  },
];

export const SAMPLE_TEMPLATES: Template[] = [
  {
    id: '1',
    name: 'Stellar Event',
    type: 'Corporate',
    imageUrl: 'https://picsum.photos/seed/1/800/1200',
  },
  {
    id: '2',
    name: 'Neon Nights',
    type: 'Entertainment',
    imageUrl: 'https://picsum.photos/seed/2/800/800',
  },
  {
    id: '3',
    name: 'Floral Greetings',
    type: 'Social',
    imageUrl: 'https://picsum.photos/seed/3/1200/800',
  },
  {
    id: '4',
    name: 'Modern Minimal',
    type: 'Design',
    imageUrl: 'https://picsum.photos/seed/4/800/1000',
  },
  {
    id: '5',
    name: 'Bold Sale',
    type: 'Commerce',
    imageUrl: 'https://picsum.photos/seed/5/800/1200',
  },
  {
    id: '6',
    name: 'Winter Wish',
    type: 'Seasonal',
    imageUrl: 'https://picsum.photos/seed/6/1000/1000',
  },
  {
    id: '7',
    name: 'Tech Talk',
    type: 'Education',
    imageUrl: 'https://picsum.photos/seed/7/800/1100',
  },
  {
    id: '8',
    name: 'Gourmet Gala',
    type: 'Food',
    imageUrl: 'https://picsum.photos/seed/8/1200/900',
  },
  {
    id: '9',
    name: 'Travel Dreams',
    type: 'Adventure',
    imageUrl: 'https://picsum.photos/seed/9/800/1200',
  },
  {
    id: '10',
    name: 'Yoga Flow',
    type: 'Wellness',
    imageUrl: 'https://picsum.photos/seed/10/900/1200',
  },
];
