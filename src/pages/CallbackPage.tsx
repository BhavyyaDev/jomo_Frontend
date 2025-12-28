import { useAuth0 } from '@auth0/auth0-react';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cacheToken, getCachedToken } from '../services/tokenService';
import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/ui/Logo';

export const CallbackPage: React.FC = () => {
  const { isAuthenticated, getAccessTokenSilently, error } = useAuth0();
  const navigate = useNavigate();

  useEffect(() => {
    const handleToken = async () => {
      if (isAuthenticated) {
        try {
          // Try cache first
          let token = getCachedToken();
          if (!token) {
            // Only if not cached, call Auth0 and cache it
            const t = await getAccessTokenSilently({ detailedResponse: true });
            console.log('T: ', t);
            token = t.access_token;
            cacheToken(token, t.expires_in);
            console.log('Cached new token:', token);
          } else {
            console.log('Using cached token:', token);
          }

          // Redirect to auth-redirect page which handles profile fetch and routing
          navigate('/auth-redirect', { replace: true });
        } catch (error) {
          console.error('Error in callback flow:', error);
          // Fallback to auth-redirect on error
          navigate('/auth-redirect', { replace: true });
        }
      }
    };
    handleToken();
  }, [isAuthenticated, getAccessTokenSilently, navigate]);

  if (error) {
    return (
      <div className='bg-gradient-theme relative flex min-h-screen items-center justify-center overflow-hidden p-4'>
        {/* Enhanced gradient decorative elements for error state */}
        <div className='absolute inset-0 overflow-hidden'>
          <div className='dark:to-red-900/8 absolute -right-40 -top-40 h-80 w-80 rounded-full bg-gradient-to-bl from-red-200/20 to-red-300/10 blur-3xl dark:from-red-800/15'></div>
          <div className='absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-tr from-white/30 to-red-100/15 blur-3xl dark:from-gray-800/30 dark:to-red-900/10'></div>
          <div
            className='dark:from-red-900/8 absolute left-1/3 top-1/4 h-48 w-48 animate-pulse rounded-full bg-gradient-to-br from-red-50/25 to-white/15 blur-2xl dark:to-gray-800/15'
            style={{ animationDuration: '3s' }}
          ></div>
        </div>

        {/* Theme toggle */}
        <div className='absolute right-6 top-6 z-10'>
          <ThemeToggle />
        </div>

        {/* Error content */}
        <div className='relative z-10 w-full max-w-md'>
          <div className='mb-8 animate-fade-in text-center'>
            <div className='mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive shadow-lg'>
              <svg
                className='h-8 w-8 text-destructive-foreground'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z'
                />
              </svg>
            </div>
            <h1 className='mb-2 font-heading text-4xl font-bold text-foreground'>
              Authentication Error
            </h1>
            <p className='text-lg text-muted-foreground'>
              Something went wrong during sign in
            </p>
          </div>

          <div className='animate-slide-up rounded-3xl border border-border bg-card p-8 shadow-2xl backdrop-blur-xl'>
            <div className='space-y-6 text-center'>
              <div className='rounded-lg border border-destructive/20 bg-destructive/10 p-4'>
                <h2 className='mb-2 text-lg font-semibold text-destructive'>
                  Error Details
                </h2>
                <p className='rounded-lg bg-destructive/5 p-3 font-mono text-sm text-destructive/80'>
                  {error.message}
                </p>
              </div>

              <div className='space-y-3'>
                <button
                  onClick={() => (window.location.href = '/login')}
                  className='group flex w-full transform items-center justify-center space-x-3 rounded-lg bg-primary px-6 py-4 font-semibold text-primary-foreground shadow-lg transition-all duration-200 hover:scale-[1.02] hover:bg-primary/90 hover:shadow-xl'
                >
                  <svg
                    className='h-5 w-5 transition-transform group-hover:scale-110'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6'
                    />
                  </svg>
                  <span>Try Again</span>
                </button>

                <button
                  onClick={() => (window.location.href = '/')}
                  className='w-full rounded-lg border border-border bg-secondary px-6 py-3 font-medium text-secondary-foreground transition-all duration-200 hover:border-border/80 hover:bg-secondary/80'
                >
                  Return to Home
                </button>
              </div>

              <div className='text-sm text-muted-foreground'>
                <p>If this problem persists, please contact support.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='bg-gradient-theme relative flex min-h-screen items-center justify-center overflow-hidden p-4'>
      {/* Gradient decorative elements */}
      <div className='absolute inset-0 overflow-hidden'>
        <div className='dark:to-teal-900/8 absolute -right-40 -top-40 h-80 w-80 rounded-full bg-gradient-to-bl from-teal-200/25 to-teal-300/15 blur-3xl dark:from-teal-800/15'></div>
        <div className='absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-tr from-white/30 to-teal-100/20 blur-3xl dark:from-gray-800/30 dark:to-teal-900/15'></div>
        <div
          className='dark:from-teal-900/8 absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 transform animate-pulse rounded-full bg-gradient-to-r from-teal-50/25 to-white/15 blur-3xl dark:to-gray-800/15'
          style={{ animationDuration: '4s' }}
        ></div>
        <div
          className='absolute right-1/4 top-1/4 h-32 w-32 animate-pulse rounded-full bg-gradient-to-br from-teal-100/20 to-white/10 blur-2xl dark:from-teal-800/10 dark:to-gray-700/15'
          style={{ animationDelay: '1s', animationDuration: '3s' }}
        ></div>
      </div>

      {/* Theme toggle */}
      <div className='absolute right-6 top-6 z-10'>
        <ThemeToggle />
      </div>

      {/* Loading content */}
      <div className='relative z-10 text-center'>
        <div className='mb-6 inline-flex items-center justify-center'>
          <Logo variant='icon' className='h-24 w-24 animate-pulse md:h-32 md:w-32' />
        </div>

        <div className='animate-fade-in rounded-3xl border border-border bg-card/80 p-8 shadow-2xl backdrop-blur-xl'>
          {/* Spinner */}
          <div className='mb-6 flex justify-center'>
            <div className='h-12 w-12 animate-spin rounded-full border-4 border-primary/30 border-t-primary'></div>
          </div>
          
          <div>
            <h2 className='mb-2 font-heading text-xl font-semibold text-card-foreground'>
              Completing Sign In
            </h2>
            <p className='text-muted-foreground'>
              Please wait while we securely authenticate you...
            </p>
          </div>

          {/* Progress dots */}
          <div className='mt-6 flex justify-center gap-2'>
            <div className='h-2 w-2 animate-bounce rounded-full bg-primary' style={{ animationDelay: '0ms' }}></div>
            <div className='h-2 w-2 animate-bounce rounded-full bg-primary' style={{ animationDelay: '150ms' }}></div>
            <div className='h-2 w-2 animate-bounce rounded-full bg-primary' style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};
