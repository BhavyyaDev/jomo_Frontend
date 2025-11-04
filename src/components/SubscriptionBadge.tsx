import React from 'react';

interface SubscriptionBadgeProps {
  tier: 'free' | 'pro' | 'max' | 'enterprise';
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

// This object defines the premium styles for each tier
const tierConfig = {
  free: {
    fullName: 'Free Plan',
    // We render nothing for 'free' users to make other badges feel exclusive
    bgClass: '',
    icon: null,
  },
  pro: {
    fullName: 'Pro Plan',
    // A premium teal gradient
    bgClass: 'bg-gradient-to-br from-teal-400 to-cyan-500',
    // White Star icon
    icon: (
      <svg
        className='h-5/5 w-5/5 text-slate-300'
        fill='currentColor'
        viewBox='0 0 20 20'
      >
        <path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.54-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
      </svg>
    ),
  },
  max: {
    fullName: 'Max Plan',
    // A "gold" gradient
    bgClass: 'bg-gradient-to-br from-yellow-400 to-orange-500',
    // White Crown icon
    icon: (
      <svg viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
        <path
          d='M5 21C5 21 5 16 5 16L3 9L7 12L12 4L17 12L21 9L19 16C19 16 19 21 19 21H5Z'
          fill='url(#crownGradient)'
          stroke='#D4AF37'
          stroke-width='0.8'
          stroke-linejoin='round'
        />
        <circle cx='7' cy='12' r='1.5' fill='#FFD700' />
        <circle cx='12' cy='4' r='1.5' fill='#FFD700' />
        <circle cx='17' cy='12' r='1.5' fill='#FFD700' />

        <defs>
          <linearGradient
            id='crownGradient'
            x1='12'
            y1='4'
            x2='12'
            y2='21'
            gradientUnits='userSpaceOnUse'
          >
            <stop offset='0%' stop-color='#FFD700' />
            <stop offset='50%' stop-color='#FFA500' />
            <stop offset='100%' stop-color='#FF8C00' />
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  enterprise: {
    fullName: 'Enterprise Plan',
    // A professional, dark "onyx"
    bgClass: 'bg-gray-800',
    // White Shield icon
    icon: (
      <svg className='h-full w-full' viewBox='0 0 20 20' fill='none'>
        <defs>
          <linearGradient
            id='tealGradient'
            x1='12'
            y1='2'
            x2='12'
            y2='22'
            gradientUnits='userSpaceOnUse'
          >
            <stop offset='0%' stopColor='#5EEAD4' />
            <stop offset='50%' stopColor='#14B8A6' />
            <stop offset='100%' stopColor='#0F766E' />
          </linearGradient>
          <filter id='gemGlow'>
            <feGaussianBlur stdDeviation='1' result='coloredBlur' />
            <feMerge>
              <feMergeNode in='coloredBlur' />
              <feMergeNode in='SourceGraphic' />
            </feMerge>
          </filter>
        </defs>

        {/* Main gem shape with facets */}
        <path
          d='M12 2L6 8H18L12 2Z'
          fill='url(#tealGradient)'
          stroke='#5EEAD4'
          strokeWidth='0.5'
          filter='url(#gemGlow)'
        />
        <path
          d='M6 8L12 22L18 8H6Z'
          fill='url(#tealGradient)'
          opacity='0.9'
          stroke='#0F766E'
          strokeWidth='0.5'
        />

        {/* Facet lines for premium look */}
        <line
          x1='12'
          y1='2'
          x2='12'
          y2='22'
          stroke='#5EEAD4'
          strokeWidth='0.3'
          opacity='0.6'
        />
        <line
          x1='6'
          y1='8'
          x2='18'
          y2='8'
          stroke='#5EEAD4'
          strokeWidth='0.4'
          opacity='0.7'
        />
        <line
          x1='6'
          y1='8'
          x2='12'
          y2='14'
          stroke='#0F766E'
          strokeWidth='0.3'
          opacity='0.5'
        />
        <line
          x1='18'
          y1='8'
          x2='12'
          y2='14'
          stroke='#0F766E'
          strokeWidth='0.3'
          opacity='0.5'
        />
        <line
          x1='9'
          y1='8'
          x2='12'
          y2='22'
          stroke='#14B8A6'
          strokeWidth='0.2'
          opacity='0.4'
        />
        <line
          x1='15'
          y1='8'
          x2='12'
          y2='22'
          stroke='#14B8A6'
          strokeWidth='0.2'
          opacity='0.4'
        />
      </svg>
    ),
  },
};

// We also need a sizeConfig.
// Let's assume you have one like this.
const sizeConfig = {
  sm: {
    containerClass: 'w-4 h-4',
    borderWidth: 'border-2',
  },
  md: {
    containerClass: 'w-6 h-6',
    borderWidth: 'border-2',
  },
  lg: {
    containerClass: 'w-8 h-8',
    borderWidth: 'border-4',
  },
};

export const SubscriptionBadge: React.FC<SubscriptionBadgeProps> = ({
  tier,
  size = 'md',
  showTooltip = true,
}) => {
  const config = tierConfig[tier as keyof typeof tierConfig]; // Use the config from Step 1
  const sizeStyles = sizeConfig[size as keyof typeof sizeConfig];

  // Safety check: if tier is not recognized or has no icon (e.g., 'free')
  if (!config || !config.icon) {
    return null; // Render nothing
  }

  return (
    <div
      className='group absolute right-0 top-0 -translate-y-1/2 translate-x-1/2'
      role='status'
      aria-label={`Subscription tier: ${config.fullName}`}
    >
      <div
        className={` ${sizeStyles.containerClass} border-white dark:border-gray-900 flex transform items-center justify-center rounded-full shadow-lg transition-all duration-300 ease-in-out hover:scale-110`}
      >
        {/*
          THE MAIN CHANGE IS HERE:
          We render the icon instead of the text label.
        */}
        {config.icon}
      </div>

      {/* Your tooltip code is perfect and can stay exactly the same */}
      {showTooltip && (
        <div
          className="
            absolute
            bottom-full
            right-0
            mb-2
            px-2
            py-1
            bg-gray-900
            text-white
            text-xs
            rounded
            whitespace-nowrap
            opacity-0
            group-hover:opacity-100
            transition-opacity
            duration-200
            pointer-events-none
            shadow-lg
            z-[100000]
          "
          role="tooltip"
        >
          {config.fullName}
          <div className='absolute right-2 top-full h-0 w-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-900' />
        </div>
      )}
    </div>
  );
};

export default SubscriptionBadge;
