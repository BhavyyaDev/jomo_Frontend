import React from 'react';
import { IconCrown, IconPlus } from './Icons';

interface SubscriptionPlan {
  name: string;
  usedSlots: number;
  maxSlots: number;
}

interface BrandHeaderProps {
  subscription: SubscriptionPlan;
  onCreateNew: () => void;
}

const BrandHeader: React.FC<BrandHeaderProps> = ({
  subscription,
  onCreateNew,
}) => {
  const isLimitReached = subscription.usedSlots >= subscription.maxSlots;

  return (
    <div className='mb-8 flex flex-col items-start justify-between gap-6 border-b border-border pb-6 md:mb-12 md:flex-row md:items-end md:pb-8'>
      <div className='w-full md:w-auto'>
        <h1 className='font-display mb-2 text-2xl font-extrabold tracking-tight text-foreground md:text-3xl lg:text-4xl'>
          Brand Universe
        </h1>
        <p className='max-w-xl text-sm font-light leading-relaxed text-muted-foreground md:text-base'>
          Command your brand identities. Switch contexts instantly.
        </p>
      </div>

      <div className='flex w-full flex-wrap items-center gap-3 md:w-auto'>
        {/* Compact Stats Pill */}
        <div className='flex h-[52px] flex-1 items-center justify-center gap-3 rounded-full border border-border bg-card/40 px-4 py-1 backdrop-blur-lg sm:gap-4 md:flex-none md:justify-start'>
          <div className='flex items-center gap-2 border-r border-border pr-4'>
            <IconCrown className='h-4 w-4 text-primary' />
            <span className='hidden text-[10px] font-bold uppercase tracking-widest text-muted-foreground sm:inline-block'>
              {subscription.name}
            </span>
            <span className='text-[10px] font-bold uppercase tracking-widest text-muted-foreground sm:hidden'>
              Pro
            </span>
          </div>

          <div className='flex items-baseline gap-1.5'>
            <span className='font-mono text-xl font-bold leading-none text-foreground'>
              {subscription.usedSlots}
            </span>
            <span className='text-sm font-light text-muted-foreground/60'>
              /
            </span>
            <span className='font-mono text-sm text-muted-foreground'>
              {subscription.maxSlots}
            </span>
            <span className='ml-1 hidden text-[10px] font-bold uppercase tracking-wider text-primary xs:inline-block'>
              Active
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onCreateNew}
          disabled={isLimitReached}
          aria-label={
            isLimitReached ? 'Brand limit reached' : 'Create new brand'
          }
          className={`group relative inline-flex h-[52px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-xs font-bold uppercase tracking-wider transition-all duration-300 md:flex-none ${
            isLimitReached
              ? 'cursor-not-allowed border border-border bg-muted text-muted-foreground'
              : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_0_20px_rgba(0,223,216,0.3)]'
          } `}
        >
          <IconPlus className={`h-4 w-4 ${isLimitReached ? 'hidden' : ''}`} />
          <span>{isLimitReached ? 'Limit Reached' : 'New Brand'}</span>
        </button>
      </div>
    </div>
  );
};

export default BrandHeader;
