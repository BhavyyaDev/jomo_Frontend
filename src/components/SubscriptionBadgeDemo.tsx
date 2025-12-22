import React from 'react';
import { SubscriptionBadge } from './SubscriptionBadge';

/**
 * Demo component to showcase SubscriptionBadge in different configurations
 * This can be used for testing and documentation purposes
 */
export const SubscriptionBadgeDemo: React.FC = () => {
  const tiers: Array<'free' | 'pro' | 'max' | 'enterprise'> = [
    'free',
    'pro',
    'max',
    'enterprise',
  ];
  const sizes: Array<'sm' | 'md' | 'lg'> = ['sm', 'md', 'lg'];

  return (
    <div className='space-y-8 bg-gray-50 p-8 dark:bg-gray-900'>
      <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
        Subscription Badge Demo
      </h2>

      {/* Size Variants */}
      <div className='space-y-4'>
        <h3 className='text-xl font-semibold text-gray-800 dark:text-gray-200'>
          Size Variants
        </h3>
        <div className='flex items-end gap-8'>
          {sizes.map(size => (
            <div key={size} className='text-center'>
              <div className='relative mb-2 inline-block'>
                <div
                  className={` ${size === 'sm' ? 'h-12 w-12' : ''} ${size === 'md' ? 'h-16 w-16' : ''} ${size === 'lg' ? 'h-20 w-20' : ''} rounded-full bg-gradient-to-br from-purple-400 to-pink-500`}
                />
                <SubscriptionBadge tier='pro' size={size} />
              </div>
              <p className='text-sm capitalize text-gray-600 dark:text-gray-400'>
                {size}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Tier Variants */}
      <div className='space-y-4'>
        <h3 className='text-xl font-semibold text-gray-800 dark:text-gray-200'>
          Tier Variants
        </h3>
        <div className='flex flex-wrap gap-8'>
          {tiers.map(tier => (
            <div key={tier} className='text-center'>
              <div className='relative mb-2 inline-block'>
                <div className='h-16 w-16 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500' />
                <SubscriptionBadge tier={tier} size='md' />
              </div>
              <p className='text-sm capitalize text-gray-600 dark:text-gray-400'>
                {tier}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Real-world Example */}
      <div className='space-y-4'>
        <h3 className='text-xl font-semibold text-gray-800 dark:text-gray-200'>
          Real-world Example
        </h3>
        <div className='flex items-center gap-6'>
          <div className='relative inline-block'>
            <img
              src='https://api.dicebear.com/7.x/avataaars/svg?seed=John'
              alt='User avatar'
              className='h-16 w-16 rounded-full'
            />
            <SubscriptionBadge tier='free' size='md' />
          </div>
          <div className='relative inline-block'>
            <img
              src='https://api.dicebear.com/7.x/avataaars/svg?seed=Jane'
              alt='User avatar'
              className='h-16 w-16 rounded-full'
            />
            <SubscriptionBadge tier='pro' size='md' />
          </div>
          <div className='relative inline-block'>
            <img
              src='https://api.dicebear.com/7.x/avataaars/svg?seed=Max'
              alt='User avatar'
              className='h-16 w-16 rounded-full'
            />
            <SubscriptionBadge tier='max' size='md' />
          </div>
        </div>
      </div>

      {/* Without Tooltip */}
      <div className='space-y-4'>
        <h3 className='text-xl font-semibold text-gray-800 dark:text-gray-200'>
          Without Tooltip
        </h3>
        <div className='relative inline-block'>
          <div className='h-16 w-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-500' />
          <SubscriptionBadge tier='pro' size='md' showTooltip={false} />
        </div>
      </div>
    </div>
  );
};

export default SubscriptionBadgeDemo;
