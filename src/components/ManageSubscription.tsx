import React from 'react';
import { useRecoilValue } from 'recoil';
import { Check, Crown, AlertCircle, Calendar } from 'lucide-react';
import type { CurrentSubscriptionResponse } from '../types/subscription';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { creditBalanceState } from '../state/atoms';

interface ManageSubscriptionProps {
  subscription: CurrentSubscriptionResponse;
  onCancel: () => void;
  onUpgrade: () => void;
}

export const ManageSubscription: React.FC<ManageSubscriptionProps> = ({
  subscription,
  onCancel,
  onUpgrade,
}) => {
  const creditBalance = useRecoilValue(creditBalanceState);
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Pending';
      }
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Pending';
    }
  };

  const isValidDate = (dateString: string): boolean => {
    try {
      const date = new Date(dateString);
      return !isNaN(date.getTime());
    } catch {
      return false;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'created':
      case 'authenticated':
      case 'pending':
        return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-gray-100 dark:bg-gray-900/40 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-800';
    }
  };

  return (
    <div className='mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8'>
      <Card className='group border-teal-200/50 bg-gradient-to-br from-white/90 to-teal-50/80 shadow-xl backdrop-blur-sm transition-all duration-300 hover:border-teal-300/70 dark:border-teal-800/50 dark:from-slate-900/90 dark:to-teal-950/80 dark:hover:border-teal-700/70'>
        <CardHeader className='pb-6 sm:pb-8'>
          <CardTitle className='flex items-center gap-4'>
            <div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 shadow-lg transition-shadow duration-300 group-hover:shadow-xl dark:from-teal-400 dark:via-teal-500 dark:to-teal-600 sm:h-16 sm:w-16'>
              <Crown className='h-7 w-7 text-white sm:h-8 sm:w-8' />
            </div>
            <div>
              <h3 className='text-xl font-semibold text-slate-900 dark:text-white sm:text-2xl'>
                Subscription
              </h3>
              <p className='text-sm font-normal text-slate-600 dark:text-slate-400 sm:text-base'>
                Manage your plan
              </p>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className='space-y-5 sm:space-y-6'>
          {/* Plan Status Card */}
          <div className='relative overflow-hidden rounded-xl border border-teal-200/40 bg-gradient-to-r from-teal-50/80 via-teal-50/60 to-teal-50/40 p-5 dark:border-teal-800/40 dark:from-teal-950/60 dark:via-teal-900/40 dark:to-teal-950/20 sm:p-6'>
            <div className='absolute inset-0 bg-gradient-to-r from-transparent via-teal-100/30 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 dark:via-teal-800/30' />

            <div className='relative z-10'>
              <div className='mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                <span className='flex items-center gap-2 text-base font-medium capitalize text-slate-900 dark:text-white sm:text-lg'>
                  <Crown className='h-5 w-5 text-teal-600 dark:text-teal-400' />
                  {subscription.plan.name}
                </span>
                <span
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium sm:px-4 sm:py-2 sm:text-sm ${getStatusColor(subscription.subscription.status)} w-fit`}
                >
                  {subscription.subscription.status}
                </span>
              </div>

              <div className='mb-2 flex items-baseline gap-2 text-3xl font-bold text-teal-600 dark:text-teal-400 sm:text-4xl'>
                ₹
                {subscription.subscription.billing.amount.toLocaleString(
                  'en-IN'
                )}
                <span className='text-base font-normal text-slate-600 dark:text-slate-400 sm:text-lg'>
                  / {subscription.subscription.billing.interval}
                </span>
              </div>

              {subscription.subscription.status === 'active' &&
                isValidDate(subscription.subscription.currentPeriodEnd) && (
                  <div className='mt-3 flex items-center justify-between text-sm text-slate-600 dark:text-slate-400'>
                    <span className='flex items-center gap-1.5'>
                      <Calendar className='h-4 w-4' />
                      Renews{' '}
                      {formatDate(subscription.subscription.currentPeriodEnd)}
                    </span>
                  </div>
                )}
            </div>
          </div>

          {/* Status Messages */}
          {['created', 'authenticated', 'pending'].includes(
            subscription.subscription.status
          ) && (
            <div className='rounded-xl border border-blue-200/40 bg-blue-50/80 p-4 dark:border-blue-800/40 dark:bg-blue-950/40 sm:p-5'>
              <div className='flex items-start gap-3'>
                <AlertCircle className='mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400' />
                <div>
                  <p className='mb-1 text-sm font-medium text-blue-900 dark:text-blue-300 sm:text-base'>
                    Subscription Pending
                  </p>
                  <p className='text-xs text-blue-700 dark:text-blue-400 sm:text-sm'>
                    Your subscription is being processed. It will be activated
                    within a few minutes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {subscription.subscription.cancelAtPeriodEnd && (
            <div className='rounded-xl border border-yellow-200/40 bg-yellow-50/80 p-4 dark:border-yellow-800/40 dark:bg-yellow-950/40 sm:p-5'>
              <div className='flex items-start gap-3'>
                <AlertCircle className='mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600 dark:text-yellow-400' />
                <div>
                  <p className='mb-1 text-sm font-medium text-yellow-900 dark:text-yellow-300 sm:text-base'>
                    Subscription Ending
                  </p>
                  <p className='text-xs text-yellow-700 dark:text-yellow-400 sm:text-sm'>
                    Your subscription will end on{' '}
                    {formatDate(subscription.subscription.currentPeriodEnd)}.
                    You will retain access until then.
                  </p>
                </div>
              </div>
            </div>
          )}

          {subscription.subscription.scheduledChange && (
            <div className='rounded-xl border border-blue-200/40 bg-blue-50/80 p-4 dark:border-blue-800/40 dark:bg-blue-950/40 sm:p-5'>
              <div className='flex items-start gap-3'>
                <AlertCircle className='mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400' />
                <div>
                  <p className='mb-1 text-sm font-medium text-blue-900 dark:text-blue-300 sm:text-base'>
                    Scheduled Plan Change
                  </p>
                  <p className='text-xs text-blue-700 dark:text-blue-400 sm:text-sm'>
                    Your plan will change to{' '}
                    <span className='font-medium'>
                      {subscription.subscription.scheduledChange.newPlan}
                    </span>{' '}
                    on{' '}
                    {formatDate(
                      subscription.subscription.scheduledChange.effectiveDate
                    )}
                    .
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Credit Usage Progress Bar */}
          {subscription.plan.features.credits.monthly > 0 && (
            <div className='space-y-3'>
              <div className='flex items-center justify-between text-sm sm:text-base'>
                <span className='font-medium text-slate-600 dark:text-slate-400'>
                  Credits this {subscription.subscription.billing.interval}
                </span>
                <span className='font-semibold text-slate-900 dark:text-white'>
                  {creditBalance.toLocaleString()} /{' '}
                  {subscription.plan.features.credits.monthly.toLocaleString()}
                </span>
              </div>
              <div className='h-3 w-full overflow-hidden rounded-full bg-slate-200 shadow-inner dark:bg-slate-800'>
                <div
                  className='h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-600 shadow-sm transition-all duration-500 ease-out dark:from-teal-400 dark:to-teal-500'
                  style={{
                    width: `${Math.min((creditBalance / subscription.plan.features.credits.monthly) * 100, 100)}%`,
                  }}
                />
              </div>
              <div className='flex items-center justify-between text-xs text-slate-500 dark:text-slate-500'>
                <span>
                  {Math.round(
                    (creditBalance /
                      subscription.plan.features.credits.monthly) *
                      100
                  )}
                  % available
                </span>
                <span>{creditBalance.toLocaleString()} credits remaining</span>
              </div>
            </div>
          )}

          {/* Plan Features */}
          <div className='space-y-3 sm:space-y-4'>
            <h4 className='text-base font-medium text-slate-900 dark:text-white sm:text-lg'>
              Plan Features
            </h4>
            <div className='space-y-3'>
              <div className='flex items-start gap-3'>
                <div className='flex-shrink-0 rounded-full bg-teal-100 p-1.5 dark:bg-teal-900/40'>
                  <Check className='h-4 w-4 text-teal-600 dark:text-teal-400' />
                </div>
                <span className='text-sm text-slate-700 dark:text-slate-300 sm:text-base'>
                  {subscription.plan.features.businessProfiles.limit === 1
                    ? '1 editor, 3 guest commenters'
                    : `${subscription.plan.features.businessProfiles.limit} editors, ${subscription.plan.features.businessProfiles.limit * 5} guest commenters`}
                </span>
              </div>
              <div className='flex items-start gap-3'>
                <div className='flex-shrink-0 rounded-full bg-teal-100 p-1.5 dark:bg-teal-900/40'>
                  <Check className='h-4 w-4 text-teal-600 dark:text-teal-400' />
                </div>
                <span className='text-sm text-slate-700 dark:text-slate-300 sm:text-base'>
                  {subscription.plan.features.credits.monthly === 0
                    ? 'Unlimited video minutes'
                    : `${subscription.plan.features.credits.monthly.toLocaleString()} video minutes per ${subscription.subscription.billing.interval === 'month' ? 'month' : 'year'}`}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className='flex flex-col gap-3 pt-4 sm:flex-row'>
            <button
              onClick={onUpgrade}
              className='flex-1 transform rounded-xl bg-gradient-to-r from-teal-600 to-teal-700 px-5 py-3 text-sm font-medium text-white shadow-md transition-all duration-200 hover:scale-[1.02] hover:from-teal-700 hover:to-teal-800 hover:shadow-lg sm:px-6 sm:py-3.5 sm:text-base'
            >
              Change Plan
            </button>
            <button
              onClick={onCancel}
              disabled={subscription.subscription.cancelAtPeriodEnd}
              className={`flex-1 rounded-xl px-5 py-3 text-sm font-medium transition-all duration-200 sm:px-6 sm:py-3.5 sm:text-base ${
                subscription.subscription.cancelAtPeriodEnd
                  ? 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-600'
                  : 'transform border border-slate-300 bg-white text-slate-700 shadow-sm hover:scale-[1.02] hover:bg-slate-50 hover:shadow-md dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
              title={
                subscription.subscription.cancelAtPeriodEnd
                  ? 'Subscription will end at period end'
                  : 'Cancel at end of billing period'
              }
            >
              {subscription.subscription.cancelAtPeriodEnd
                ? 'Cancellation Scheduled'
                : 'Cancel at Period End'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
