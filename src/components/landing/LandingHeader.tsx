/**
 * LandingHeader - Navigation header component
 *
 * Sticky header with logo, theme toggle, and CTA buttons.
 * Includes mobile hamburger menu with slide-out drawer.
 *
 * @component
 * @example
 * ```tsx
 * <LandingHeader
 *   onSignupClick={() => navigate('/signup')}
 *   onLoginClick={() => navigate('/login')}
 * />
 * ```
 *
 * Dependencies:
 * - lucide-react (icons)
 * - Tailwind CSS (styling)
 * - Logo component from @/components/ui/Logo
 * - ThemeToggle component from @/components/ThemeToggle
 *
 * Reusability: Can be extracted and used in any React project
 */

import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ThemeToggle';
import type { LandingHeaderProps } from './types';

const LandingHeader: React.FC<LandingHeaderProps> = ({
  onSignupClick,
  onLoginClick,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Handle scroll effect for header blur
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavClick = (href: string) => {
    setIsMobileMenuOpen(false);

    // Smooth scroll to section
    if (href.startsWith('#')) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleSignupClick = () => {
    setIsMobileMenuOpen(false);
    onSignupClick?.();
  };

  const handleLoginClick = () => {
    setIsMobileMenuOpen(false);
    onLoginClick?.();
  };

  const navigationLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Templates', href: '#templates' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/90 shadow-md backdrop-blur-lg dark:bg-black/90'
            : 'bg-white/80 backdrop-blur-md dark:bg-black/80'
        } border-b border-gray-200 dark:border-gray-800`}
      >
        <nav
          className='container mx-auto px-4 lg:px-6'
          role='navigation'
          aria-label='Main navigation'
        >
          <div className='flex h-16 items-center justify-between lg:h-20'>
            {/* Logo */}
            <div className='flex-shrink-0'>
              <Logo
                variant='full'
                className='h-14 w-auto cursor-pointer lg:h-16'
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              />
            </div>

            {/* Desktop Navigation */}
            <div className='hidden items-center space-x-8 md:flex'>
              {navigationLinks.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={e => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className='rounded-sm px-1 py-1 text-sm font-medium text-gray-700 transition-colors duration-200 hover:text-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:text-gray-300 dark:hover:text-teal-400 dark:focus:ring-offset-black'
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Desktop CTA Buttons & Theme Toggle */}
            <div className='hidden items-center space-x-4 md:flex'>
              <ThemeToggle />

              {onLoginClick && (
                <button
                  onClick={handleLoginClick}
                  className='rounded-lg px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:text-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:text-gray-300 dark:hover:text-teal-400 dark:focus:ring-offset-black'
                  aria-label='Log in to your account'
                >
                  Login
                </button>
              )}

              {onSignupClick && (
                <button
                  onClick={handleSignupClick}
                  className='min-w-[120px] rounded-lg bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-teal-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 active:bg-teal-800 dark:focus:ring-offset-black'
                  aria-label='Sign up for free'
                >
                  Sign Up Free
                </button>
              )}
            </div>

            {/* Mobile Menu Button & Theme Toggle */}
            <div className='flex items-center space-x-3 md:hidden'>
              <ThemeToggle />

              <button
                onClick={toggleMobileMenu}
                className='inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-gray-700 transition-colors duration-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:text-gray-300 dark:hover:bg-gray-800 dark:focus:ring-offset-black'
                aria-expanded={isMobileMenuOpen}
                aria-label='Toggle mobile menu'
              >
                {isMobileMenuOpen ? (
                  <X className='h-6 w-6' aria-hidden='true' />
                ) : (
                  <Menu className='h-6 w-6' aria-hidden='true' />
                )}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Drawer */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 md:hidden ${isMobileMenuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'} `}
      >
        {/* Backdrop */}
        <div
          className='absolute inset-0 bg-black/50 backdrop-blur-sm'
          onClick={toggleMobileMenu}
          aria-hidden='true'
        />

        {/* Drawer */}
        <div
          className={`absolute right-0 top-0 h-full w-full max-w-sm transform bg-white shadow-2xl transition-transform duration-300 ease-in-out dark:bg-black ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'} `}
          role='dialog'
          aria-modal='true'
          aria-label='Mobile navigation menu'
        >
          {/* Drawer Header */}
          <div className='flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800'>
            <Logo variant='full' className='h-14 w-auto' />
            <button
              onClick={toggleMobileMenu}
              className='min-h-[44px] min-w-[44px] rounded-lg p-2 text-gray-700 transition-colors duration-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:text-gray-300 dark:hover:bg-gray-800'
              aria-label='Close mobile menu'
            >
              <X className='h-6 w-6' />
            </button>
          </div>

          {/* Drawer Content */}
          <div className='flex h-[calc(100%-73px)] flex-col'>
            {/* Navigation Links */}
            <nav className='flex-1 space-y-1 overflow-y-auto px-4 py-6'>
              {navigationLinks.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={e => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className='block min-h-[44px] rounded-lg px-4 py-3 text-base font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-100 hover:text-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-teal-400'
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* CTA Buttons */}
            <div className='space-y-3 border-t border-gray-200 p-4 dark:border-gray-800'>
              {onLoginClick && (
                <button
                  onClick={handleLoginClick}
                  className='min-h-[44px] w-full rounded-lg bg-gray-100 px-6 py-3 text-base font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                  aria-label='Log in to your account'
                >
                  Login
                </button>
              )}

              {onSignupClick && (
                <button
                  onClick={handleSignupClick}
                  className='min-h-[44px] w-full rounded-lg bg-teal-600 px-6 py-3 text-base font-semibold text-white shadow-md transition-all duration-200 hover:bg-teal-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-600 active:bg-teal-800'
                  aria-label='Sign up for free'
                >
                  Sign Up Free
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LandingHeader;
