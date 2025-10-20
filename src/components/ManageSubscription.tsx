import React from 'react';
import { useRecoilValue } from 'recoil';
import { Check, Crown, AlertCircle, Calendar } from 'lucide-react';
import type { CurrentSubscriptionResponse } from '../types/subscription';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { creditBalanceState } from '../state/atoms';

interface ManageSubscriptionProps {
    subscription: CurrentSubscriptionResponse;
    onCancel: () => void;
    onUpgrade: () => void;
}

export const ManageSubscription: React.FC<ManageSubscriptionProps> = ({
    subscription,
    onCancel,
    onUpgrade,
}) => {
    const creditBalance = useRecoilValue(creditBalanceState);
    const formatDate = (dateString: string): string => {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                return 'Pending';
            }
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            });
        } catch {
            return 'Pending';
        }
    };

    const isValidDate = (dateString: string): boolean => {
        try {
            const date = new Date(dateString);
            return !isNaN(date.getTime());
        } catch {
            return false;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800';
            case 'created':
            case 'authenticated':
            case 'pending':
                return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
            default:
                return 'bg-gray-100 dark:bg-gray-900/40 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-800';
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <Card className="bg-gradient-to-br from-white/90 to-teal-50/80 dark:from-slate-900/90 dark:to-teal-950/80 backdrop-blur-sm border-teal-200/50 dark:border-teal-800/50 hover:border-teal-300/70 dark:hover:border-teal-700/70 transition-all duration-300 group shadow-xl">
                <CardHeader className="pb-6 sm:pb-8">
                    <CardTitle className="flex items-center gap-4">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 dark:from-teal-400 dark:via-teal-500 dark:to-teal-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                            <Crown className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">Subscription</h3>
                            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-normal">Manage your plan</p>
                        </div>
                    </CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-5 sm:space-y-6">
                    {/* Plan Status Card */}
                    <div className="bg-gradient-to-r from-teal-50/80 via-teal-50/60 to-teal-50/40 dark:from-teal-950/60 dark:via-teal-900/40 dark:to-teal-950/20 rounded-xl p-5 sm:p-6 border border-teal-200/40 dark:border-teal-800/40 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-teal-100/30 dark:via-teal-800/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <div className="relative z-10">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                                <span className="text-base sm:text-lg font-medium text-slate-900 dark:text-white capitalize flex items-center gap-2">
                                    <Crown className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                                    {subscription.plan.name}
                                </span>
                                <span className={`text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-medium border ${getStatusColor(subscription.subscription.status)} w-fit`}>
                                    {subscription.subscription.status}
                                </span>
                            </div>
                            
                            <div className="text-3xl sm:text-4xl font-bold text-teal-600 dark:text-teal-400 mb-2 flex items-baseline gap-2">
                                ₹{subscription.subscription.billing.amount.toLocaleString('en-IN')}
                                <span className="text-base sm:text-lg text-slate-600 dark:text-slate-400 font-normal">
                                    / {subscription.subscription.billing.interval}
                                </span>
                            </div>
                            
                            {subscription.subscription.status === 'active' && isValidDate(subscription.subscription.currentPeriodEnd) && (
                                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400 mt-3">
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4" />
                                        Renews {formatDate(subscription.subscription.currentPeriodEnd)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Status Messages */}
                    {['created', 'authenticated', 'pending'].includes(subscription.subscription.status) && (
                        <div className="bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/40 dark:border-blue-800/40 rounded-xl p-4 sm:p-5">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm sm:text-base font-medium text-blue-900 dark:text-blue-300 mb-1">
                                        Subscription Pending
                                    </p>
                                    <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-400">
                                        Your subscription is being processed. It will be activated within a few minutes.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {subscription.subscription.cancelAtPeriodEnd && (
                        <div className="bg-yellow-50/80 dark:bg-yellow-950/40 border border-yellow-200/40 dark:border-yellow-800/40 rounded-xl p-4 sm:p-5">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm sm:text-base font-medium text-yellow-900 dark:text-yellow-300 mb-1">
                                        Subscription Ending
                                    </p>
                                    <p className="text-xs sm:text-sm text-yellow-700 dark:text-yellow-400">
                                        Your subscription will end on {formatDate(subscription.subscription.currentPeriodEnd)}. You will retain access until then.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {subscription.subscription.scheduledChange && (
                        <div className="bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/40 dark:border-blue-800/40 rounded-xl p-4 sm:p-5">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm sm:text-base font-medium text-blue-900 dark:text-blue-300 mb-1">
                                        Scheduled Plan Change
                                    </p>
                                    <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-400">
                                        Your plan will change to <span className="font-medium">{subscription.subscription.scheduledChange.newPlan}</span> on {formatDate(subscription.subscription.scheduledChange.effectiveDate)}.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Credit Usage Progress Bar */}
                    {subscription.plan.features.credits.monthly > 0 && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-sm sm:text-base">
                                <span className="text-slate-600 dark:text-slate-400 font-medium">Credits this {subscription.subscription.billing.interval}</span>
                                <span className="font-semibold text-slate-900 dark:text-white">
                                    {creditBalance.toLocaleString()} / {subscription.plan.features.credits.monthly.toLocaleString()}
                                </span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden shadow-inner">
                                <div 
                                    className="h-full bg-gradient-to-r from-teal-500 to-teal-600 dark:from-teal-400 dark:to-teal-500 transition-all duration-500 ease-out rounded-full shadow-sm"
                                    style={{ 
                                        width: `${Math.min((creditBalance / subscription.plan.features.credits.monthly) * 100, 100)}%` 
                                    }}
                                />
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-500">
                                <span>{Math.round((creditBalance / subscription.plan.features.credits.monthly) * 100)}% available</span>
                                <span>{creditBalance.toLocaleString()} credits remaining</span>
                            </div>
                        </div>
                    )}

                    {/* Plan Features */}
                    <div className="space-y-3 sm:space-y-4">
                        <h4 className="text-base sm:text-lg font-medium text-slate-900 dark:text-white">Plan Features</h4>
                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="bg-teal-100 dark:bg-teal-900/40 p-1.5 rounded-full flex-shrink-0">
                                    <Check className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                                </div>
                                <span className="text-sm sm:text-base text-slate-700 dark:text-slate-300">
                                    {subscription.plan.features.businessProfiles.limit === 1
                                        ? '1 editor, 3 guest commenters'
                                        : `${subscription.plan.features.businessProfiles.limit} editors, ${subscription.plan.features.businessProfiles.limit * 5} guest commenters`}
                                </span>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="bg-teal-100 dark:bg-teal-900/40 p-1.5 rounded-full flex-shrink-0">
                                    <Check className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                                </div>
                                <span className="text-sm sm:text-base text-slate-700 dark:text-slate-300">
                                    {subscription.plan.features.credits.monthly === 0
                                        ? 'Unlimited video minutes'
                                        : `${subscription.plan.features.credits.monthly.toLocaleString()} video minutes per ${subscription.subscription.billing.interval === 'month' ? 'month' : 'year'}`}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                        <button
                            onClick={onUpgrade}
                            className="flex-1 py-3 sm:py-3.5 px-5 sm:px-6 rounded-xl font-medium text-sm sm:text-base transition-all duration-200 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white shadow-md hover:shadow-lg transform hover:scale-[1.02]"
                        >
                            Change Plan
                        </button>
                        <button
                            onClick={onCancel}
                            disabled={subscription.subscription.cancelAtPeriodEnd}
                            className={`flex-1 py-3 sm:py-3.5 px-5 sm:px-6 rounded-xl font-medium text-sm sm:text-base transition-all duration-200 ${
                                subscription.subscription.cancelAtPeriodEnd
                                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-600 cursor-not-allowed'
                                    : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 shadow-sm hover:shadow-md transform hover:scale-[1.02]'
                            }`}
                            title={subscription.subscription.cancelAtPeriodEnd 
                                ? 'Subscription will end at period end' 
                                : 'Cancel at end of billing period'}
                        >
                            {subscription.subscription.cancelAtPeriodEnd
                                ? 'Cancellation Scheduled'
                                : 'Cancel at Period End'}
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
