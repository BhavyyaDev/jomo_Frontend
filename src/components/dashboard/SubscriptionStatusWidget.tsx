import React from 'react';
import { useRecoilValue } from 'recoil';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { subscriptionState } from '../../state/atoms';
import { userPlanSelector, daysUntilRenewalSelector, subscriptionStatusSelector } from '../../state/selectors';

interface SubscriptionStatusWidgetProps {
  onUpgrade?: () => void;
  onManageSubscription?: () => void;
  onViewBilling?: () => void;
}

export const SubscriptionStatusWidget: React.FC<SubscriptionStatusWidgetProps> = ({
  onUpgrade,
  onManageSubscription,
  onViewBilling,
}) => {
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
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
          </svg>
        );
      case 'pro':
        return (
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        );
      case 'enterprise':
        return (
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 text-xs rounded-full">
            Active
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200 text-xs rounded-full">
            Cancelled
          </span>
        );
      case 'expired':
        return (
          <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 text-xs rounded-full">
            Expired
          </span>
        );
      case 'past_due':
        return (
          <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 text-xs rounded-full">
            Past Due
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-200 text-xs rounded-full">
            Free
          </span>
        );
    }
  };

  return (
    <Card variant="elevated" className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <div className={`w-8 h-8 bg-gradient-to-br ${getPlanColor(userPlan)} rounded-lg flex items-center justify-center`}>
              {getPlanIcon(userPlan)}
            </div>
            Subscription
          </span>
          {getStatusBadge(subscriptionStatus)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Plan Information */}
        <div className="text-center">
          <div className="text-2xl font-bold capitalize text-foreground mb-1">
            {userPlan} Plan
          </div>
          {subscription && (
            <div className="text-sm text-muted-foreground">
              ₹{subscription.plan === 'pro' ? '999' : subscription.plan === 'enterprise' ? '2999' : '0'}/month
            </div>
          )}
        </div>

        {/* Plan Features */}
        <div className="space-y-2">
          <div className="text-sm font-medium">Plan Features:</div>
          <div className="space-y-1">
            {subscription?.features.slice(0, 4).map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                <svg className="w-3 h-3 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>{feature}</span>
              </div>
            )) || (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <svg className="w-3 h-3 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Basic templates</span>
              </div>
            )}
          </div>
        </div>

        {/* Renewal Information */}
        {subscription && daysUntilRenewal !== null && (
          <div className="bg-muted/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Next Billing</div>
                <div className="text-xs text-muted-foreground">
                  {daysUntilRenewal > 0 
                    ? `${daysUntilRenewal} days remaining`
                    : 'Renews today'
                  }
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">
                  {subscription.currentPeriodEnd.toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cancellation Notice */}
        {subscription?.cancelAtPeriodEnd && (
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <svg className="w-4 h-4 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div>
                <div className="text-sm font-medium text-orange-800 dark:text-orange-200">
                  Subscription Cancelled
                </div>
                <div className="text-xs text-orange-700 dark:text-orange-300 mt-1">
                  Your subscription will end on {subscription.currentPeriodEnd.toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          {userPlan === 'free' && onUpgrade && (
            <Button 
              variant="primary" 
              size="sm" 
              fullWidth
              onClick={onUpgrade}
            >
              Upgrade Plan
            </Button>
          )}
          
          {subscription && (
            <div className="flex gap-2">
              {onManageSubscription && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={onManageSubscription}
                >
                  Manage
                </Button>
              )}
              {onViewBilling && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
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
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3">
            <div className="text-sm font-medium text-purple-900 dark:text-purple-100 mb-1">
              🚀 Unlock More Features
            </div>
            <div className="text-xs text-purple-800 dark:text-purple-200">
              Upgrade to Pro for unlimited credits, advanced templates, and priority support
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};