import React, { useState, useEffect, useCallback } from 'react';
import { useRecoilState } from 'recoil';
import { useSearchParams } from 'react-router-dom';
import { subscriptionState } from '../state/atoms';
import { PricingPlans } from '../components/PricingPlans';
import { ManageSubscription } from '../components/ManageSubscription';
import { PlanChangeModal } from '../components/PlanChangeModal';
import { CancelSubscriptionModal } from '../components/CancelSubscriptionModal';
import { Layout } from '../components/layout';
import { useSubscriptionService } from '../hooks/useSubscriptionService';
import { showToast } from '../utils/toast';
import { ManageSubscriptionSkeleton } from '../components/ui/skeletons/ManageSubscriptionSkeleton';
import { Mascot } from '../components/ui/Mascot';
import type {
  CurrentSubscriptionResponse,
  SubscriptionPlan,
} from '../types/subscription';

export const SubscriptionPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [subscription, setSubscription] = useRecoilState(subscriptionState);
  const [currentSubscription, setCurrentSubscription] =
    useState<CurrentSubscriptionResponse | null>(null);
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [showPlanChangeModal, setShowPlanChangeModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'plans' | 'manage'>('plans');

  const {
    getCurrentSubscription,
    getAvailablePlans,
    upgradeSubscription,
    cancelSubscription,
  } = useSubscriptionService();

  // Transform API plan to SubscriptionPlan format
  const transformApiPlan = (apiPlan: any): SubscriptionPlan => {
    return {
      id: apiPlan.planId || apiPlan.id, // Use planId as the primary ID (e.g., "pro_monthly")
      name: apiPlan.name || apiPlan.planId,
      displayName: apiPlan.name,
      price: apiPlan.pricing?.amount || 0, // API returns amount in rupees, not paise
      currency: (apiPlan.pricing?.currency || 'INR') as 'INR' | 'USD',
      interval: (apiPlan.pricing?.interval || 'month') as 'month' | 'year',
      creditsPerMonth: apiPlan.features?.credits?.monthly || 0,
      maxProfiles: apiPlan.features?.businessProfiles?.limit || 1,
      features: [], // Can be populated if needed
      popular: apiPlan.isFeatured || false,
      description: apiPlan.description || '',
      razorpayPlanId: apiPlan.planId || apiPlan.razorpayPlanId || '',
    };
  };

  // Fetch subscription data on mount
  const fetchSubscriptionData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch current subscription and available plans in parallel
      const [subscriptionData, plansData] = await Promise.all([
        getCurrentSubscription(),
        getAvailablePlans(),
      ]);

      setCurrentSubscription(subscriptionData);

      // Transform API plans to SubscriptionPlan format
      const transformedPlans = (plansData as any[]).map(transformApiPlan);
      setAvailablePlans(transformedPlans);

      // Set initial tab based on subscription status and URL params
      const tabParam = searchParams.get('tab');
      if (tabParam === 'plans') {
        setActiveTab('plans');
      } else if (subscriptionData) {
        setActiveTab('manage');
      }

      // Update Recoil subscription state
      if (subscriptionData) {
        setSubscription({
          id: subscriptionData.subscription._id,
          userId: subscriptionData.subscription.userId,
          plan: subscriptionData.plan.tier as
            | 'free'
            | 'basic'
            | 'pro'
            | 'enterprise',
          status: subscriptionData.subscription.status as
            | 'active'
            | 'cancelled'
            | 'expired'
            | 'past_due',
          creditsPerMonth: subscriptionData.plan.features.credits.monthly,
          maxProfiles: subscriptionData.plan.features.businessProfiles.limit,
          features: [], // Can be populated from plan features if needed
          currentPeriodStart: new Date(
            subscriptionData.subscription.currentPeriodStart
          ),
          currentPeriodEnd: new Date(
            subscriptionData.subscription.currentPeriodEnd
          ),
          razorpaySubscriptionId: subscriptionData.subscription._id,
          cancelAtPeriodEnd: subscriptionData.subscription.cancelAtPeriodEnd,
          createdAt: new Date(subscriptionData.subscription.createdAt),
          updatedAt: new Date(subscriptionData.subscription.updatedAt),
        });
      } else {
        // No active subscription - set to null
        setSubscription(null);
      }
    } catch (err) {
      console.error('Failed to fetch subscription data:', err);
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to load subscription data';
      setError(errorMsg);
      showToast.error(errorMsg);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchSubscriptionData();
  }, [fetchSubscriptionData]);

  // Handle plan change button click
  const handlePlanChange = (planId: string) => {
    console.log('handlePlanChange called with planId:', planId); // Should be like "pro_monthly"
    console.log('Available plans:', availablePlans);
    console.log('Current subscription:', currentSubscription);
    setSelectedPlanId(planId); // Store the planId (e.g., "pro_monthly")
    setShowPlanChangeModal(true);
  };

  // Handle cancel button click
  const handleCancelClick = () => {
    setShowCancelModal(true);
  };

  // Handle plan change confirmation
  const handlePlanChangeConfirm = async (immediate: boolean) => {
    if (!selectedPlanId) {
      throw new Error('No plan selected');
    }

    const response = await upgradeSubscription(selectedPlanId, immediate);
    return response;
  };

  // Handle plan change success
  const handlePlanChangeSuccess = async () => {
    setShowPlanChangeModal(false);
    setSelectedPlanId(null);

    // Refresh subscription data
    const refreshToast = showToast.loading('Refreshing subscription data...');
    try {
      await fetchSubscriptionData();
      showToast.dismiss(refreshToast);
    } catch (err) {
      showToast.dismiss(refreshToast);
      showToast.error('Failed to refresh subscription data');
    }
  };

  // Handle cancellation confirmation
  // Note: Cancellation always happens at cycle end
  const handleCancelConfirm = async (reason?: string) => {
    const response = await cancelSubscription(reason);
    return response;
  };

  // Handle cancellation success
  const handleCancelSuccess = async () => {
    setShowCancelModal(false);

    // Refresh subscription data
    const refreshToast = showToast.loading('Refreshing subscription data...');
    try {
      await fetchSubscriptionData();
      showToast.dismiss(refreshToast);
    } catch (err) {
      showToast.dismiss(refreshToast);
      showToast.error('Failed to refresh subscription data');
    }
  };

  // Get target plan for modal
  const getTargetPlan = (): SubscriptionPlan | undefined => {
    if (!selectedPlanId) return undefined;
    const targetPlan = availablePlans.find(plan => plan.id === selectedPlanId);
    console.log('getTargetPlan - selectedPlanId:', selectedPlanId);
    console.log('getTargetPlan - found plan:', targetPlan);
    return targetPlan;
  };

  // Loading state
  if (loading) {
    return (
      <Layout>
        <div className='mx-auto max-w-7xl'>
          {/* Tabs skeleton */}
          <div className='mb-1'>
            <div className='flex gap-4 border-b border-gray-200 dark:border-white/10'>
              <div className='h-12 w-24 animate-pulse rounded bg-muted-foreground/20' />
              <div className='h-12 w-40 animate-pulse rounded bg-muted-foreground/20' />
            </div>
          </div>

          <div className='py-8'>
            <ManageSubscriptionSkeleton />
          </div>
        </div>
      </Layout>
    );
  }

  // Error state
  if (error) {
    return (
      <Layout>
        <div
          className='flex min-h-[60vh] items-center justify-center'
          role='alert'
          aria-live='assertive'
        >
          <div className='max-w-md text-center'>
            <div className='rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-800 dark:bg-red-900/20'>
              <div className='mb-4 flex justify-center'>
                <Mascot size='lg' animate={false} />
              </div>
              <h3
                className='mb-2 text-lg font-semibold text-red-800 dark:text-red-500'
                id='error-title'
              >
                Failed to Load Subscription
              </h3>
              <p
                className='mb-4 text-sm text-red-700 dark:text-red-400'
                id='error-message'
              >
                {error}
              </p>
              <button
                onClick={fetchSubscriptionData}
                className='min-h-[44px] rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700'
                aria-label='Retry loading subscription data'
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className='mx-auto max-w-7xl'>
        {/* Tabs Navigation */}
        {currentSubscription && (
          <div className='mb-1'>
            <div className='flex gap-4 border-b border-gray-200 dark:border-white/10'>
              <button
                onClick={() => setActiveTab('plans')}
                className={`relative px-6 py-3 font-medium transition-all duration-300 ${
                  activeTab === 'plans'
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                All Plans
                {activeTab === 'plans' && (
                  <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-teal-600 to-cyan-600'></div>
                )}
              </button>
              <button
                onClick={() => setActiveTab('manage')}
                className={`relative px-6 py-3 font-medium transition-all duration-300 ${
                  activeTab === 'manage'
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                Manage Subscription
                {activeTab === 'manage' && (
                  <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-teal-600 to-cyan-600'></div>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Content based on active tab */}
        {activeTab === 'plans' ? (
          <PricingPlans
            currentPlanId={
              currentSubscription?.plan.planId || subscription?.plan || 'free'
            }
            showCloseButton={false}
            onPlanSelect={currentSubscription ? handlePlanChange : undefined}
          />
        ) : (
          currentSubscription && (
            <ManageSubscription
              subscription={currentSubscription}
              onCancel={handleCancelClick}
              onUpgrade={() => setActiveTab('plans')}
            />
          )
        )}

        {/* Plan Change Modal */}
        {showPlanChangeModal && currentSubscription && getTargetPlan() && (
          <PlanChangeModal
            currentSubscription={currentSubscription}
            targetPlan={getTargetPlan()!}
            isOpen={showPlanChangeModal}
            onClose={() => {
              setShowPlanChangeModal(false);
              setSelectedPlanId(null);
            }}
            onConfirm={handlePlanChangeConfirm}
            onSuccess={handlePlanChangeSuccess}
          />
        )}

        {/* Cancel Subscription Modal */}
        {showCancelModal && currentSubscription && (
          <CancelSubscriptionModal
            subscription={currentSubscription}
            isOpen={showCancelModal}
            onClose={() => setShowCancelModal(false)}
            onConfirm={handleCancelConfirm}
            onSuccess={handleCancelSuccess}
          />
        )}
      </div>
    </Layout>
  );
};
