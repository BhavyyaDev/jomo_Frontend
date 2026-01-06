import { LoginButton } from '../../LoginButton';
import React from 'react';
import { useLocation } from 'react-router-dom';
import favicon from '../../../assets/fevicon.png';

interface SignUpPromptModalProps {
  onClose: () => void;
  onSignup: () => void;
}

/**
 * Signup Prompt Modal
 *
 * Intermediate modal shown when guest user clicks "Upload Your Logo" button
 * in pending state. Displays catchy conversion text and benefits before
 * triggering Auth0 signup flow.
 *
 * Features:
 * - Catchy headline to grab attention
 * - List of benefits (add logo, customize, download, unlimited)
 * - Primary CTA: "Sign Up & Continue" (triggers Auth0)
 * - Secondary action: "Maybe Later" (closes modal)
 * - Overlay backdrop with blur
 * - Centered modal design
 * - Responsive (desktop & mobile)
 */
export const SignUpPromptModal: React.FC<SignUpPromptModalProps> = ({
  onClose,
  // onSignup, // Not used - signup happens via Auth0 redirect
}) => {
  const location = useLocation();

  // Get the intended destination from location state
  const from = (location.state as any)?.from?.pathname || '/home';

  return (
    <div className='fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md duration-300 animate-in fade-in'>
      <div
        className='relative mx-4 max-w-md overflow-hidden rounded-2xl border border-white/10 bg-card shadow-2xl duration-300 animate-in zoom-in-95 slide-in-from-bottom-4'
        role='dialog'
        aria-labelledby='signup-modal-title'
        aria-describedby='signup-modal-description'
      >
        {/* Decorative gradient background */}
        <div className='absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-transparent' />

        {/* Content */}
        <div className='relative z-10 p-8'>
          {/* Favicon Icon */}
          <div className='mb-6 flex justify-center'>
            <div className='flex h-20 w-20 items-center justify-center rounded-full'>
              <img
                src={favicon}
                alt='App Icon'
                className='h-14 w-14 object-contain'
              />
            </div>
          </div>

          {/* Headline */}
          <h2
            id='signup-modal-title'
            className='mb-4 text-center text-3xl font-black uppercase tracking-tight text-white'
          >
            Almost There!
          </h2>

          {/* Subheadline */}
          <p
            id='signup-modal-description'
            className='mb-8 text-center text-base text-white/80'
          >
            Sign up now to add your logo, customize your poster, and unlock
            unlimited creativity!
          </p>

          {/* Benefits List */}
          <ul className='mb-8 space-y-3'>
            <li className='flex items-start gap-3'>
              <div className='mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent'>
                <svg
                  className='h-4 w-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='2'
                    d='M5 13l4 4L19 7'
                  />
                </svg>
              </div>
              <div>
                <span className='font-bold text-white'>
                  Add Your Brand Logo
                </span>
                <p className='text-sm text-white/60'>
                  Upload and position your logo perfectly
                </p>
              </div>
            </li>

            <li className='flex items-start gap-3'>
              <div className='mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent'>
                <svg
                  className='h-4 w-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='2'
                    d='M5 13l4 4L19 7'
                  />
                </svg>
              </div>
              <div>
                <span className='font-bold text-white'>
                  Customize Text & Colors
                </span>
                <p className='text-sm text-white/60'>
                  Make it uniquely yours with full control
                </p>
              </div>
            </li>

            <li className='flex items-start gap-3'>
              <div className='mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent'>
                <svg
                  className='h-4 w-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='2'
                    d='M5 13l4 4L19 7'
                  />
                </svg>
              </div>
              <div>
                <span className='font-bold text-white'>
                  Download in High Quality
                </span>
                <p className='text-sm text-white/60'>
                  Get print-ready files instantly
                </p>
              </div>
            </li>

            <li className='flex items-start gap-3'>
              <div className='mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent'>
                <svg
                  className='h-4 w-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='2'
                    d='M5 13l4 4L19 7'
                  />
                </svg>
              </div>
              <div>
                <span className='font-bold text-white'>
                  Create Unlimited Posters
                </span>
                <p className='text-sm text-white/60'>
                  No limits on your creativity
                </p>
              </div>
            </li>
          </ul>

          {/* Primary CTA Button */}
          {/* <button
            onClick={onSignup}
            className='mb-3 w-full rounded-lg bg-accent py-4 text-sm font-black uppercase tracking-[0.2em] text-primaryDark shadow-[0_0_20px_rgba(0,223,216,0.3)] transition-all duration-200 hover:scale-[1.02] hover:bg-accentHover hover:shadow-[0_0_30px_rgba(0,223,216,0.5)] active:scale-[0.98]'
          >
            Sign Up & Continue
          </button> */}

          {/* Sign In Button - Auth0 Only */}
          <LoginButton
            returnTo={from}
            className='flex w-full transform items-center justify-center space-x-2 rounded-lg bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-md transition-all duration-200 hover:scale-[1.01] hover:bg-primary/90 hover:shadow-lg'
          >
            <svg className='h-5 w-5' viewBox='0 0 24 24' fill='currentColor'>
              <path d='M21.98 7.448L19.62 0H4.347L2.02 7.448c-1.352 4.312.03 9.206 3.815 12.015L12.007 24l6.157-4.537c3.785-2.809 5.167-7.703 3.815-12.015zm-6.828 11.366l-3.152 2.32-3.152-2.32c-2.798-2.06-3.952-5.799-2.84-9.041l1.032-3.018h9.92l1.032 3.018c1.112 3.242-.042 6.981-2.84 9.041z' />
            </svg>
            <span>Sign Up & Continue</span>
          </LoginButton>

          {/* Secondary Action */}
          {/* <button
            onClick={onClose}
            className='w-full py-2 text-sm text-white/60 transition-colors hover:text-white'
          >
            Maybe Later
          </button> */}
        </div>

        {/* Close button (top right) */}
        <button
          onClick={onClose}
          className='absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/60 transition-all hover:bg-white/10 hover:text-white'
          aria-label='Close modal'
        >
          <svg
            className='h-5 w-5'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth='2'
              d='M6 18L18 6M6 6l12 12'
            />
          </svg>
        </button>
      </div>
    </div>
  );
};
