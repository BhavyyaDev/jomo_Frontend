import React, { useState } from 'react';
import type {
  CurrentSubscriptionResponse,
  SubscriptionPlan,
} from '../types/subscription';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import {
  Check,
  Crown,
  Zap,
  Sparkles,
  Calendar,
  CreditCard,
  AlertCircle,
  Info,
} from 'lucide-react';

export interface SubscriptionManagementProps {
  subscription: CurrentSubscriptionResponse;
  plans: SubscriptionPlan[];
  onPlanChange: (planId: string) => void;
  onCancel: () => void;
  loading?: boolean;
}

/**
 * SubscriptionManagement Component - UPDATED VERSION
 *
 * Displays current subscription status and provides management actions
 * including plan changes and cancellation.
 *
 * Features:
 * - Gradient header with tier icons
 * - Status-specific messages
 * - Enhanced feature cards
 * - Proper price formatting (₹8,800.00)
 * - Date validation
 */
export const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({
  subscription,
  plans,
  onPlanChange,
  onCancel,
  loading = false,
}) => {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Debug log to verify new component is loaded
  console.log('🎉 NEW SubscriptionManagement Component Loaded!');
  console.log('Subscription amount:', subscription.subscription.billing.amount);
  console.log('Status:', subscription.subscription.status);

  // Format amount in rupees with proper comma formatting
  const formatAmount = (amountInRupees: number): string => {
    return amountInRupees.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Pending';
      }
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return 'Pending';
    }
  };

  // Check if date is valid
  const isValidDate = (dateString: string): boolean => {
    try {
      const date = new Date(dateString);
      return !isNaN(date.getTime());
    } catch {
      return false;
    }
  };

  // Get billing interval display text
  const getBillingIntervalText = (): string => {
    const { interval, intervalCount } = subscription.subscription.billing;
    if (intervalCount === 1) {
      return interval;
    }
    return `${intervalCount} ${interval}s`;
  };

  // Get status badge styling
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: {
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-800 dark:text-green-400',
        label: 'Active',
      },
      created: {
        bg: 'bg-blue-100 dark:bg-blue-900/30',
        text: 'text-blue-800 dark:text-blue-400',
        label: 'Created',
      },
      authenticated: {
        bg: 'bg-purple-100 dark:bg-purple-900/30',
        text: 'text-purple-800 dark:text-purple-400',
        label: 'Authenticated',
      },
      pending: {
        bg: 'bg-yellow-100 dark:bg-yellow-900/30',
        text: 'text-yellow-800 dark:text-yellow-400',
        label: 'Pending',
      },
      cancelled: {
        bg: 'bg-red-100 dark:bg-red-900/30',
        text: 'text-red-800 dark:text-red-400',
        label: 'Cancelled',
      },
      expired: {
        bg: 'bg-gray-100 dark:bg-gray-900/30',
        text: 'text-gray-800 dark:text-gray-400',
        label: 'Expired',
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return config;
  };

  // Get tier icon
  const getTierIcon = (planName: string) => {
    const name = planName.toLowerCase();
    if (name.includes('free')) return Sparkles;
    if (name.includes('pro') || name.includes('premium')) return Crown;
    if (name.includes('max') || name.includes('enterprise')) return Crown;
    return Zap;
  };

  // Get tier gradient
  const getTierGradient = (planName: string) => {
    const name = planName.toLowerCase();
    if (name.includes('free')) return 'from-blue-600 to-purple-600';
    if (name.includes('pro')) return 'from-teal-600 to-cyan-600';
    if (name.includes('max') || name.includes('enterprise'))
      return 'from-emerald-600 to-teal-600';
    return 'from-pink-600 to-purple-600';
  };

  const statusBadge = getStatusBadge(subscription.subscription.status);
  const TierIcon = getTierIcon(subscription.plan.name);
  const tierGradient = getTierGradient(subscription.plan.name);

  // Handle plan change button click
  const handlePlanChangeClick = (planId: string) => {
    setActionLoading(planId);
    onPlanChange(planId);
  };

  // Handle cancel button click
  const handleCancelClick = () => {
    setActionLoading('cancel');
    onCancel();
  };

  // Get available plans for upgrade/downgrade (excluding current plan)
  const availablePlans = plans.filter(
    plan => plan.id !== subscription.plan.planId
  );

  // Determine if a plan is an upgrade or downgrade
  const getPlanChangeType = (
    targetPlan: SubscriptionPlan
  ): 'upgrade' | 'downgrade' => {
    const currentAmount = subscription.subscription.billing.amount;
    const targetAmount = targetPlan.price;
    return targetAmount > currentAmount ? 'upgrade' : 'downgrade';
  };

  if (loading) {
    return (
      <Card className='mx-auto max-w-4xl'>
        <CardContent className='flex items-center justify-center py-12'>
          <Spinner size='lg' />
        </CardContent>
      </Card>
    );
  }

  const isActive = subscription.subscription.status === 'active';
  const isPending = ['created', 'authenticated', 'pending'].includes(
    subscription.subscription.status
  );

  return (
    <div className='mx-auto max-w-4xl space-y-4 px-4 sm:space-y-6 sm:px-0'>
      {/* Current Subscription Card */}
      <Card variant='elevated' className='overflow-hidden'>
        {/* Gradient Header */}
        <div
          className={`h-32 bg-gradient-to-br sm:h-40 ${tierGradient} relative overflow-hidden`}
        >
          <div className='absolute inset-0 bg-black/10'></div>
          <div className='absolute right-4 top-4'>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusBadge.bg} ${statusBadge.text}`}
            >
              {statusBadge.label}
            </span>
          </div>
          <div className='absolute bottom-4 left-4 sm:left-6'>
            <TierIcon className='h-12 w-12 text-white/80 sm:h-16 sm:w-16' />
          </div>
        </div>

        <CardContent className='space-y-6 pt-6'>
          {/* Plan Name and Price */}
          <div>
            <h3 className='mb-2 text-2xl font-bold sm:text-3xl'>
              {subscription.plan.name}
            </h3>
            <p className='mb-4 text-sm text-muted-foreground'>
              {subscription.plan.description}
            </p>
            <div className='flex items-baseline gap-2'>
              <span className='text-4xl font-bold sm:text-5xl'>
                ₹{formatAmount(subscription.subscription.billing.amount)}
              </span>
              <span className='text-lg text-muted-foreground'>
                /{getBillingIntervalText()}
              </span>
            </div>
          </div>

          {/* Status-specific Messages */}
          {isPending && (
            <div className='rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20'>
              <div className='flex items-start gap-3'>
                <Info className='mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-500' />
                <div>
                  <h5 className='mb-1 text-sm font-semibold text-blue-800 dark:text-blue-500'>
                    Subscription Pending
                  </h5>
                  <p className='text-sm text-blue-700 dark:text-blue-400'>
                    Your subscription is being processed. It will be activated
                    within a few minutes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Billing Period - Only show if dates are valid */}
          {isActive &&
            isValidDate(subscription.subscription.currentPeriodStart) && (
              <div className='grid grid-cols-1 gap-4 rounded-lg bg-muted/30 p-4 sm:grid-cols-2'>
                <div className='flex items-start gap-3'>
                  <Calendar className='mt-0.5 h-5 w-5 flex-shrink-0 text-muted-foreground' />
                  <div>
                    <p className='mb-1 text-xs font-medium text-muted-foreground'>
                      Current Period
                    </p>
                    <p className='text-sm font-semibold'>
                      {formatDate(subscription.subscription.currentPeriodStart)}
                    </p>
                  </div>
                </div>
                <div className='flex items-start gap-3'>
                  <CreditCard className='mt-0.5 h-5 w-5 flex-shrink-0 text-muted-foreground' />
                  <div>
                    <p className='mb-1 text-xs font-medium text-muted-foreground'>
                      Next Billing
                    </p>
                    <p className='text-sm font-semibold'>
                      {formatDate(subscription.subscription.currentPeriodEnd)}
                    </p>
                  </div>
                </div>
              </div>
            )}

          {/* Features */}
          <div>
            <h4 className='mb-3 text-sm font-semibold text-muted-foreground'>
              Plan Includes
            </h4>
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
              <div className='flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-900/10'>
                <div className='flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30'>
                  <Check className='h-5 w-5 text-green-600 dark:text-green-500' />
                </div>
                <div>
                  <p className='text-sm font-semibold'>
                    {subscription.plan.features.credits.monthly} Credits
                  </p>
                  <p className='text-xs text-muted-foreground'>per month</p>
                </div>
              </div>
              <div className='flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/10'>
                <div className='flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30'>
                  <Check className='h-5 w-5 text-blue-600 dark:text-blue-500' />
                </div>
                <div>
                  <p className='text-sm font-semibold'>
                    {subscription.plan.features.businessProfiles.limit} Profiles
                  </p>
                  <p className='text-xs text-muted-foreground'>
                    business profiles
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Cancellation Notice */}
          {subscription.subscription.cancelAtPeriodEnd && (
            <div className='rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-900/20'>
              <div className='flex items-start gap-3'>
                <AlertCircle className='mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600 dark:text-yellow-500' />
                <div>
                  <h5 className='mb-1 text-sm font-semibold text-yellow-800 dark:text-yellow-500'>
                    Subscription Ending
                  </h5>
                  <p className='text-sm text-yellow-700 dark:text-yellow-400'>
                    Your subscription will end on{' '}
                    {formatDate(subscription.subscription.currentPeriodEnd)}.
                    You will retain access until then.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Scheduled Change Notice */}
          {subscription.subscription.scheduledChange &&
            subscription.subscription.scheduledChange.newPlan && (
              <div className='rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20'>
                <div className='flex items-start gap-3'>
                  <Info className='mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-500' />
                  <div>
                    <h5 className='mb-1 text-sm font-semibold text-blue-800 dark:text-blue-500'>
                      Scheduled Plan Change
                    </h5>
                    <p className='text-sm text-blue-700 dark:text-blue-400'>
                      Your plan will change to{' '}
                      <span className='font-semibold'>
                        {subscription.subscription.scheduledChange.newPlan}
                      </span>{' '}
                      on{' '}
                      {formatDate(
                        subscription.subscription.scheduledChange.effectiveDate
                      )}{' '}
                      ({subscription.subscription.scheduledChange.changeType}).
                    </p>
                  </div>
                </div>
              </div>
            )}
        </CardContent>

        <CardFooter className='flex flex-col gap-3 border-t border-border pt-6 sm:flex-row'>
          <Button
            variant='danger'
            onClick={handleCancelClick}
            disabled={
              actionLoading !== null ||
              subscription.subscription.cancelAtPeriodEnd
            }
            loading={actionLoading === 'cancel'}
            className='min-h-[44px] touch-manipulation'
            title={
              subscription.subscription.cancelAtPeriodEnd
                ? 'Subscription will end at period end'
                : 'Cancel at end of billing period'
            }
          >
            {subscription.subscription.cancelAtPeriodEnd
              ? 'Cancellation Scheduled'
              : 'Cancel at Period End'}
          </Button>
        </CardFooter>
      </Card>

      {/* Available Plans for Upgrade/Downgrade */}
      {availablePlans.length > 0 && isActive && (
        <Card>
          <CardHeader>
            <CardTitle className='text-xl'>Change Your Plan</CardTitle>
            <p className='mt-1 text-sm text-muted-foreground'>
              Upgrade or downgrade to a plan that better fits your needs
            </p>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
              {availablePlans.map(plan => {
                const changeType = getPlanChangeType(plan);
                const isUpgrade = changeType === 'upgrade';
                const PlanIcon = getTierIcon(plan.displayName);

                return (
                  <div
                    key={plan.id}
                    className='rounded-xl border-2 border-border p-4 transition-all hover:border-primary hover:shadow-lg'
                  >
                    <div className='mb-4 flex items-center gap-3'>
                      <div
                        className={`h-10 w-10 rounded-lg bg-gradient-to-br ${getTierGradient(plan.displayName)} flex items-center justify-center`}
                      >
                        <PlanIcon className='h-6 w-6 text-white' />
                      </div>
                      <div>
                        <h4 className='font-semibold'>{plan.displayName}</h4>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${isUpgrade ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'}`}
                        >
                          {isUpgrade ? 'Upgrade' : 'Downgrade'}
                        </span>
                      </div>
                    </div>

                    <p className='mb-4 line-clamp-2 text-xs text-muted-foreground'>
                      {plan.description}
                    </p>

                    <div className='mb-4'>
                      <div className='flex items-baseline gap-1'>
                        <span className='text-2xl font-bold'>
                          ₹{formatAmount(plan.price)}
                        </span>
                        <span className='text-sm text-muted-foreground'>
                          /{plan.interval}
                        </span>
                      </div>
                    </div>

                    <div className='mb-4 space-y-2'>
                      <div className='flex items-center gap-2 text-xs'>
                        <Check className='h-4 w-4 flex-shrink-0 text-green-500' />
                        <span>{plan.creditsPerMonth} credits/month</span>
                      </div>
                      <div className='flex items-center gap-2 text-xs'>
                        <Check className='h-4 w-4 flex-shrink-0 text-green-500' />
                        <span>{plan.maxProfiles} profiles</span>
                      </div>
                    </div>

                    <Button
                      variant={isUpgrade ? 'primary' : 'outline'}
                      fullWidth
                      onClick={() => handlePlanChangeClick(plan.id)}
                      disabled={actionLoading !== null}
                      loading={actionLoading === plan.id}
                      className='min-h-[44px]'
                    >
                      {isUpgrade ? 'Upgrade Plan' : 'Downgrade Plan'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
