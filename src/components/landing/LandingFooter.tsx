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
import { FOOTER_SECTIONS, SOCIAL_LINKS, FOOTER_COPYRIGHT, FOOTER_TAGLINE } from './constants';
import type { LandingFooterProps } from './types';

const LandingFooter: React.FC<LandingFooterProps> = ({
  sections = FOOTER_SECTIONS,
  socialLinks = SOCIAL_LINKS,
  copyright = FOOTER_COPYRIGHT,
}) => {
  return (
    <footer className="bg-gray-50 dark:bg-black text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-800" role="contentinfo">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-12">
          {/* Logo and Tagline Section */}
          <div className="lg:col-span-2">
            <Logo variant="full" className="h-14 mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-sm max-w-xs">
              {FOOTER_TAGLINE}
            </p>
            
            {/* Social Media Icons - Desktop */}
            <nav className="hidden md:flex items-center gap-4 mt-6" aria-label="Social media links">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-800 hover:bg-teal-600 dark:hover:bg-teal-600 flex items-center justify-center transition-colors duration-300 group"
                    aria-label={`Visit our ${social.platform} page`}
                  >
                    <Icon className="w-5 h-5 text-gray-700 dark:text-gray-300 group-hover:text-white transition-colors" aria-hidden="true" />
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Link Sections */}
          {sections.map((section) => (
            <nav key={section.title} className="lg:col-span-1" aria-labelledby={`footer-${section.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <h3 id={`footer-${section.title.toLowerCase().replace(/\s+/g, '-')}`} className="font-semibold text-gray-900 dark:text-white mb-4 text-sm uppercase tracking-wider">
                {section.title}
              </h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors duration-200 text-sm"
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
        <nav className="flex md:hidden items-center gap-4 mt-8 pt-8 border-t border-gray-200 dark:border-gray-800" aria-label="Social media links">
          {socialLinks.map((social) => {
            const Icon = social.icon;
            return (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-800 hover:bg-teal-600 dark:hover:bg-teal-600 flex items-center justify-center transition-colors duration-300 group"
                aria-label={`Visit our ${social.platform} page`}
              >
                <Icon className="w-5 h-5 text-gray-700 dark:text-gray-300 group-hover:text-white transition-colors" aria-hidden="true" />
              </a>
            );
          })}
        </nav>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-gray-200 dark:border-gray-800">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6">
          <p className="text-gray-500 dark:text-gray-500 text-sm text-center">
            {copyright}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
