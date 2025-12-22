import React, { useState } from 'react';
import type {
  CurrentSubscriptionResponse,
  CancelResponse,
} from '../types/subscription';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { showToast } from '../utils/toast';

export interface CancelSubscriptionModalProps {
  subscription: CurrentSubscriptionResponse;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<CancelResponse>;
  onSuccess?: (response: CancelResponse) => void;
}

/**
 * CancelSubscriptionModal Component
 *
 * Displays a confirmation modal for subscription cancellation.
 * Note: Cancellation always happens at the end of the billing period (cancel_at_cycle_end: true).
 *
 * @example
 * ```tsx
 * import { CancelSubscriptionModal } from './components';
 * import { useSubscriptionService } from './hooks/useSubscriptionService';
 *
 * function SubscriptionPage() {
 *   const [showCancelModal, setShowCancelModal] = useState(false);
 *   const { cancelSubscription, getCurrentSubscription } = useSubscriptionService();
 *   const [subscription, setSubscription] = useState(null);
 *
 *   const handleCancelConfirm = async (reason?: string) => {
 *     return await cancelSubscription(reason);
 *   };
 *
 *   const handleCancelSuccess = (response) => {
 *     toast.success('Subscription will be cancelled at period end');
 *     getCurrentSubscription().then(setSubscription);
 *   };
 *
 *   return (
 *     <>
 *       <button onClick={() => setShowCancelModal(true)}>Cancel Subscription</button>
 *
 *       {subscription && (
 *         <CancelSubscriptionModal
 *           subscription={subscription}
 *           isOpen={showCancelModal}
 *           onClose={() => setShowCancelModal(false)}
 *           onConfirm={handleCancelConfirm}
 *           onSuccess={handleCancelSuccess}
 *         />
 *       )}
 *     </>
 *   );
 * }
 * ```
 */
export const CancelSubscriptionModal: React.FC<
  CancelSubscriptionModalProps
