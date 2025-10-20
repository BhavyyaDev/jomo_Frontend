import React, { useState } from 'react';
import type { CurrentSubscriptionResponse, SubscriptionPlan, UpgradeResponse } from '../types/subscription';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { showToast } from '../utils/toast';
import { Check, Sparkles, Zap, Crown, ArrowRight } from 'lucide-react';

export interface PlanChangeModalProps {
  currentSubscription: CurrentSubscriptionResponse;
  targetPlan: SubscriptionPlan;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (immediate: boolean) => Promise<UpgradeResponse>;
  onSuccess?: (response: UpgradeResponse) => void;
}

/**
 * PlanChangeModal Component
 * 
 * Displays a confirmation modal for plan changes (upgrades/downgrades)
 * with detailed information about pricing, timing, and proration.
 */
export const PlanChangeModal: React.FC<PlanChangeModalProps> = ({
  currentSubscription,
  targetPlan,
  isOpen,
  onClose,
  onConfirm,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate if this is an upgrade or downgrade
  // Both amounts are in rupees from the API
  const currentAmount = currentSubscription.subscription.billing.amount;
  const targetAmount = targetPlan.price;
  const isUpgrade = targetAmount > currentAmount;
  const changeType = isUpgrade ? 'Upgrade' : 'Downgrade';

  // Get tier from plan name for styling
  const getCurrentTier = (): string => {
    const planName = currentSubscription.plan.name.toLowerCase();
    if (planName.includes('free')) return 'free';
    if (planName.includes('basic') || planName.includes('starter')) return 'basic';
    if (planName.includes('pro') || planName.includes('premium')) return 'premium';
    if (planName.includes('enterprise')) return 'enterprise';
    return 'basic';
  };

  const getTargetTier = (): string => {
    const planName = targetPlan.displayName.toLowerCase();
    if (planName.includes('free')) return 'free';
    if (planName.includes('basic') || planName.includes('starter')) return 'basic';
    if (planName.includes('pro') || planName.includes('premium')) return 'premium';
    if (planName.includes('enterprise')) return 'enterprise';
    return 'basic';
  };

  const getGradient = (tier: string) => {
    switch (tier) {
      case 'free':
        return 'from-blue-600 via-purple-600 to-blue-800';
      case 'basic':
        return 'from-pink-400 via-purple-400 to-blue-300';
      case 'premium':
        return 'from-teal-700 via-teal-600 to-teal-500';
      case 'enterprise':
        return 'from-emerald-700 via-emerald-600 to-emerald-500';
      default:
        return 'from-gray-600 via-gray-500 to-gray-400';
    }
  };

  const getIcon = (tier: string) => {
    switch (tier) {
      case 'free':
        return Sparkles;
      case 'basic':
        return Zap;
      case 'premium':
      case 'enterprise':
        return Crown;
      default:
        return Sparkles;
    }
  };

  const currentTier = getCurrentTier();
  const targetTier = getTargetTier();
  const CurrentIcon = getIcon(currentTier);
  const TargetIcon = getIcon(targetTier);
  const currentGradient = getGradient(currentTier);
  const targetGradient = getGradient(targetTier);

  // Format amount in rupees with proper comma formatting
  const formatAmount = (amountInRupees: number): string => {
    return amountInRupees.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Calculate pricing difference (both amounts are in rupees)
  const priceDifference = Math.abs(targetAmount - currentAmount);
  const priceDifferenceFormatted = formatAmount(priceDifference);

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Handle confirmation
  const handleConfirm = async () => {
    setLoading(true);
    setError(null);

    const loadingToast = showToast.loading(
      isUpgrade ? 'Upgrading plan...' : 'Scheduling downgrade...'
    );

    try {
      // Upgrades are always immediate, downgrades are always scheduled
      const response = await onConfirm(isUpgrade);

      showToast.dismiss(loadingToast);

      // Show success message
      if (response.success) {
        if (isUpgrade) {
          showToast.success('Plan upgraded successfully!');
        } else {
          showToast.success(`Downgrade scheduled for ${formatDate(currentSubscription.subscription.currentPeriodEnd)}`);
        }
        onSuccess?.(response);
        onClose();
      } else {
        const errorMsg = response.message || 'Failed to change plan';
        setError(errorMsg);
        showToast.error(errorMsg);
      }
    } catch (err: any) {
      console.error('Plan change error:', err);
      showToast.dismiss(loadingToast);
      const errorMsg = err.message || 'An error occurred while changing your plan';
      setError(errorMsg);
      showToast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Reset state when modal closes
  const handleClose = () => {
    if (!loading) {
      setError(null);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`${changeType} Your Plan`}
      size="lg"
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
      aria-labelledby="plan-change-modal-title"
      aria-describedby="plan-change-modal-description"
    >
      <div className="space-y-6">
        <div id="plan-change-modal-description" className="sr-only">
          Compare your current {currentSubscription.plan.name} plan with the new {targetPlan.displayName} plan and confirm the change
        </div>

        {/* Plan Comparison Cards */}
        <div className="flex flex-col md:flex-row items-center gap-4 justify-center">
          {/* Current Plan Card */}
          <div className="w-full md:flex-1 md:max-w-sm">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 shadow-xl">
              {/* Current Plan Badge */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10">
                <div className="bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                  CURRENT PLAN
                </div>
              </div>

              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${currentGradient} opacity-10`}></div>

              {/* Content */}
              <div className="relative p-4 sm:p-6">
                {/* Icon Header */}
                <div className={`h-16 sm:h-20 mb-3 sm:mb-4 bg-gradient-to-br ${currentGradient} rounded-xl opacity-60 relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <CurrentIcon className="w-8 h-8 text-white/80" />
                  </div>
                </div>

                {/* Plan Name */}
                <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">{currentSubscription.plan.name}</h3>

                {/* Price */}
                <div className="mb-3 sm:mb-4">
                  <span className="text-2xl sm:text-3xl font-bold text-white">
                    ₹{formatAmount(currentSubscription.subscription.billing.amount)}
                  </span>
                  <span className="text-gray-400 ml-1 text-xs sm:text-sm">
                    /{currentSubscription.subscription.billing.interval}
                  </span>
                </div>

                {/* Features */}
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-300">
                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                    <span>{currentSubscription.plan.features.credits.monthly} credits/month</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-300">
                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                    <span>{currentSubscription.plan.features.businessProfiles.limit} profiles</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="flex-shrink-0">
            <ArrowRight className={`w-8 h-8 md:rotate-0 rotate-90 ${isUpgrade ? 'text-green-500' : 'text-orange-500'}`} />
          </div>

          {/* Target Plan Card */}
          <div className="w-full md:flex-1 md:max-w-sm">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-teal-500 shadow-2xl shadow-teal-500/20">
              {/* New Plan Badge */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10">
                <div className={`${isUpgrade ? 'bg-gradient-to-r from-green-600 to-emerald-600' : 'bg-gradient-to-r from-orange-600 to-amber-600'} text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg whitespace-nowrap`}>
                  NEW PLAN
                </div>
              </div>

              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${targetGradient} opacity-20`}></div>

              {/* Content */}
              <div className="relative p-4 sm:p-6">
                {/* Icon Header */}
                <div className={`h-16 sm:h-20 mb-3 sm:mb-4 bg-gradient-to-br ${targetGradient} rounded-xl opacity-80 relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <TargetIcon className="w-8 h-8 text-white" />
                  </div>
                </div>

                {/* Plan Name */}
                <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">{targetPlan.displayName}</h3>

                {/* Price */}
                <div className="mb-3 sm:mb-4">
                  <span className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    ₹{formatAmount(targetPlan.price)}
                  </span>
                  <span className="text-gray-400 ml-1 text-xs sm:text-sm">
                    /{targetPlan.interval}
                  </span>
                </div>

                {/* Features */}
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-white">
                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-teal-400 flex-shrink-0" />
                    <span className="font-medium">{targetPlan.creditsPerMonth} credits/month</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-white">
                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-teal-400 flex-shrink-0" />
                    <span className="font-medium">{targetPlan.maxProfiles} profiles</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Difference */}
        <div className="bg-muted/50 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs sm:text-sm font-medium">Price Difference</span>
            <span className={`text-base sm:text-lg font-bold ${isUpgrade ? 'text-primary' : 'text-green-600'}`}>
              {isUpgrade ? '+' : '-'}₹{priceDifferenceFormatted}/{targetPlan.interval}
            </span>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-2 mt-2">
            <span className="text-xs sm:text-sm font-medium">New Billing Amount</span>
            <span className="text-base sm:text-lg font-bold">₹{formatAmount(targetPlan.price)}/{targetPlan.interval}</span>
          </div>
        </div>

        {/* Upgrade Notice - Always immediate */}
        {isUpgrade && (
          <div
            className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 sm:p-4"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start gap-2 sm:gap-3">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="text-xs sm:text-sm">
                <div className="font-medium text-green-800 dark:text-green-500">Immediate Upgrade</div>
                <div className="text-green-700 dark:text-green-400 mt-1">
                  Your plan will be upgraded immediately. You'll be charged a prorated amount for the
                  remaining period, and your next billing will be at the new rate.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Downgrade Notice - Always scheduled for period end */}
        {!isUpgrade && (
          <div
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 sm:p-4"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start gap-2 sm:gap-3">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="text-xs sm:text-sm">
                <div className="font-medium text-blue-800 dark:text-blue-500">Scheduled Downgrade</div>
                <div className="text-blue-700 dark:text-blue-400 mt-1">
                  Your plan will be downgraded on{' '}
                  {formatDate(currentSubscription.subscription.currentPeriodEnd)} at the end of your current
                  billing period. You'll continue to have access to your current plan features until then.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 sm:p-4"
            role="alert"
            aria-live="assertive"
          >
            <div className="flex items-start gap-2 sm:gap-3">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 dark:text-red-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="text-xs sm:text-sm">
                <div className="font-medium text-red-800 dark:text-red-500">Error</div>
                <div className="text-red-700 dark:text-red-400 mt-1">{error}</div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4 border-t border-border" role="group" aria-label="Plan change actions">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={loading}
            fullWidth
            className="min-h-[44px] touch-manipulation"
            aria-label="Cancel plan change"
            aria-disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirm}
            loading={loading}
            disabled={loading}
            fullWidth
            className="min-h-[44px] touch-manipulation"
            aria-label={`Confirm ${changeType.toLowerCase()} to ${targetPlan.displayName}`}
            aria-disabled={loading}
          >
            {loading ? 'Processing...' : `Confirm ${changeType}`}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
