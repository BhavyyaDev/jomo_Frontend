import React, { useState } from 'react';
import type { SubscriptionPlan } from '../types';
import { useSubscriptionService } from '../hooks/useSubscriptionService';
import { useAuth } from '../contexts/AuthProvider';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Spinner } from './ui/Spinner';
import { showToast } from '../utils/toast';

interface SubscriptionPlansProps {
  currentPlan: string;
  plans: SubscriptionPlan[];
  onPlanSelected: () => void;
}

export const SubscriptionPlans: React.FC<SubscriptionPlansProps> = ({
  currentPlan,
  plans,
  onPlanSelected,
}) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    createSubscription,
    verifyPayment,
    openRazorpayCheckout,
    razorpayLoaded,
  } = useSubscriptionService();
  const { user } = useAuth();

  const handlePlanSelect = async (plan: SubscriptionPlan) => {
    if (plan.name === currentPlan) return;

    // Check if Razorpay is loaded
    if (!razorpayLoaded) {
      const errorMsg =
        'Payment system is loading. Please try again in a moment.';
      setError(errorMsg);
      showToast.warning(errorMsg);
      return;
    }

    try {
      setLoading(plan.id);
      setError(null);
      setSuccessMessage(null);

      // Show loading toast
      const loadingToast = showToast.loading('Creating subscription...');

      // Step 1: Create subscription via API
      const subscriptionResponse = await createSubscription(plan.id, {
        customerNotify: true,
        notes: {
          plan_name: plan.displayName,
          user_id: user?.id,
        },
      });

      if (!subscriptionResponse.success) {
        throw new Error(
          subscriptionResponse.message || 'Failed to create subscription'
        );
      }

      // Dismiss loading toast
      showToast.dismiss(loadingToast);
      showToast.info('Opening payment gateway...');

      // Step 2: Open Razorpay checkout popup
      const subscriptionData = {
        subscriptionId:
          subscriptionResponse.subscription.razorpaySubscriptionId,
        planName: plan.displayName,
        planDescription: plan.description,
        amount: subscriptionResponse.subscription.billing.amount,
        currency: subscriptionResponse.subscription.billing.currency,
      };

      const userInfo = {
        name: user?.name,
        email: user?.email,
        contact: undefined, // Add if available in user object
      };

      openRazorpayCheckout(
        subscriptionData,
        userInfo,
        // Success handler
        async paymentResponse => {
          try {
            const verifyingToast = showToast.loading('Verifying payment...');

            // Step 3: Verify payment signature
            const verificationResult = await verifyPayment({
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_subscription_id:
                paymentResponse.razorpay_subscription_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            showToast.dismiss(verifyingToast);

            if (verificationResult.verified) {
              const successMsg =
                'Subscription activated successfully! Redirecting...';
              setSuccessMessage(successMsg);
              showToast.success(successMsg);
              setLoading(null);

              // Call parent callback to refresh subscription data
              setTimeout(() => {
                onPlanSelected();
              }, 1500);
            } else {
              throw new Error(
                'Payment verification failed. Please contact support.'
              );
            }
          } catch (err) {
            console.error('Payment verification error:', err);
            const errorMsg =
              err instanceof Error
                ? err.message
                : 'Payment verification failed. Please contact support with your payment details.';
            setError(errorMsg);
            showToast.error(errorMsg);
            setLoading(null);
          }
        },
        // Failure handler
        error => {
          console.error('Payment failed:', error);
          const errorMsg =
            error?.description ||
            'Payment failed. Please try again or contact support.';
          setError(errorMsg);
          showToast.error(errorMsg);
          setLoading(null);
        },
        // Dismiss handler
        () => {
          console.log('Payment cancelled by user');
          const infoMsg =
            'Payment was cancelled. You can try again when ready.';
          setError(infoMsg);
          showToast.info(infoMsg);
          setLoading(null);
        }
      );
    } catch (err) {
      console.error('Subscription creation error:', err);
      const errorMsg =
        err instanceof Error
          ? err.message
          : 'Failed to initiate subscription. Please try again.';
      setError(errorMsg);
      showToast.error(errorMsg);
      setLoading(null);
    }
  };

  return (
    <div className='space-y-6'>
      {/* Success Message */}
      {successMessage && (
        <div
          className='rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20'
          role='alert'
          aria-live='polite'
        >
          <div className='flex items-center'>
            <svg
              className='mr-2 h-5 w-5 text-green-600 dark:text-green-400'
              fill='currentColor'
              viewBox='0 0 20 20'
              aria-hidden='true'
            >
              <path
                fillRule='evenodd'
                d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                clipRule='evenodd'
              />
            </svg>
            <p className='text-green-600 dark:text-green-400'>
              {successMessage}
            </p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          className='rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20'
          role='alert'
          aria-live='assertive'
        >
          <div className='flex items-start'>
            <svg
              className='mr-2 mt-0.5 h-5 w-5 flex-shrink-0 text-red-600 dark:text-red-400'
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
            <p className='text-red-600 dark:text-red-400'>{error}</p>
          </div>
        </div>
      )}

      {/* Razorpay Loading Notice */}
      {!razorpayLoaded && (
        <div
          className='rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20'
          role='status'
          aria-live='polite'
        >
          <div className='flex items-center'>
            <Spinner size='sm' className='mr-2' aria-hidden='true' />
            <p className='text-blue-600 dark:text-blue-400'>
              Loading payment system...
            </p>
          </div>
        </div>
      )}

      <div
        className='grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3'
        role='list'
        aria-label='Available subscription plans'
      >
        {plans.map(plan => {
          const isCurrentPlan = plan.name === currentPlan;
          const isPopular = plan.popular;

          return (
            <Card
              key={plan.id}
              className={`relative p-4 sm:p-6 ${
                isCurrentPlan
                  ? 'bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-900/20'
                  : isPopular
                    ? 'ring-2 ring-green-500'
                    : ''
              }`}
              role='listitem'
              aria-label={`${plan.displayName} plan${isCurrentPlan ? ' - Current plan' : ''}${isPopular ? ' - Most popular' : ''}`}
            >
              {isPopular && (
                <div className='absolute -top-3 left-1/2 z-10 -translate-x-1/2 transform'>
                  <span
                    className='whitespace-nowrap rounded-full bg-green-500 px-2 py-1 text-xs font-medium text-white sm:px-3'
                    aria-label='Most popular plan'
                  >
                    Most Popular
                  </span>
                </div>
              )}

              {isCurrentPlan && (
                <div className='absolute -top-3 right-2 z-10 sm:right-4'>
                  <span
                    className='whitespace-nowrap rounded-full bg-blue-500 px-2 py-1 text-xs font-medium text-white sm:px-3'
                    aria-label='Your current plan'
                  >
                    Current Plan
                  </span>
                </div>
              )}

              <div className='mb-4 text-center sm:mb-6'>
                <h3
                  className='mb-2 text-lg font-semibold sm:text-xl'
                  id={`plan-${plan.id}-name`}
                >
                  {plan.displayName}
                </h3>
                <div className='mb-2'>
                  <span className='text-2xl font-bold sm:text-3xl'>
                    ₹{plan.price}
                  </span>
                  <span className='text-sm text-gray-500 dark:text-gray-400 sm:text-base'>
                    /{plan.interval}
                  </span>
                </div>
                <p className='px-2 text-xs text-gray-600 dark:text-gray-400 sm:text-sm'>
                  {plan.description}
                </p>
              </div>

              <div className='mb-4 space-y-2 sm:mb-6 sm:space-y-3'>
                <div className='flex items-center justify-between'>
                  <span className='text-xs sm:text-sm'>Credits per month</span>
                  <span className='text-sm font-medium sm:text-base'>
                    {plan.creditsPerMonth}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-xs sm:text-sm'>Max profiles</span>
                  <span className='text-sm font-medium sm:text-base'>
                    {plan.maxProfiles}
                  </span>
                </div>
              </div>

              <div className='mb-4 sm:mb-6'>
                <h4
                  className='mb-2 text-xs font-medium sm:text-sm'
                  id={`plan-${plan.id}-features`}
                >
                  Features:
                </h4>
                <ul
                  className='space-y-1 sm:space-y-2'
                  aria-labelledby={`plan-${plan.id}-features`}
                >
                  {plan.features.map((feature, index) => (
                    <li
                      key={index}
                      className='flex items-start text-xs sm:text-sm'
                    >
                      <svg
                        className='mr-2 mt-0.5 h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4'
                        fill='currentColor'
                        viewBox='0 0 20 20'
                        aria-hidden='true'
                      >
                        <path
                          fillRule='evenodd'
                          d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
                          clipRule='evenodd'
                        />
                      </svg>
                      <span className='flex-1'>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={
                  isCurrentPlan ? 'outline' : isPopular ? 'primary' : 'outline'
                }
                fullWidth
                onClick={() => handlePlanSelect(plan)}
                disabled={isCurrentPlan || loading !== null || !razorpayLoaded}
                loading={loading === plan.id}
                className='min-h-[44px] touch-manipulation'
                aria-label={`${isCurrentPlan ? 'Current plan' : !razorpayLoaded ? 'Loading payment system' : currentPlan === 'free' ? `Subscribe to ${plan.displayName}` : `Switch to ${plan.displayName}`}`}
                aria-describedby={`plan-${plan.id}-name`}
                aria-disabled={
                  isCurrentPlan || loading !== null || !razorpayLoaded
                }
              >
                {loading === plan.id ? (
                  <Spinner size='sm' aria-label='Processing subscription' />
                ) : isCurrentPlan ? (
                  'Current Plan'
                ) : !razorpayLoaded ? (
                  'Loading...'
                ) : currentPlan === 'free' ? (
                  'Subscribe Now'
                ) : (
                  'Switch Plan'
                )}
              </Button>
            </Card>
          );
        })}
      </div>

      <div className='px-4 text-center text-xs text-gray-600 dark:text-gray-400 sm:text-sm'>
        <p>All plans include secure payment processing and 24/7 support.</p>
        <p className='mt-1'>You can cancel or change your plan at any time.</p>
      </div>
    </div>
  );
};
