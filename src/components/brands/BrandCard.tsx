import React from 'react';
import { useRecoilValue } from 'recoil';
import { themeState } from '../../state/atoms';
import type { BusinessProfile } from '../../state/atoms';
import { IconEye } from './Icons';

interface BrandCardProps {
  brand: BusinessProfile & { isActive?: boolean };
  onActivate: (id: string) => void;
  onEdit: (id: string) => void;
  onView: (id: string) => void;
}

const BrandCard: React.FC<BrandCardProps> = ({
  brand,
  onActivate,
  onEdit,
  onView,
}) => {
  const theme = useRecoilValue(themeState);

  // Format date for display
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      className={`group relative flex h-full min-h-[380px] flex-col items-center rounded-[24px] border p-5 backdrop-blur-md transition-all duration-300 md:min-h-[420px] md:rounded-[32px] md:p-6 ${
        theme === 'dark'
          ? 'border-white/5 bg-neutral-900/30 hover:border-white/10 hover:bg-neutral-900/50'
          : 'border-gray-200/50 bg-white/30 hover:border-gray-300/50 hover:bg-white/50'
      }`}
    >
      {/* Active Badge - Top Right */}
      {brand.isActive && (
        <div
          className={`absolute right-5 top-5 z-10 flex items-center gap-2 rounded-full border px-3 py-1.5 shadow-lg backdrop-blur-md md:right-6 md:top-6 ${
            theme === 'dark'
              ? 'border-teal-550/20 bg-neutral-950/80'
              : 'border-teal-500/30 bg-white/80'
          }`}
        >
          <span className='relative flex h-2 w-2'>
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                theme === 'dark' ? 'bg-teal-550' : 'bg-teal-500'
              }`}
            ></span>
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                theme === 'dark' ? 'bg-teal-550' : 'bg-teal-500'
              }`}
            ></span>
          </span>
          <span
            className={`text-[10px] font-bold uppercase tracking-widest ${
              theme === 'dark' ? 'text-teal-550' : 'text-teal-600'
            }`}
          >
            Active
          </span>
        </div>
      )}

      {/* 1. Logo - Dynamic Aspect Ratio Container */}
      <div
        className={`relative mb-6 flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border transition-colors md:h-48 ${
          theme === 'dark'
            ? 'border-white/5 bg-black/20 group-hover:border-white/10'
            : 'border-gray-200/50 bg-gray-100/50 group-hover:border-gray-300/50'
        }`}
      >
        <img
          src={brand.logo || 'https://via.placeholder.com/200'}
          alt={brand.name}
          className='h-full w-full scale-95 transform object-contain p-4 opacity-90 transition-opacity duration-500 group-hover:scale-100 group-hover:opacity-100'
        />
      </div>

      {/* 2. Name */}
      <h3
        className={`font-display mb-2 text-center text-xl font-bold tracking-tight md:text-2xl ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}
      >
        {brand.name}
      </h3>

      {/* 3. Niche/Tagline (Pill) */}
      <div className='mb-6 md:mb-8'>
        <span
          className={`rounded-full border px-4 py-1.5 text-[10px] font-medium tracking-wide backdrop-blur-sm md:text-[11px] ${
            theme === 'dark'
              ? 'border-white/5 bg-white/5 text-gray-400'
              : 'border-gray-200/50 bg-gray-100/50 text-gray-600'
          }`}
        >
          {brand.tagline}
        </span>
      </div>

      {/* 4. Stats Row (Created Date + Status) */}
      <div
        className={`mb-6 flex w-full items-center justify-center gap-6 border-t pt-6 md:mb-8 md:gap-8 ${
          theme === 'dark' ? 'border-white/5' : 'border-gray-200/50'
        }`}
      >
        <div className='text-center'>
          <span
            className={`mb-1 block font-mono text-[10px] uppercase tracking-widest ${
              theme === 'dark' ? 'text-neutral-600' : 'text-gray-500'
            }`}
          >
            Created
          </span>
          <span
            className={`block text-xs font-bold md:text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}
          >
            {formatDate(brand.createdAt)}
          </span>
        </div>
        {/* Divider */}
        <div
          className={`h-8 w-px ${theme === 'dark' ? 'bg-white/5' : 'bg-gray-200/50'}`}
        ></div>
        <div className='text-center'>
          <span
            className={`mb-1 block font-mono text-[10px] uppercase tracking-widest ${
              theme === 'dark' ? 'text-neutral-600' : 'text-gray-500'
            }`}
          >
            Status
          </span>
          <span
            className={`block text-xs font-bold md:text-sm ${
              brand.isActive
                ? theme === 'dark'
                  ? 'text-teal-550'
                  : 'text-teal-600'
                : theme === 'dark'
                  ? 'text-gray-500'
                  : 'text-gray-400'
            }`}
          >
            {brand.isActive ? 'Online' : 'Standby'}
          </span>
        </div>
      </div>

      {/* 5. Actions */}
      <div className='mt-auto flex w-full gap-3'>
        {!brand.isActive && (
          <button
            onClick={e => {
              e.stopPropagation();
              onView(brand.id);
            }}
            className={`rounded-xl border px-4 py-3.5 font-bold transition-all duration-300 md:py-4 ${
              theme === 'dark'
                ? 'border-neutral-700 bg-neutral-800 text-white hover:bg-neutral-700'
                : 'border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200'
            }`}
            title='View Brand Kit'
            aria-label='View Brand Kit'
          >
            <IconEye className='h-5 w-5' />
          </button>
        )}

        <button
          onClick={e => {
            e.stopPropagation();
            if (!brand.isActive) onActivate(brand.id);
            else onEdit(brand.id);
          }}
          className={`flex-1 truncate rounded-xl px-2 py-3.5 text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300 hover:scale-[1.02] md:py-4 ${
            theme === 'dark'
              ? 'bg-white text-black hover:shadow-[0_0_25px_rgba(255,255,255,0.3)]'
              : 'bg-gray-900 text-white hover:shadow-[0_0_25px_rgba(0,0,0,0.2)]'
          }`}
          aria-label={brand.isActive ? 'Enter Studio' : 'Activate Brand'}
        >
          {brand.isActive ? 'Enter Studio' : 'Activate'}
        </button>
      </div>
    </div>
  );
};

export default BrandCard;
