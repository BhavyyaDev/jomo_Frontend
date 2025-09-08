import { useAuth0 } from '@auth0/auth0-react';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cacheToken, getCachedToken } from '../services/tokenService';
import { PageLoader } from '../components/PageLoader';
import { ThemeToggle } from '../components/ThemeToggle';

export const CallbackPage: React.FC = () => {
  const { isAuthenticated, getAccessTokenSilently, error, user } = useAuth0();

  const navigate = useNavigate();

  useEffect(() => {
    const handleToken = async () => {
      if (isAuthenticated) {
        // Try cache first
        let token = getCachedToken();
        if (!token) {
          // Only if not cached, call Auth0 and cache it
          const t = await getAccessTokenSilently({ detailedResponse: true }); 
          // Most Auth0 SDKs: { access_token, expires_in, ... }
          console.log("T: ", t);
          token = t.access_token;
          cacheToken(token, t.expires_in); // expires_in is typically seconds
          // Optional: log for debug
          console.log('Cached new token:', token);
        } else {
          // Optional: log that cache hit
          console.log('Using cached token:', token);
        }
        // Redirect after caching
        navigate('/dashboard', { replace: true });
      }
    };
    handleToken();
  }, [isAuthenticated, getAccessTokenSilently, navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-theme flex items-center justify-center p-4 relative overflow-hidden">
        {/* Enhanced gradient decorative elements for error state */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-bl from-red-200/20 to-red-300/10 dark:from-red-800/15 dark:to-red-900/8 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-white/30 to-red-100/15 dark:from-gray-800/30 dark:to-red-900/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/4 left-1/3 w-48 h-48 bg-gradient-to-br from-red-50/25 to-white/15 dark:from-red-900/8 dark:to-gray-800/15 rounded-full blur-2xl animate-pulse" style={{ animationDuration: '3s' }}></div>
        </div>

        {/* Theme toggle */}
        <div className="absolute top-6 right-6 z-10">
          <ThemeToggle />
        </div>

        {/* Error content */}
        <div className="relative z-10 w-full max-w-md">
          <div className="text-center mb-8 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-destructive rounded-2xl shadow-lg mb-6">
              <svg className="w-8 h-8 text-destructive-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-4xl font-heading font-bold text-foreground mb-2">
              Authentication Error
            </h1>
            <p className="text-lg text-muted-foreground">
              Something went wrong during sign in
            </p>
          </div>

          <div className="bg-card backdrop-blur-xl rounded-3xl shadow-2xl border border-border p-8 animate-slide-up">
            <div className="text-center space-y-6">
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <h2 className="text-lg font-semibold text-destructive mb-2">
                  Error Details
                </h2>
                <p className="text-sm text-destructive/80 bg-destructive/5 p-3 rounded-lg font-mono">
                  {error.message}
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => window.location.href = '/login'}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-3 group"
                >
                  <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                  <span>Try Again</span>
                </button>

                <button
                  onClick={() => window.location.href = '/'}
                  className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground font-medium py-3 px-6 rounded-lg border border-border hover:border-border/80 transition-all duration-200"
                >
                  Return to Home
                </button>
              </div>

              <div className="text-sm text-muted-foreground">
                <p>If this problem persists, please contact support.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-theme flex items-center justify-center p-4 relative overflow-hidden">
      {/* Enhanced gradient decorative elements for loading state */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-bl from-teal-200/25 to-teal-300/15 dark:from-teal-800/15 dark:to-teal-900/8 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-white/30 to-teal-100/20 dark:from-gray-800/30 dark:to-teal-900/15 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-teal-50/25 to-white/15 dark:from-teal-900/8 dark:to-gray-800/15 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }}></div>
        <div className="absolute top-1/4 right-1/4 w-32 h-32 bg-gradient-to-br from-teal-100/20 to-white/10 dark:from-teal-800/10 dark:to-gray-700/15 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s', animationDuration: '3s' }}></div>
      </div>

      {/* Theme toggle */}
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle />
      </div>

      {/* Loading content */}
      <div className="relative z-10 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl shadow-lg mb-6 animate-pulse">
          <svg className="w-8 h-8 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        
        <div className="bg-card backdrop-blur-xl rounded-3xl shadow-2xl border border-border p-8 animate-fade-in">
          <PageLoader />
          <div className="mt-6">
            <h2 className="text-xl font-heading font-semibold text-card-foreground mb-2">
              Completing Sign In
            </h2>
            <p className="text-muted-foreground">
              Please wait while we securely authenticate you...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};