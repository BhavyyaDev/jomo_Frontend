/**
 * LandingFooter - Footer with links and social media
 *
 * Footer with link sections, social media icons, and copyright.
 * Displays a 4-column grid on desktop with logo, link sections, and social media.
 *
 * @component
 * @example
 * ```tsx
 * <LandingFooter
 *   sections={FOOTER_SECTIONS}
 *   socialLinks={SOCIAL_LINKS}
 *   copyright={FOOTER_COPYRIGHT}
 * />
 * ```
 *
 * Dependencies:
 * - lucide-react (icons)
 * - Tailwind CSS (styling)
 * - Logo component
 *
 * Reusability: Can be extracted and used in any React project
 */

import React from 'react';
import { Logo } from '../ui/Logo';
import {
  FOOTER_SECTIONS,
  SOCIAL_LINKS,
  FOOTER_COPYRIGHT,
  FOOTER_TAGLINE,
} from './constants';
import type { LandingFooterProps } from './types';

const LandingFooter: React.FC<LandingFooterProps> = ({
  sections = FOOTER_SECTIONS,
  socialLinks = SOCIAL_LINKS,
  copyright = FOOTER_COPYRIGHT,
}) => {
  return (
    <footer
      className='border-t border-gray-200 bg-gray-50 text-gray-900 dark:border-gray-800 dark:bg-black dark:text-white'
      role='contentinfo'
    >
      {/* Main Footer Content */}
      <div className='container mx-auto px-4 py-12 md:px-6 md:py-16 lg:px-8'>
        <div className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-6 lg:gap-12'>
          {/* Logo and Tagline Section */}
          <div className='lg:col-span-2'>
            <Logo variant='full' className='mb-4 h-14' />
            <p className='max-w-xs text-sm text-gray-600 dark:text-gray-400'>
              {FOOTER_TAGLINE}
            </p>

            {/* Social Media Icons - Desktop */}
            <nav
              className='mt-6 hidden items-center gap-4 md:flex'
              aria-label='Social media links'
            >
              {socialLinks.map(social => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='group flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 transition-colors duration-300 hover:bg-teal-600 dark:bg-gray-800 dark:hover:bg-teal-600'
                    aria-label={`Visit our ${social.platform} page`}
                  >
                    <Icon
                      className='h-5 w-5 text-gray-700 transition-colors group-hover:text-white dark:text-gray-300'
                      aria-hidden='true'
                    />
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Link Sections */}
          {sections.map(section => (
            <nav
              key={section.title}
              className='lg:col-span-1'
              aria-labelledby={`footer-${section.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <h3
                id={`footer-${section.title.toLowerCase().replace(/\s+/g, '-')}`}
                className='mb-4 text-sm font-semibold uppercase tracking-wider text-gray-900 dark:text-white'
              >
                {section.title}
              </h3>
              <ul className='space-y-3'>
                {section.links.map(link => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className='text-sm text-gray-600 transition-colors duration-200 hover:text-teal-600 dark:text-gray-400 dark:hover:text-teal-400'
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Social Media Icons - Mobile */}
        <nav
          className='mt-8 flex items-center gap-4 border-t border-gray-200 pt-8 dark:border-gray-800 md:hidden'
          aria-label='Social media links'
        >
          {socialLinks.map(social => {
            const Icon = social.icon;
            return (
              <a
                key={social.platform}
                href={social.url}
                target='_blank'
                rel='noopener noreferrer'
                className='group flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 transition-colors duration-300 hover:bg-teal-600 dark:bg-gray-800 dark:hover:bg-teal-600'
                aria-label={`Visit our ${social.platform} page`}
              >
                <Icon
                  className='h-5 w-5 text-gray-700 transition-colors group-hover:text-white dark:text-gray-300'
                  aria-hidden='true'
                />
              </a>
            );
          })}
        </nav>
      </div>

      {/* Copyright Bar */}
      <div className='border-t border-gray-200 dark:border-gray-800'>
        <div className='container mx-auto px-4 py-6 md:px-6 lg:px-8'>
          <p className='text-center text-sm text-gray-500 dark:text-gray-500'>
            {copyright}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
