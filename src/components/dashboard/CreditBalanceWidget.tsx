import React from 'react';
import { useRecoilValue } from 'recoil';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { creditBalanceState, subscriptionState } from '../../state/atoms';
import { availableCreditsSelector, userPlanSelector } from '../../state/selectors';

interface CreditBalanceWidgetProps {
  onUpgrade?: () => void;
  onViewUsage?: () => void;
}

export const CreditBalanceWidget: React.FC<CreditBalanceWidgetProps> = ({
  onUpgrade,
  onViewUsage,
}) => {
  const creditBalance = useRecoilValue(creditBalanceState);
  const availableCredits = useRecoilValue(availableCreditsSelector);
  const subscription = useRecoilValue(subscriptionState);
  const userPlan = useRecoilValue(userPlanSelector);

  const creditsPerMonth = subscription?.creditsPerMonth || 10; // Default for free plan
  const usagePercentage = creditsPerMonth > 0 ? ((creditsPerMonth - creditBalance) / creditsPerMonth) * 100 : 0;
  const isLowCredits = creditBalance < 10;

  return (
    <Card variant="elevated" className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            Credit Balance
          </span>
          {isLowCredits && (
            <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200 text-xs rounded-full">
              Low Credits
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Credit Balance Display */}
        <div className="text-center">
          <div className="text-3xl font-bold text-foreground mb-1">
            {creditBalance}
          </div>
          <div className="text-sm text-muted-foreground">
            Available Credits
          </div>
          {availableCredits !== creditBalance && (
            <div className="text-xs text-muted-foreground mt-1">
              ({availableCredits} after pending jobs)
            </div>
          )}
        </div>

        {/* Usage Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Monthly Usage</span>
            <span className="text-muted-foreground">
              {creditsPerMonth - creditBalance} / {creditsPerMonth}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                usagePercentage > 80 
                  ? 'bg-gradient-to-r from-orange-500 to-red-500' 
                  : usagePercentage > 60
                  ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                  : 'bg-gradient-to-r from-blue-500 to-purple-500'
              }`}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            />
          </div>
          <div className="text-xs text-muted-foreground text-center">
            {usagePercentage.toFixed(1)}% used this month
          </div>
        </div>

        {/* Plan Information */}
        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium capitalize">{userPlan} Plan</div>
              <div className="text-sm text-muted-foreground">
                {creditsPerMonth} credits/month
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium">
                Resets in {new Date(2024, 1, 1).getDate() - new Date().getDate()} days
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {onViewUsage && (
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={onViewUsage}
            >
              View Usage
            </Button>
          )}
          {userPlan === 'free' && onUpgrade && (
            <Button 
              variant="primary" 
              size="sm" 
              className="flex-1"
              onClick={onUpgrade}
            >
              Upgrade Plan
            </Button>
          )}
        </div>

        {/* Low Credits Warning */}
        {isLowCredits && (
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <svg className="w-4 h-4 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div>
                <div className="text-sm font-medium text-orange-800 dark:text-orange-200">
                  Running low on credits
                </div>
                <div className="text-xs text-orange-700 dark:text-orange-300 mt-1">
                  Consider upgrading your plan to avoid interruptions
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};