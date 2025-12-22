import React from 'react';
import { useRecoilValue } from 'recoil';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { subscriptionState } from '../../state/atoms';
import {
  userPlanSelector,
  daysUntilRenewalSelector,
  subscriptionStatusSelector,
} from '../../state/selectors';

interface SubscriptionStatusWidgetProps {
  onUpgrade?: () => void;
  onManageSubscription?: () => void;
  onViewBilling?: () => void;
}

export const SubscriptionStatusWidget: React.FC<
  SubscriptionStatusWidgetProps
> = ({ onUpgrade, onManageSubscription, onViewBilling }) => {
  const subscription = useRecoilValue(subscriptionState);
  const userPlan = useRecoilValue(userPlanSelector);
  const daysUntilRenewal = useRecoilValue(daysUntilRenewalSelector);
  const subscriptionStatus = useRecoilValue(subscriptionStatusSelector);

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'free':
        return 'from-gray-500 to-gray-600';
      case 'basic':
        return 'from-blue-500 to-blue-600';
      case 'pro':
        return 'from-purple-500 to-purple-600';
      case 'enterprise':
        return 'from-gold-500 to-gold-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getPlanIcon = (plan: string) => {
    switch (plan) {
      case 'free':
        return (
          <svg
            className='h-4 w-4 text-white'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4'
            />
          </svg>
        );
      case 'pro':
        return (
          <svg
            className='h-4 w-4 text-white'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'
            />
          </svg>
        );
      case 'enterprise':
        return (
          <svg
            className='h-4 w-4 text-white'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
            />
          </svg>
        );
      default:
        return (
          <svg
            className='h-4 w-4 text-white'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
            />
          </svg>
        );
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className='rounded-full bg-green-100 px-2 py-1 text-xs text-green-800 dark:bg-green-900/30 dark:text-green-200'>
            Active
          </span>
        );
      case 'cancelled':
        return (
          <span className='rounded-full bg-orange-100 px-2 py-1 text-xs text-orange-800 dark:bg-orange-900/30 dark:text-orange-200'>
            Cancelled
          </span>
        );
      case 'expired':
        return (
          <span className='rounded-full bg-red-100 px-2 py-1 text-xs text-red-800 dark:bg-red-900/30 dark:text-red-200'>
            Expired
          </span>
        );
      case 'past_due':
        return (
          <span className='rounded-full bg-red-100 px-2 py-1 text-xs text-red-800 dark:bg-red-900/30 dark:text-red-200'>
            Past Due
          </span>
        );
      default:
        return (
          <span className='rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-800 dark:bg-gray-900/30 dark:text-gray-200'>
            Free
          </span>
        );
    }
  };

  return (
    <Card variant='elevated' className='h-full'>
      <CardHeader>
        <CardTitle className='flex items-center justify-between'>
          <span className='flex items-center gap-2'>
            <div
              className={`h-8 w-8 bg-gradient-to-br ${getPlanColor(userPlan)} flex items-center justify-center rounded-lg`}
            >
              {getPlanIcon(userPlan)}
            </div>
            Subscription
          </span>
          {getStatusBadge(subscriptionStatus)}
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        {/* Plan Information */}
        <div className='text-center'>
          <div className='mb-1 text-2xl font-bold capitalize text-foreground'>
            {userPlan} Plan
          </div>
          {subscription && (
            <div className='text-sm text-muted-foreground'>
              ₹
              {subscription.plan === 'pro'
                ? '999'
                : subscription.plan === 'enterprise'
                  ? '2999'
                  : '0'}
              /month
            </div>
          )}
        </div>

        {/* Plan Features */}
        <div className='space-y-2'>
          <div className='text-sm font-medium'>Plan Features:</div>
          <div className='space-y-1'>
            {subscription?.features.slice(0, 4).map((feature, index) => (
              <div
                key={index}
                className='flex items-center gap-2 text-sm text-muted-foreground'
              >
                <svg
                  className='h-3 w-3 flex-shrink-0 text-green-500'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M5 13l4 4L19 7'
                  />
                </svg>
                <span>{feature}</span>
              </div>
            )) || (
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <svg
                  className='h-3 w-3 flex-shrink-0 text-green-500'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M5 13l4 4L19 7'
                  />
                </svg>
                <span>Basic templates</span>
              </div>
            )}
          </div>
        </div>

        {/* Renewal Information */}
        {subscription && daysUntilRenewal !== null && (
          <div className='rounded-lg bg-muted/50 p-3'>
            <div className='flex items-center justify-between'>
              <div>
                <div className='text-sm font-medium'>Next Billing</div>
                <div className='text-xs text-muted-foreground'>
                  {daysUntilRenewal > 0
                    ? `${daysUntilRenewal} days remaining`
                    : 'Renews today'}
                </div>
              </div>
              <div className='text-right'>
                <div className='text-sm font-medium'>
                  {subscription.currentPeriodEnd.toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cancellation Notice */}
        {subscription?.cancelAtPeriodEnd && (
          <div className='rounded-lg border border-orange-200 bg-orange-50 p-3 dark:border-orange-800 dark:bg-orange-900/20'>
            <div className='flex items-start gap-2'>
              <svg
                className='mt-0.5 h-4 w-4 flex-shrink-0 text-orange-600 dark:text-orange-400'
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
              <div>
                <div className='text-sm font-medium text-orange-800 dark:text-orange-200'>
                  Subscription Cancelled
                </div>
                <div className='mt-1 text-xs text-orange-700 dark:text-orange-300'>
                  Your subscription will end on{' '}
                  {subscription.currentPeriodEnd.toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className='space-y-2'>
          {userPlan === 'free' && onUpgrade && (
            <Button variant='primary' size='sm' fullWidth onClick={onUpgrade}>
              Upgrade Plan
            </Button>
          )}

          {subscription && (
            <div className='flex gap-2'>
              {onManageSubscription && (
                <Button
                  variant='outline'
                  size='sm'
                  className='flex-1'
                  onClick={onManageSubscription}
                >
                  Manage
                </Button>
              )}
              {onViewBilling && (
                <Button
                  variant='outline'
                  size='sm'
                  className='flex-1'
                  onClick={onViewBilling}
                >
                  Billing
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Upgrade Prompt for Free Users */}
        {userPlan === 'free' && (
          <div className='rounded-lg border border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50 p-3 dark:border-purple-800 dark:from-purple-900/20 dark:to-blue-900/20'>
            <div className='mb-1 text-sm font-medium text-purple-900 dark:text-purple-100'>
              🚀 Unlock More Features
            </div>
            <div className='text-xs text-purple-800 dark:text-purple-200'>
              Upgrade to Pro for unlimited credits, advanced templates, and
              priority support
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
