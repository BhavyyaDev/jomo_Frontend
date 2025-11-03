import { useAuth0 } from '@auth0/auth0-react';
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { LoginButton } from '../components/LoginButton';
import { PageLoader } from '../components/PageLoader';
import { ThemeToggle } from '../components/ThemeToggle';

export const LoginPage: React.FC = () => {
  const { isAuthenticated, isLoading, error } = useAuth0();
  const location = useLocation();

  // Get the intended destination from location state
  const from = (location.state as any)?.from?.pathname || '/home';

  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center ">
      {/* Theme toggle */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Main Card Container - Full width with no max-width */}
      <div className="w-full bg-card lg:rounded-none rounded-none sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row min-h-screen">

        {/* Desktop Left Side - Festival Poster Showcase */}
        <div className="hidden lg:flex w-1/2 relative overflow-hidden order-1">
          {/* Two-color gradient background - Teal to Black */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-primary/80 to-black"></div>

          {/* Animated Image Rows - 3 rows with alternating scroll directions */}
          <div className="absolute inset-0 overflow-hidden flex flex-col justify-center gap-4 py-8">
            {/* Row 1 - Scroll Left to Right */}
            <div className="flex animate-scroll-right">
              {[...Array(2)].map((_, setIdx) => (
                <div key={setIdx} className="flex gap-4 px-2">
                  {[
                    'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                    'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
                  ].map((img, idx) => (
                    <div
                      key={`${setIdx}-${idx}`}
                      className="relative rounded-xl overflow-hidden shadow-2xl flex-shrink-0"
                      style={{ width: '180px', height: '240px' }}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Row 2 - Scroll Right to Left */}
            <div className="flex animate-scroll-left">
              {[...Array(2)].map((_, setIdx) => (
                <div key={setIdx} className="flex gap-4 px-2">
                  {[
                    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
                    'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
                    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
                  ].map((img, idx) => (
                    <div
                      key={`${setIdx}-${idx}`}
                      className="relative rounded-xl overflow-hidden shadow-2xl flex-shrink-0"
                      style={{ width: '180px', height: '240px' }}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Row 3 - Scroll Left to Right */}
            <div className="flex animate-scroll-right">
              {[...Array(2)].map((_, setIdx) => (
                <div key={setIdx} className="flex gap-4 px-2">
                  {[
                    'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                    'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
                  ].map((img, idx) => (
                    <div
                      key={`${setIdx}-${idx}`}
                      className="relative rounded-xl overflow-hidden shadow-2xl flex-shrink-0"
                      style={{ width: '180px', height: '240px' }}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Content overlay - Much darker for cinematic effect */}
          <div className="relative flex items-center justify-center w-full bg-black/80 border-r border-primary/20">
            <div className="max-w-2xl px-16 text-center">
              {/* Cinematic Heading */}
              <h2 className="text-6xl lg:text-7xl font-bold text-white mb-8 leading-[1.1] tracking-tight">
                Create{' '}
                <span className="italic font-light">Festive</span>
                <br />
                <span className="bg-gradient-to-r from-teal-300 via-cyan-300 to-teal-400 bg-clip-text text-transparent">
                  Posters
                </span>{' '}
                <span className="italic font-light text-white/90">In</span>
                <br />
                <span className="text-5xl lg:text-6xl">3 easy steps</span>
              </h2>

              {/* Elegant Divider */}
              <div className="flex items-center justify-center gap-3 mb-8">
                <div className="w-12 h-px bg-gradient-to-r from-transparent to-teal-400"></div>
                <div className="w-2 h-2 rounded-full bg-teal-400"></div>
                <div className="w-12 h-px bg-gradient-to-l from-transparent to-teal-400"></div>
              </div>

              {/* Cinematic Description */}
              <p className="text-2xl text-white/80 leading-relaxed mb-12 font-light">
                <span className="italic">Transform</span> your festival celebrations with{' '}
                <span className="text-teal-300 font-medium">AI-powered</span> poster generation
              </p>

              {/* Stats - Cinematic Style */}
              <div className="flex items-center justify-center gap-12">
                <div className="text-center">
                  <div className="text-5xl font-bold bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent mb-2">
                    10k
                  </div>
                  <div className="text-sm text-white/60 uppercase tracking-wider font-medium">Templates</div>
                </div>
                <div className="w-px h-16 bg-white/20"></div>
                <div className="text-center">
                  <div className="text-5xl font-bold bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent mb-2">
                    25+
                  </div>
                  <div className="text-sm text-white/60 uppercase tracking-wider font-medium">Festivals</div>
                </div>
                <div className="w-px h-16 bg-white/20"></div>
                <div className="text-center">
                  <div className="text-5xl font-bold bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent mb-2">
                    3
                  </div>
                  <div className="text-sm text-white/60 uppercase tracking-wider font-medium">Easy Steps</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom accent line */}
          {/* <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div> */}

          {/* CSS Animations */}
          <style>{`
            @keyframes scroll-left {
              0% {
                transform: translateX(0);
              }
              100% {
                transform: translateX(-50%);
              }
            }

            @keyframes scroll-right {
              0% {
                transform: translateX(-50%);
              }
              100% {
                transform: translateX(0);
              }
            }

            .animate-scroll-left {
              animation: scroll-left 20s linear infinite;
            }

            .animate-scroll-right {
              animation: scroll-right 20s linear infinite;
            }

            .animate-scroll-left-fast {
              animation: scroll-left 12s linear infinite;
            }

            .animate-scroll-right-fast {
              animation: scroll-right 12s linear infinite;
            }
          `}</style>
        </div>

        {/* Right Side - Sign In Form */}
        <div className="w-full lg:w-1/2 p-6 sm:p-8 lg:p-16 flex flex-col order-2">
          {/* Logo */}
          <div className="mb-8">
            <div className="inline-flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xl font-bold text-foreground">Jomobit</span>
            </div>
          </div>

          {/* Welcome Text */}
          <div className="mb-6 sm:mb-8 flex-grow flex flex-col justify-center">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-2 sm:mb-3">
              Welcome to Jomobit
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8">
              Start your experience with Jomobit by signing in or signing up.
            </p>

            {/* Mobile Banner Card - Shows between welcome and login button */}
            <div className="lg:hidden relative overflow-hidden rounded-2xl mb-6 sm:mb-8 h-80 sm:h-96">
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-black via-primary/80 to-black"></div>

              {/* Animated Images - 2 Rows */}
              <div className="absolute inset-0 overflow-hidden opacity-80 flex flex-col justify-center gap-3 py-4">
                {/* Row 1 - Scroll Right - Faster */}
                <div className="flex animate-scroll-right-fast">
                  {[...Array(3)].map((_, setIdx) => (
                    <div key={setIdx} className="flex gap-2 px-1">
                      {[
                        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
                        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
                      ].map((img, idx) => (
                        <div
                          key={`${setIdx}-${idx}`}
                          className="relative rounded-lg overflow-hidden shadow-xl flex-shrink-0"
                          style={{ width: '100px', height: '140px' }}
                        >
                          <img
                            src={img}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Row 2 - Scroll Left - Faster */}
                <div className="flex animate-scroll-left-fast">
                  {[...Array(3)].map((_, setIdx) => (
                    <div key={setIdx} className="flex gap-2 px-1">
                      {[
                        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
                        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
                        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                      ].map((img, idx) => (
                        <div
                          key={`${setIdx}-${idx}`}
                          className="relative rounded-lg overflow-hidden shadow-xl flex-shrink-0"
                          style={{ width: '100px', height: '140px' }}
                        >
                          <img
                            src={img}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Content overlay with padding */}
              <div className="relative h-full flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/70 to-transparent p-5">
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-2 leading-tight">
                  Create <span className="italic font-light">festival</span>{' '}
                  <span className="bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
                    posters
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-white/80 mb-4">
                  <span className="italic">Transform</span> celebrations with{' '}
                  <span className="text-teal-300 font-medium">AI-powered</span> generation
                </p>
                <div className="flex items-center gap-5 text-center">
                  <div>
                    <div className="text-lg sm:text-xl font-bold text-teal-300">500+</div>
                    <div className="text-[10px] sm:text-xs text-white/60 uppercase tracking-wide">Templates</div>
                  </div>
                  <div className="w-px h-8 bg-white/20"></div>
                  <div>
                    <div className="text-lg sm:text-xl font-bold text-teal-300">15+</div>
                    <div className="text-[10px] sm:text-xs text-white/60 uppercase tracking-wide">Festivals</div>
                  </div>
                  <div className="w-px h-8 bg-white/20"></div>
                  <div>
                    <div className="text-lg sm:text-xl font-bold text-teal-300">3</div>
                    <div className="text-[10px] sm:text-xs text-white/60 uppercase tracking-wide">Steps</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-destructive" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-destructive">
                      Authentication Error
                    </h3>
                    <div className="mt-1 text-sm text-destructive/80">
                      <p>{error.message}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sign In Button - Auth0 Only */}
            <LoginButton
              returnTo={from}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3.5 px-6 rounded-lg shadow-md hover:shadow-lg transform hover:scale-[1.01] transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.98 7.448L19.62 0H4.347L2.02 7.448c-1.352 4.312.03 9.206 3.815 12.015L12.007 24l6.157-4.537c3.785-2.809 5.167-7.703 3.815-12.015zm-6.828 11.366l-3.152 2.32-3.152-2.32c-2.798-2.06-3.952-5.799-2.84-9.041l1.032-3.018h9.92l1.032 3.018c1.112 3.242-.042 6.981-2.84 9.041z" />
              </svg>
              <span>Sign in with Auth0</span>
            </LoginButton>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-xs md:text-sm lg:text-sm">
                <span className="px-3 bg-card text-muted-foreground">
                  Secure authentication powered by Auth0
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 sm:mt-8 text-center text-[10px] sm:text-xs text-muted-foreground">
            <p className="leading-relaxed">
              Copyright · Jomobit. All Rights Reserved{' '}<br></br>
              <a href="#" className="text-primary hover:text-primary/80 transition-colors">
                Terms & Condition
              </a>{' '}
              |{' '}
              <a href="#" className="text-primary hover:text-primary/80 transition-colors">
                Privacy & Policy
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
