import React from 'react';

interface SubscriptionBadgeProps {
  tier: 'free' | 'pro' | 'max' | 'enterprise';
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

const tierConfig = {
  free: {
    label: 'Free',
    fullName: 'Free Plan',
    bgClass: 'bg-gray-500',
    textClass: 'text-white',
    borderClass: 'border-gray-600',
  },
  pro: {
    label: 'Pro',
    fullName: 'Pro Plan',
    bgClass: 'bg-blue-500',
    textClass: 'text-white',
    borderClass: 'border-blue-600',
  },
  max: {
    label: 'Max',
    fullName: 'Max Plan',
    bgClass: 'bg-gradient-to-r from-yellow-400 to-yellow-600',
    textClass: 'text-white',
    borderClass: 'border-yellow-700',
  },
  enterprise: {
    label: 'Max',
    fullName: 'Enterprise Plan',
    bgClass: 'bg-gradient-to-r from-yellow-400 to-yellow-600',
    textClass: 'text-white',
    borderClass: 'border-yellow-700',
  },
};

const sizeConfig = {
  sm: {
    containerClass: 'w-5 h-5',
    textClass: 'text-[8px]',
    borderWidth: 'border-[1.5px]',
  },
  md: {
    containerClass: 'w-6 h-6',
    textClass: 'text-[10px]',
    borderWidth: 'border-2',
  },
  lg: {
    containerClass: 'w-8 h-8',
    textClass: 'text-xs',
    borderWidth: 'border-2',
  },
};

export const SubscriptionBadge: React.FC<SubscriptionBadgeProps> = ({
  tier,
  size = 'md',
  showTooltip = true,
}) => {
  const config = tierConfig[tier];
  const sizeStyles = sizeConfig[size];

  console.log("SubscriptionBadge - tier:", tier);
  console.log("SubscriptionBadge - config:", config);

  // Safety check: if tier is not recognized, don't render anything
  if (!config) {
    console.warn(`SubscriptionBadge: Unknown tier "${tier}". Valid tiers are: free, pro, max, enterprise`);
    return null;
  }

  return (
    <div
      className="absolute bottom-0 right-0 group"
      role="status"
      aria-label={`Subscription tier: ${config.fullName}`}
    >
      <div
        className={`
          ${sizeStyles.containerClass}
          ${config.bgClass}
          ${config.textClass}
          ${config.borderClass}
          ${sizeStyles.borderWidth}
          rounded-full
          flex
          items-center
          justify-center
          font-bold
          ${sizeStyles.textClass}
          shadow-lg
          transition-all
          duration-300
          ease-in-out
          transform
          hover:scale-110
        `}
      >
        {config.label}
      </div>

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
          <div
            className="
              absolute
              top-full
              right-2
              w-0
              h-0
              border-l-4
              border-r-4
              border-t-4
              border-l-transparent
              border-r-transparent
              border-t-gray-900
            "
          />
        </div>
      )}
    </div>
  );
};

export default SubscriptionBadge;
