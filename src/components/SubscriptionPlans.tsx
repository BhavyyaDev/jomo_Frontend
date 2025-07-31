import React, { useState } from 'react';
import type { SubscriptionPlan, ProrationPreview, RazorpayResponse } from '../types';
import { subscriptionService } from '../services';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Spinner } from './ui/Spinner';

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
  const [prorationPreview, setProrationPreview] = useState<ProrationPreview | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const handlePlanSelect = async (plan: SubscriptionPlan) => {
    if (plan.name === currentPlan) return;

    try {
      setLoading(plan.id);
      setError(null);

      // Get proration preview for upgrades/downgrades
      if (currentPlan !== 'free') {
        const preview = await subscriptionService.getProrationPreview(plan.id);
        setProrationPreview(preview);
        setSelectedPlanId(plan.id);
        return;
      }

      // For free to paid upgrades, proceed directly to payment
      await initiatePayment(plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select plan');
    } finally {
      setLoading(null);
    }
  };

  const initiatePayment = async (plan: SubscriptionPlan) => {
    try {
      setLoading(plan.id);

      // Create Razorpay order
      const { amount, currency } = await subscriptionService.createRazorpayOrder(plan.id);

      // Open Razorpay checkout
      await subscriptionService.openRazorpayCheckout({
        key: process.env.VITE_RAZORPAY_KEY_ID || '',
        amount: amount,
        currency: currency,
        name: 'Jomobit',
        description: `${plan.displayName} Subscription`,
        handler: async (response: RazorpayResponse) => {
          try {
            const result = await subscriptionService.verifyRazorpayPayment(response);
            if (result.success) {
              onPlanSelected();
            } else {
              setError('Payment verification failed');
            }
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Payment verification failed');
          }
        },
        prefill: {
          name: 'User Name', // Get from user context
          email: 'user@example.com', // Get from user context
        },
        theme: {
          color: '#3B82F6',
        },
        modal: {
          ondismiss: () => {
            setLoading(null);
          },
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initiate payment');
      setLoading(null);
    }
  };

  const confirmPlanChange = async () => {
    if (!selectedPlanId) return;

    const plan = plans.find(p => p.id === selectedPlanId);
    if (!plan) return;

    await initiatePayment(plan);
    setProrationPreview(null);
    setSelectedPlanId(null);
  };

  const cancelPlanChange = () => {
    setProrationPreview(null);
    setSelectedPlanId(null);
    setLoading(null);
  };

  if (prorationPreview && selectedPlanId) {
    const selectedPlan = plans.find(p => p.id === selectedPlanId);
    
    return (
      <div className="max-w-md mx-auto">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Confirm Plan Change</h3>
          
          <div className="space-y-3 mb-6">
            <div className="flex justify-between">
              <span>New Plan:</span>
              <span className="font-medium">{selectedPlan?.displayName}</span>
            </div>
            
            {prorationPreview.immediateCharge > 0 && (
              <div className="flex justify-between">
                <span>Immediate Charge:</span>
                <span className="font-medium">₹{prorationPreview.immediateCharge}</span>
              </div>
            )}
            
            <div className="flex justify-between">
              <span>Next Billing Amount:</span>
              <span className="font-medium">₹{prorationPreview.nextBillingAmount}</span>
            </div>
            
            <div className="flex justify-between">
              <span>Next Billing Date:</span>
              <span className="font-medium">
                {new Date(prorationPreview.nextBillingDate).toLocaleDateString()}
              </span>
            </div>
            
            {prorationPreview.creditsAdjustment !== 0 && (
              <div className="flex justify-between">
                <span>Credits Adjustment:</span>
                <span className={`font-medium ${prorationPreview.creditsAdjustment > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {prorationPreview.creditsAdjustment > 0 ? '+' : ''}{prorationPreview.creditsAdjustment}
                </span>
              </div>
            )}
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            {prorationPreview.description}
          </p>
          
          <div className="flex space-x-3">
            <Button
              variant="primary"
              onClick={confirmPlanChange}
              loading={loading === selectedPlanId}
              fullWidth
            >
              Confirm Change
            </Button>
            <Button
              variant="outline"
              onClick={cancelPlanChange}
              fullWidth
            >
              Cancel
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrentPlan = plan.name === currentPlan;
          const isPopular = plan.popular;

          return (
            <Card
              key={plan.id}
              className={`relative p-6 ${
                isCurrentPlan
                  ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : isPopular
                  ? 'ring-2 ring-green-500'
                  : ''
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              {isCurrentPlan && (
                <div className="absolute -top-3 right-4">
                  <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                    Current Plan
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold mb-2">{plan.displayName}</h3>
                <div className="mb-2">
                  <span className="text-3xl font-bold">₹{plan.price}</span>
                  <span className="text-gray-500 dark:text-gray-400">/{plan.interval}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {plan.description}
                </p>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-sm">Credits per month</span>
                  <span className="font-medium">{plan.creditsPerMonth}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Max profiles</span>
                  <span className="font-medium">{plan.maxProfiles}</span>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-medium mb-2 text-sm">Features:</h4>
                <ul className="space-y-1">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-sm">
                      <svg className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={isCurrentPlan ? 'outline' : isPopular ? 'primary' : 'outline'}
                fullWidth
                onClick={() => handlePlanSelect(plan)}
                disabled={isCurrentPlan || loading === plan.id}
                loading={loading === plan.id}
              >
                {loading === plan.id ? (
                  <Spinner size="sm" />
                ) : isCurrentPlan ? (
                  'Current Plan'
                ) : currentPlan === 'free' ? (
                  'Upgrade Now'
                ) : (
                  'Switch Plan'
                )}
              </Button>
            </Card>
          );
        })}
      </div>

      <div className="text-center text-sm text-gray-600 dark:text-gray-400">
        <p>All plans include secure payment processing and 24/7 support.</p>
        <p className="mt-1">You can cancel or change your plan at any time.</p>
      </div>
    </div>
  );
};