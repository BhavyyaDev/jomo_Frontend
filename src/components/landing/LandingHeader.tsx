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
        className={`
          sticky top-0 z-50 transition-all duration-300
          ${
            isScrolled
              ? 'bg-white/90 dark:bg-black/90 backdrop-blur-lg shadow-md'
              : 'bg-white/80 dark:bg-black/80 backdrop-blur-md'
          }
          border-b border-gray-200 dark:border-gray-800
        `}
      >
        <nav
          className="container mx-auto px-4 lg:px-6"
          role="navigation"
          aria-label="Main navigation"
        >
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Logo
                variant="full"
                className="h-14 lg:h-16 w-auto cursor-pointer"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              />
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navigationLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className="
                    text-sm font-medium text-gray-700 dark:text-gray-300
                    hover:text-teal-600 dark:hover:text-teal-400
                    transition-colors duration-200
                    focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2
                    dark:focus:ring-offset-black rounded-sm px-1 py-1
                  "
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Desktop CTA Buttons & Theme Toggle */}
            <div className="hidden md:flex items-center space-x-4">
              <ThemeToggle />
              
              {onLoginClick && (
                <button
                  onClick={handleLoginClick}
                  className="
                    px-4 py-2 text-sm font-medium
                    text-gray-700 dark:text-gray-300
                    hover:text-teal-600 dark:hover:text-teal-400
                    transition-colors duration-200
                    focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2
                    dark:focus:ring-offset-black rounded-lg
                  "
                  aria-label="Log in to your account"
                >
                  Login
                </button>
              )}
              
              {onSignupClick && (
                <button
                  onClick={handleSignupClick}
                  className="
                    px-6 py-2.5 text-sm font-semibold
                    bg-teal-600 text-white rounded-lg
                    hover:bg-teal-700 active:bg-teal-800
                    focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2
                    dark:focus:ring-offset-black
                    transition-all duration-200
                    shadow-md hover:shadow-lg
                    min-w-[120px]
                  "
                  aria-label="Sign up for free"
                >
                  Sign Up Free
                </button>
              )}
            </div>

            {/* Mobile Menu Button & Theme Toggle */}
            <div className="flex md:hidden items-center space-x-3">
              <ThemeToggle />
              
              <button
                onClick={toggleMobileMenu}
                className="
                  inline-flex items-center justify-center
                  p-2 rounded-lg
                  text-gray-700 dark:text-gray-300
                  hover:bg-gray-100 dark:hover:bg-gray-800
                  focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2
                  dark:focus:ring-offset-black
                  transition-colors duration-200
                  min-w-[44px] min-h-[44px]
                "
                aria-expanded={isMobileMenuOpen}
                aria-label="Toggle mobile menu"
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <Menu className="h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Drawer */}
      <div
        className={`
          fixed inset-0 z-40 md:hidden
          transition-opacity duration-300
          ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
        `}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={toggleMobileMenu}
          aria-hidden="true"
        />

        {/* Drawer */}
        <div
          className={`
            absolute top-0 right-0 h-full w-full max-w-sm
            bg-white dark:bg-black
            shadow-2xl
            transform transition-transform duration-300 ease-in-out
            ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}
          `}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
            <Logo variant="full" className="h-14 w-auto" />
            <button
              onClick={toggleMobileMenu}
              className="
                p-2 rounded-lg
                text-gray-700 dark:text-gray-300
                hover:bg-gray-100 dark:hover:bg-gray-800
                focus:outline-none focus:ring-2 focus:ring-teal-600
                transition-colors duration-200
                min-w-[44px] min-h-[44px]
              "
              aria-label="Close mobile menu"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex flex-col h-[calc(100%-73px)]">
            {/* Navigation Links */}
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
              {navigationLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className="
                    block px-4 py-3 text-base font-medium
                    text-gray-700 dark:text-gray-300
                    hover:bg-gray-100 dark:hover:bg-gray-800
                    hover:text-teal-600 dark:hover:text-teal-400
                    rounded-lg transition-colors duration-200
                    focus:outline-none focus:ring-2 focus:ring-teal-600
                    min-h-[44px]
                  "
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* CTA Buttons */}
            <div className="p-4 space-y-3 border-t border-gray-200 dark:border-gray-800">
              {onLoginClick && (
                <button
                  onClick={handleLoginClick}
                  className="
                    w-full px-6 py-3 text-base font-medium
                    text-gray-700 dark:text-gray-300
                    bg-gray-100 dark:bg-gray-800
                    hover:bg-gray-200 dark:hover:bg-gray-700
                    rounded-lg transition-colors duration-200
                    focus:outline-none focus:ring-2 focus:ring-teal-600
                    min-h-[44px]
                  "
                  aria-label="Log in to your account"
                >
                  Login
                </button>
              )}
              
              {onSignupClick && (
                <button
                  onClick={handleSignupClick}
                  className="
                    w-full px-6 py-3 text-base font-semibold
                    bg-teal-600 text-white rounded-lg
                    hover:bg-teal-700 active:bg-teal-800
                    focus:outline-none focus:ring-2 focus:ring-teal-600
                    transition-all duration-200
                    shadow-md hover:shadow-lg
                    min-h-[44px]
                  "
                  aria-label="Sign up for free"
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
