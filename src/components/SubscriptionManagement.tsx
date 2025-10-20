import React, { useState } from 'react';
import type { CurrentSubscriptionResponse, SubscriptionPlan } from '../types/subscription';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { Check, Crown, Zap, Sparkles, Calendar, CreditCard, AlertCircle, Info } from 'lucide-react';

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
        return amountInRupees.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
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

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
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
        if (name.includes('max') || name.includes('enterprise')) return 'from-emerald-600 to-teal-600';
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
        (plan) => plan.id !== subscription.plan.planId
    );

    // Determine if a plan is an upgrade or downgrade
    const getPlanChangeType = (targetPlan: SubscriptionPlan): 'upgrade' | 'downgrade' => {
        const currentAmount = subscription.subscription.billing.amount;
        const targetAmount = targetPlan.price;
        return targetAmount > currentAmount ? 'upgrade' : 'downgrade';
    };

    if (loading) {
        return (
            <Card className="max-w-4xl mx-auto">
                <CardContent className="flex items-center justify-center py-12">
                    <Spinner size="lg" />
                </CardContent>
            </Card>
        );
    }

    const isActive = subscription.subscription.status === 'active';
    const isPending = ['created', 'authenticated', 'pending'].includes(subscription.subscription.status);

    return (
        <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto px-4 sm:px-0">
            {/* Current Subscription Card */}
            <Card variant="elevated" className="overflow-hidden">
                {/* Gradient Header */}
                <div className={`h-32 sm:h-40 bg-gradient-to-br ${tierGradient} relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="absolute top-4 right-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.bg} ${statusBadge.text}`}>
                            {statusBadge.label}
                        </span>
                    </div>
                    <div className="absolute bottom-4 left-4 sm:left-6">
                        <TierIcon className="w-12 h-12 sm:w-16 sm:h-16 text-white/80" />
                    </div>
                </div>

                <CardContent className="space-y-6 pt-6">
                    {/* Plan Name and Price */}
                    <div>
                        <h3 className="text-2xl sm:text-3xl font-bold mb-2">{subscription.plan.name}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{subscription.plan.description}</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl sm:text-5xl font-bold">
                                ₹{formatAmount(subscription.subscription.billing.amount)}
                            </span>
                            <span className="text-lg text-muted-foreground">/{getBillingIntervalText()}</span>
                        </div>
                    </div>

                    {/* Status-specific Messages */}
                    {isPending && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <Info className="w-5 h-5 text-blue-600 dark:text-blue-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h5 className="font-semibold text-sm text-blue-800 dark:text-blue-500 mb-1">
                                        Subscription Pending
                                    </h5>
                                    <p className="text-sm text-blue-700 dark:text-blue-400">
                                        Your subscription is being processed. It will be activated within a few minutes.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Billing Period - Only show if dates are valid */}
                    {isActive && isValidDate(subscription.subscription.currentPeriodStart) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                            <div className="flex items-start gap-3">
                                <Calendar className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground mb-1">Current Period</p>
                                    <p className="text-sm font-semibold">
                                        {formatDate(subscription.subscription.currentPeriodStart)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <CreditCard className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground mb-1">Next Billing</p>
                                    <p className="text-sm font-semibold">
                                        {formatDate(subscription.subscription.currentPeriodEnd)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Features */}
                    <div>
                        <h4 className="text-sm font-semibold text-muted-foreground mb-3">Plan Includes</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/10 rounded-lg border border-green-200 dark:border-green-800">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                    <Check className="w-5 h-5 text-green-600 dark:text-green-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">{subscription.plan.features.credits.monthly} Credits</p>
                                    <p className="text-xs text-muted-foreground">per month</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-800">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                    <Check className="w-5 h-5 text-blue-600 dark:text-blue-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">{subscription.plan.features.businessProfiles.limit} Profiles</p>
                                    <p className="text-xs text-muted-foreground">business profiles</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Cancellation Notice */}
                    {subscription.subscription.cancelAtPeriodEnd && (
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h5 className="font-semibold text-sm text-yellow-800 dark:text-yellow-500 mb-1">
                                        Subscription Ending
                                    </h5>
                                    <p className="text-sm text-yellow-700 dark:text-yellow-400">
                                        Your subscription will end on{' '}
                                        {formatDate(subscription.subscription.currentPeriodEnd)}. You will retain
                                        access until then.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Scheduled Change Notice */}
                    {subscription.subscription.scheduledChange && subscription.subscription.scheduledChange.newPlan && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <Info className="w-5 h-5 text-blue-600 dark:text-blue-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h5 className="font-semibold text-sm text-blue-800 dark:text-blue-500 mb-1">
                                        Scheduled Plan Change
                                    </h5>
                                    <p className="text-sm text-blue-700 dark:text-blue-400">
                                        Your plan will change to{' '}
                                        <span className="font-semibold">
                                            {subscription.subscription.scheduledChange.newPlan}
                                        </span>{' '}
                                        on {formatDate(subscription.subscription.scheduledChange.effectiveDate)} (
                                        {subscription.subscription.scheduledChange.changeType}).
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="flex flex-col sm:flex-row gap-3 border-t border-border pt-6">
                    <Button
                        variant="danger"
                        onClick={handleCancelClick}
                        disabled={
                            actionLoading !== null || subscription.subscription.cancelAtPeriodEnd
                        }
                        loading={actionLoading === 'cancel'}
                        className="min-h-[44px] touch-manipulation"
                        title={subscription.subscription.cancelAtPeriodEnd 
                            ? 'Subscription will end at period end' 
                            : 'Cancel at end of billing period'}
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
                        <CardTitle className="text-xl">Change Your Plan</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            Upgrade or downgrade to a plan that better fits your needs
                        </p>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {availablePlans.map((plan) => {
                                const changeType = getPlanChangeType(plan);
                                const isUpgrade = changeType === 'upgrade';
                                const PlanIcon = getTierIcon(plan.displayName);

                                return (
                                    <div
                                        key={plan.id}
                                        className="border-2 border-border rounded-xl p-4 hover:border-primary transition-all hover:shadow-lg"
                                    >
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getTierGradient(plan.displayName)} flex items-center justify-center`}>
                                                <PlanIcon className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">{plan.displayName}</h4>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${isUpgrade ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'}`}>
                                                    {isUpgrade ? 'Upgrade' : 'Downgrade'}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                                            {plan.description}
                                        </p>

                                        <div className="mb-4">
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-2xl font-bold">₹{formatAmount(plan.price)}</span>
                                                <span className="text-sm text-muted-foreground">/{plan.interval}</span>
                                            </div>
                                        </div>

                                        <div className="space-y-2 mb-4">
                                            <div className="flex items-center gap-2 text-xs">
                                                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                                                <span>{plan.creditsPerMonth} credits/month</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs">
                                                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                                                <span>{plan.maxProfiles} profiles</span>
                                            </div>
                                        </div>

                                        <Button
                                            variant={isUpgrade ? 'primary' : 'outline'}
                                            fullWidth
                                            onClick={() => handlePlanChangeClick(plan.id)}
                                            disabled={actionLoading !== null}
                                            loading={actionLoading === plan.id}
                                            className="min-h-[44px]"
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