> = ({ subscription, isOpen, onClose, onConfirm, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [customReason, setCustomReason] = useState('');

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Format amount in rupees
  const formatAmount = (amountInRupees: number): string => {
    return amountInRupees.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Predefined cancellation reasons
  const cancellationReasons = [
    { value: 'too_expensive', label: 'Too expensive' },
    { value: 'not_using', label: 'Not using the service enough' },
    { value: 'missing_features', label: 'Missing features I need' },
    { value: 'switching_service', label: 'Switching to another service' },
    { value: 'technical_issues', label: 'Experiencing technical issues' },
    { value: 'temporary_pause', label: 'Taking a temporary break' },
    { value: 'other', label: 'Other (please specify)' },
  ];

  // Get the final reason to send to API
  const getFinalReason = (): string | undefined => {
    if (!selectedReason) return undefined;
    if (selectedReason === 'other') {
      return customReason.trim() || 'other';
    }
    return selectedReason;
  };

  // Handle confirmation
  const handleConfirm = async () => {
    setLoading(true);
    setError(null);

    const loadingToast = showToast.loading('Scheduling cancellation...');

    try {
      const finalReason = getFinalReason();
      const response = await onConfirm(finalReason);

      showToast.dismiss(loadingToast);

      // Show success message
      if (response.success) {
        showToast.success(
          `Subscription will be cancelled on ${formatDate(subscription.subscription.currentPeriodEnd)}. You'll retain access until then.`
        );
        onSuccess?.(response);
        onClose();
      } else {
        const errorMsg = response.message || 'Failed to cancel subscription';
        setError(errorMsg);
        showToast.error(errorMsg);
      }
    } catch (err: any) {
      console.error('Cancellation error:', err);
      showToast.dismiss(loadingToast);
      const errorMsg =
        err.message || 'An error occurred while cancelling your subscription';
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
      setSelectedReason('');
      setCustomReason('');
      onClose();
    }
  };

  const periodEndDate = formatDate(subscription.subscription.currentPeriodEnd);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title='Cancel Subscription'
      size='lg'
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
      aria-labelledby='cancel-subscription-modal-title'
      aria-describedby='cancel-subscription-modal-description'
    >
      <div className='space-y-6'>
        <div id='cancel-subscription-modal-description' className='sr-only'>
          Choose how to cancel your {subscription.plan.name} subscription and
          provide optional feedback
        </div>

        {/* Current Subscription Info */}
        <div
          className='rounded-lg bg-muted/50 p-3 sm:p-4'
          role='region'
          aria-label='Current subscription information'
        >
          <div className='space-y-2'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <span className='text-xs font-medium text-muted-foreground sm:text-sm'>
                Current Plan
              </span>
              <span className='text-base font-semibold sm:text-lg'>
                {subscription.plan.name}
              </span>
            </div>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <span className='text-xs font-medium text-muted-foreground sm:text-sm'>
                Billing Amount
              </span>
              <span className='text-base font-semibold sm:text-lg'>
                ₹{formatAmount(subscription.subscription.billing.amount)}/
                {subscription.subscription.billing.interval}
              </span>
            </div>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <span className='text-xs font-medium text-muted-foreground sm:text-sm'>
                Current Period Ends
              </span>
              <span className='text-xs sm:text-sm'>{periodEndDate}</span>
            </div>
          </div>
        </div>

        {/* Cancellation Information */}
        <div
          className='rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20 sm:p-4'
          role='alert'
          aria-live='polite'
        >
          <div className='flex items-start gap-2 sm:gap-3'>
            <svg
              className='mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600 dark:text-blue-500 sm:h-5 sm:w-5'
              fill='currentColor'
              viewBox='0 0 20 20'
              aria-hidden='true'
            >
              <path
                fillRule='evenodd'
                d='M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z'
                clipRule='evenodd'
              />
            </svg>
            <div className='text-xs sm:text-sm'>
              <div className='font-medium text-blue-800 dark:text-blue-500'>
                Cancellation at Period End
              </div>
              <div className='mt-1 text-blue-700 dark:text-blue-400'>
                Your subscription will be cancelled on{' '}
                <strong>{periodEndDate}</strong>. You'll continue to have full
                access to all features and credits until then. No refund will be
                issued, but you won't be charged again.
              </div>
            </div>
          </div>
        </div>

        {/* What Happens Next */}
        <div
          className='rounded-lg bg-muted/50 p-3 sm:p-4'
          role='region'
          aria-label='What happens after cancellation'
        >
          <div className='text-xs sm:text-sm'>
            <div className='mb-2 font-medium'>
              What happens after {periodEndDate}:
            </div>
            <ul className='space-y-1.5 text-muted-foreground'>
              <li className='flex items-start gap-2'>
                <span className='mt-0.5 text-primary'>•</span>
                <span>
                  Your subscription will end and you won't be charged again
                </span>
              </li>
              <li className='flex items-start gap-2'>
                <span className='mt-0.5 text-primary'>•</span>
                <span>Access to premium features will be revoked</span>
              </li>
              <li className='flex items-start gap-2'>
                <span className='mt-0.5 text-primary'>•</span>
                <span>Any remaining credits will be forfeited</span>
              </li>
              <li className='flex items-start gap-2'>
                <span className='mt-0.5 text-primary'>•</span>
                <span>Your account will revert to the free plan</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Cancellation Reason Selection */}
        <div className='space-y-3'>
          <label className='text-xs font-medium sm:text-sm'>
            Why are you cancelling? (optional)
          </label>
          <p className='text-xs text-muted-foreground'>
            Help us improve by sharing your reason for cancelling
          </p>

          <div
            className='space-y-2'
            role='radiogroup'
            aria-label='Cancellation reasons'
          >
            {cancellationReasons.map(reasonOption => (
              <div
                key={reasonOption.value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3 transition-all ${
                  selectedReason === reasonOption.value
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:bg-muted/30'
                } `}
                onClick={() =>
                  !loading && setSelectedReason(reasonOption.value)
                }
              >
                <input
                  type='radio'
                  id={`reason-${reasonOption.value}`}
                  name='cancellation-reason'
                  value={reasonOption.value}
                  checked={selectedReason === reasonOption.value}
                  onChange={e => setSelectedReason(e.target.value)}
                  disabled={loading}
                  className='mt-0.5 h-4 w-4 flex-shrink-0 border-gray-300 text-primary focus:ring-2 focus:ring-primary'
                />
                <label
                  htmlFor={`reason-${reasonOption.value}`}
                  className='flex-1 cursor-pointer text-xs sm:text-sm'
                >
                  {reasonOption.label}
                </label>
              </div>
            ))}
          </div>

          {/* Custom reason textarea - only show when "Other" is selected */}
          {selectedReason === 'other' && (
            <div className='animate-fade-in space-y-2'>
              <label
                htmlFor='custom-reason'
                className='text-xs font-medium sm:text-sm'
              >
                Please specify your reason
              </label>
              <textarea
                id='custom-reason'
                value={customReason}
                onChange={e => setCustomReason(e.target.value)}
                disabled={loading}
                placeholder="Tell us more about why you're cancelling..."
                rows={3}
                className='w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50'
                maxLength={500}
                aria-describedby='custom-reason-char-count'
              />
              <div
                id='custom-reason-char-count'
                className='text-right text-xs text-muted-foreground'
                aria-live='polite'
              >
                {customReason.length}/500 characters
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div
            className='rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20 sm:p-4'
            role='alert'
            aria-live='assertive'
          >
            <div className='flex items-start gap-2 sm:gap-3'>
              <svg
                className='mt-0.5 h-4 w-4 flex-shrink-0 text-red-600 dark:text-red-500 sm:h-5 sm:w-5'
                fill='currentColor'
                viewBox='0 0 20 20'
                aria-hidden='true'
              >
                <path
                  fillRule='evenodd'
                  d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z'
                  clipRule='evenodd'
                />
              </svg>
              <div className='text-xs sm:text-sm'>
                <div className='font-medium text-red-800 dark:text-red-500'>
                  Error
                </div>
                <div className='mt-1 text-red-700 dark:text-red-400'>
                  {error}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div
          className='flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row'
          role='group'
          aria-label='Cancellation actions'
        >
          <Button
            variant='outline'
            onClick={handleClose}
            disabled={loading}
            fullWidth
            className='min-h-[44px] touch-manipulation'
            aria-label='Keep subscription and close dialog'
            aria-disabled={loading}
          >
            Keep Subscription
          </Button>
          <Button
            variant='danger'
            onClick={handleConfirm}
            loading={loading}
            disabled={loading}
            fullWidth
            className='min-h-[44px] touch-manipulation'
            aria-label='Confirm cancellation at period end'
            aria-disabled={loading}
          >
            {loading ? 'Processing...' : `Confirm Cancellation`}
          </Button>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </Modal>
  );
};
