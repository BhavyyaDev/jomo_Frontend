import React from 'react';
import mainLogoWhite from '../../assets/main_logo_white.svg';

const Header: React.FC = () => {
  return (
    <header className='relative z-20 mx-auto w-full max-w-7xl flex-shrink-0 px-6 py-4'>
      <div className='flex items-start justify-between gap-4'>
        {/* Left Side: Logo + Headline */}
        <div className='flex flex-col md:flex-row items-center gap-3 text-left -translate-y-4'>
          {/* App Logo */}
          <div className='h-16 -translate-x-12 md:h-20 md:translate-x-0'>
            <img
              src={mainLogoWhite}
              alt='App Logo'
              className='h-full w-full flex-shrink-0'
            />
          </div>

          {/* Headline */}
          <div className='flex flex-col items-start'>
            <h1 className='font-display bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-sm md:text-xl font-bold leading-tight text-transparent'>
              Create Your Festival Poster in 30 Seconds
            </h1>
          </div>
        </div>

        {/* Right Side: Badge */}
        <div className='group relative mt-0.5 flex-shrink-0 cursor-pointer'>
          <div className='absolute inset-0 rounded-full bg-gradient-to-r from-[hsl(var(--accent))] to-purple-100 opacity-40 blur transition-opacity group-hover:opacity-60'></div>
          <div className='relative flex items-center gap-2 rounded-full border border-[hsl(var(--accent))/30] bg-black/40 px-3 py-1.5 backdrop-blur-md transition-transform active:scale-95'>
            <span className='h-1.5 w-1.5 animate-pulse rounded-full bg-[hsl(var(--accent))]'></span>
            <span className='whitespace-nowrap text-[10px] font-bold uppercase tracking-wide text-white'>
              Free Demo <span className='mx-0.5 text-white/40'>|</span> No
              Signup
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
