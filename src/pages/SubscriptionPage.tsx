import React, { useState, useEffect } from 'react';
import { useRecoilState } from 'recoil';
import { subscriptionState, creditBalanceState } from '../state/atoms';
import { subscriptionService } from '../services';
import type { SubscriptionPlan, UsageAnalytics } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { Modal } from '../components/ui/Modal';
import { SubscriptionPlans } from '../components/SubscriptionPlans';
import { BillingHistory } from '../components/BillingHistory';
import { CreditUsageChart } from '../components/CreditUsageChart';
import { PaymentMethods } from '../components/PaymentMethods';
import { Layout } from '../components/layout';

export const SubscriptionPage: React.FC = () => {
  const [subscription, setSubscription] = useRecoilState(subscriptionState);
  const [creditBalance, setCreditBalance] = useRecoilState(creditBalanceState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usageAnalytics, setUsageAnalytics] = useState<UsageAnalytics | null>(null);
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>([]);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [showPaymentMethodsModal, setShowPaymentMethodsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'billing' | 'usage'>('overview');
  const [demoMode, setDemoMode] = useState<'pro' | 'free'>('pro');

  useEffect(() => {
    loadSubscriptionData();
  }, [demoMode]);

  const loadSubscriptionData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        currentSubscription,
        balance,
        analytics,
        plans,
      ] = await Promise.all([
        demoMode === 'pro' ? subscriptionService.getCurrentSubscription() : Promise.resolve(null),
        subscriptionService.getCreditBalance(),
        subscriptionService.getUsageAnalytics('current'),
        subscriptionService.getAvailablePlans(),
      ]);

      setSubscription(currentSubscription);
      setCreditBalance(balance);
      setUsageAnalytics(analytics);
      setAvailablePlans(plans);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!subscription || !window.confirm('Are you sure you want to cancel your subscription?')) {
      return;
    }

    try {
      await subscriptionService.cancelSubscription();
      await loadSubscriptionData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel subscription');
    }
  };

  const handleReactivateSubscription = async () => {
    if (!subscription) return;

    try {
      const reactivatedSubscription = await subscriptionService.reactivateSubscription();
      setSubscription(reactivatedSubscription);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reactivate subscription');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card className="p-6 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadSubscriptionData}>Try Again</Button>
        </Card>
      </div>
    );
  }

  const currentPlan = availablePlans.find(plan => plan.name === subscription?.plan);
  const isFreePlan = !subscription || subscription.plan === 'free';
  const isCancelled = subscription?.cancelAtPeriodEnd;

  return (
    <Layout>
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Subscription & Billing
            </h1>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 text-xs font-medium rounded-full">
                Demo Mode
              </span>
              <div className="flex items-center space-x-1 text-xs">
                <button
                  onClick={() => {
                    setDemoMode('free');
                    loadSubscriptionData();
                  }}
                  className={`px-2 py-1 rounded ${
                    demoMode === 'free'
                      ? 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  Free
                </button>
                <button
                  onClick={() => {
                    setDemoMode('pro');
                    loadSubscriptionData();
                  }}
                  className={`px-2 py-1 rounded ${
                    demoMode === 'pro'
                      ? 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  Pro
                </button>
              </div>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your subscription, credits, and billing information
          </p>
        </div>
        {!isFreePlan && (
          <Button
            variant="primary"
            onClick={() => setShowUpgradeModal(true)}
          >
            Upgrade Plan
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'billing', label: 'Billing History' },
            { id: 'usage', label: 'Usage Analytics' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Plan */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Current Plan</h2>
                {isCancelled && (
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                    Cancelling
                  </span>
                )}
              </div>

              {isFreePlan ? (
                <div className="text-center py-8">
                  <h3 className="text-lg font-medium mb-2">Free Plan</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    You're currently on the free plan with limited features
                  </p>
                  <Button
                    variant="primary"
                    onClick={() => setShowUpgradeModal(true)}
                  >
                    Upgrade to Pro
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-medium capitalize">
                        {subscription?.plan} Plan
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        {currentPlan?.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">
                        ₹{currentPlan?.price}
                        <span className="text-sm font-normal text-gray-500">
                          /{currentPlan?.interval}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Credits per month</p>
                      <p className="text-lg font-semibold">{subscription?.creditsPerMonth}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Max profiles</p>
                      <p className="text-lg font-semibold">{subscription?.maxProfiles}</p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="font-medium mb-2">Features included:</h4>
                    <ul className="space-y-1">
                      {subscription?.features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm">
                          <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      variant="primary"
                      onClick={() => setShowUpgradeModal(true)}
                    >
                      Change Plan
                    </Button>
                    {!isCancelled ? (
                      <Button
                        variant="outline"
                        onClick={handleCancelSubscription}
                      >
                        Cancel Subscription
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        onClick={handleReactivateSubscription}
                      >
                        Reactivate
                      </Button>
                    )}
                  </div>

                  {subscription && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>Current period:</span>
                        <span>
                          {new Date(subscription.currentPeriodStart).toLocaleDateString()} - {' '}
                          {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                        </span>
                      </div>
                      {isCancelled && (
                        <div className="flex justify-between text-sm text-yellow-600 dark:text-yellow-400 mt-1">
                          <span>Cancels on:</span>
                          <span>{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Credit Balance */}
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Credit Balance</h2>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {creditBalance}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Credits available
                </p>
                {usageAnalytics && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    <p>Used this month: {usageAnalytics.creditsUsed}</p>
                    <p>Generations: {usageAnalytics.generationsCount}</p>
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setShowBillingModal(true)}
                >
                  View Billing History
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setShowPaymentMethodsModal(true)}
                >
                  Payment Methods
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Billing History Tab */}
      {activeTab === 'billing' && (
        <BillingHistory />
      )}

      {/* Usage Analytics Tab */}
      {activeTab === 'usage' && usageAnalytics && (
        <CreditUsageChart analytics={usageAnalytics} />
      )}

      {/* Modals */}
      <Modal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="Choose Your Plan"
        size="xl"
      >
        <SubscriptionPlans
          currentPlan={subscription?.plan || 'free'}
          plans={availablePlans}
          onPlanSelected={() => {
            setShowUpgradeModal(false);
            loadSubscriptionData();
          }}
        />
      </Modal>

      <Modal
        isOpen={showBillingModal}
        onClose={() => setShowBillingModal(false)}
        title="Billing History"
        size="lg"
      >
        <BillingHistory />
      </Modal>

      <Modal
        isOpen={showPaymentMethodsModal}
        onClose={() => setShowPaymentMethodsModal(false)}
        title="Payment Methods"
        size="md"
      >
        <PaymentMethods />
      </Modal>
    </div>
    </Layout>
  );
};