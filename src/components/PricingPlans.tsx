import React, { useState, useEffect } from 'react';
import { Check, Sparkles, Zap, Crown, X } from 'lucide-react';
import { useApiService } from '../services/apiService';
import { useSubscriptionService } from '../hooks/useSubscriptionService';
import { useAuth0 } from '@auth0/auth0-react';
import { showToast } from '../utils/toast';

// API Plan structure from backend
interface ApiPlan {
    _id: string;
    name: string;
    planId: string;
    description: string;
    tier: string;
    pricing: {
        amount: number;
        currency: string;
        interval: 'monthly' | 'yearly';
        intervalCount: number;
    };
    features: {
        credits: {
            monthly: number;
            rollover: boolean;
            period: string;
            amount: number;
        };
        businessProfiles: {
            limit: number;
        };
        templates: {
            access: string;
            customTemplates: boolean;
        };
        aiProviders: {
            llm: string[];
            diffusion: string[];
        };
        additional: {
            prioritySupport: boolean;
            analytics: boolean;
            apiAccess: boolean;
            whiteLabel: boolean;
            bulkGeneration: boolean;
        };
    };
    status: string;
    isPublic: boolean;
    isFeatured: boolean;
    sortOrder: number;
}

interface ApiPlansResponse {
    success: boolean;
    plans: ApiPlan[];
}

interface PricingPlansProps {
    showCloseButton?: boolean;
    onClose?: () => void;
    currentPlanId?: string;
    onPlanSelect?: (planId: string) => void;
}

export const PricingPlans: React.FC<PricingPlansProps> = ({
    showCloseButton = true,
    onClose,
    currentPlanId = 'free',
    onPlanSelect,
}) => {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [hoveredCard, setHoveredCard] = useState<number | null>(null);
    const [plans, setPlans] = useState<ApiPlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);
    const { callApi } = useApiService();
    const { user } = useAuth0();
    const {
        createSubscription,
        verifyPayment,
        openRazorpayCheckout,
        razorpayLoaded,
        getCurrentSubscription,
    } = useSubscriptionService();

    useEffect(() => {
        loadPlans();
    }, []);

    const loadPlans = async () => {
        try {
            setLoading(true);
            const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
            const response = await callApi<ApiPlansResponse>(`${baseUrl}/api/plans`);

            console.log('API Response:', response);
            console.log('Plans:', response.plans);

            if (response.success) {
                setPlans(response.plans);
            }
        } catch (err) {
            console.error('Failed to load plans:', err);
        } finally {
            setLoading(false);
        }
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

    const getGlowColor = (tier: string) => {
        switch (tier) {
            case 'free':
                return 'shadow-blue-500/20';
            case 'basic':
                return 'shadow-purple-500/30';
            case 'premium':
                return 'shadow-teal-500/20';
            case 'enterprise':
                return 'shadow-emerald-500/20';
            default:
                return 'shadow-gray-500/20';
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

    // Filter plans - always show free plan, filter others by interval
    const filteredPlans = plans.filter(
        (plan) => plan.tier === 'free' || plan.pricing.interval === billingCycle
    );

    console.log('Billing Cycle:', billingCycle);
    console.log('All Plans:', plans);
    console.log('Filtered Plans:', filteredPlans);

    // Handle plan selection and subscription creation
    const handlePlanSelect = async (plan: ApiPlan) => {
        // If plan is current plan, do nothing
        if (plan.planId === currentPlanId) {
            return;
        }

        // If onPlanSelect callback is provided AND user has existing subscription, use it for plan change
        // Otherwise, create new subscription
        const hasExistingSubscription = currentPlanId && currentPlanId !== 'free';
        
        if (onPlanSelect && hasExistingSubscription) {
            // User has subscription, trigger plan change modal
            // Pass planId (e.g., "pro_monthly") not _id
            onPlanSelect(plan.planId);
            return;
        }

        // For new subscriptions, create subscription and open Razorpay
        if (plan.tier === 'free') {
            showToast.info('Free plan is automatically activated');
            return;
        }

        if (plan.tier === 'enterprise') {
            showToast.info('Please contact sales for enterprise plan');
            // TODO: Open contact sales modal or redirect
            return;
        }

        try {
            setProcessingPlanId(plan._id);

            // Check subscription status before allowing new creation
            const currentSubscription = await getCurrentSubscription();
            
            if (currentSubscription && ['created', 'authenticated', 'active', 'pending'].includes(currentSubscription.subscription.status)) {
                const statusMessages: Record<string, string> = {
                    'created': 'You have a subscription pending payment. Please complete the payment or wait for it to be processed.',
                    'authenticated': 'Your subscription payment is being authenticated. This will be activated in a few minutes.',
                    'active': 'You already have an active subscription. Please manage your existing subscription instead.',
                    'pending': 'Your subscription is pending activation. It will be activated in a few minutes.'
                };
                
                showToast.info(statusMessages[currentSubscription.subscription.status] || 'You already have a subscription.');
                setProcessingPlanId(null);
                return;
            }

            // Check if Razorpay is loaded
            if (!razorpayLoaded) {
                showToast.error('Payment system is loading. Please try again in a moment.');
                setProcessingPlanId(null);
                return;
            }

            // Step 1: Create subscription with planId (e.g., "pro_monthly")
            console.log('Creating subscription with planId:', plan.planId);
            const createToastId = showToast.loading('Creating subscription...');
            const subscriptionResponse = await createSubscription(plan.planId, {
                customerNotify: true,
                notes: {
                    plan_name: plan.name,
                    tier: plan.tier,
                    plan_id: plan.planId,
                },
            });

            showToast.dismiss(createToastId);

            if (!subscriptionResponse.success) {
                throw new Error(subscriptionResponse.message || 'Failed to create subscription');
            }

            // Step 2: Open Razorpay checkout
            openRazorpayCheckout(
                {
                    subscriptionId: subscriptionResponse.subscription.razorpaySubscriptionId,
                    planName: plan.name,
                    planDescription: plan.description,
                    amount: plan.pricing.amount,
                    currency: plan.pricing.currency,
                },
                {
                    name: user?.name,
                    email: user?.email,
                    contact: user?.phone_number,
                },
                // Success callback
                async (paymentResponse) => {
                    try {
                        const verifyToastId = showToast.loading('Verifying payment...');

                        // Step 3: Verify payment
                        const verificationResponse = await verifyPayment({
                            razorpay_payment_id: paymentResponse.razorpay_payment_id,
                            razorpay_subscription_id: paymentResponse.razorpay_subscription_id,
                            razorpay_signature: paymentResponse.razorpay_signature,
                        });

                        showToast.dismiss(verifyToastId);

                        if (verificationResponse.verified) {
                            showToast.success('Subscription activated successfully!');
                            
                            // Reload the page or refresh subscription data
                            setTimeout(() => {
                                window.location.reload();
                            }, 1500);
                        } else {
                            throw new Error('Payment verification failed');
                        }
                    } catch (error) {
                        console.error('Payment verification error:', error);
                        showToast.error(
                            'Payment verification failed. Please contact support if amount was deducted.'
                        );
                    } finally {
                        setProcessingPlanId(null);
                    }
                },
                // Failure callback
                (error) => {
                    console.error('Payment failed:', error);
                    showToast.error(
                        error?.description || 'Payment failed. Please try again.'
                    );
                    setProcessingPlanId(null);
                },
                // Dismiss callback
                () => {
                    showToast.info('Payment cancelled');
                    setProcessingPlanId(null);
                }
            );
        } catch (error: any) {
            console.error('Subscription creation error:', error);
            showToast.error(error.message || 'Failed to create subscription. Please try again.');
            setProcessingPlanId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
            </div>
        );
    }

    return (
        <div className="relative text-white overflow-hidden min-h-screen">
            {/* Animated background orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-600/15 rounded-full blur-3xl animate-pulse"></div>
                <div
                    className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl animate-pulse"
                    style={{ animationDelay: '2s' }}
                ></div>
                <div
                    className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-pulse"
                    style={{ animationDelay: '4s' }}
                ></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-16 relative z-10">
                {/* Close button */}
                {showCloseButton && onClose && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 left-4 sm:top-8 sm:left-8 p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all z-50"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}

                {/* Header */}
                <div className="text-center mb-8 sm:mb-16 animate-fade-in">
                    <div className="flex justify-center sm:justify-end mb-6 sm:mb-8">
                        <div className="inline-flex bg-teal-950/50 rounded-full p-1 backdrop-blur-xl border border-teal-500/20 shadow-xl">
                            <button
                                onClick={() => setBillingCycle('monthly')}
                                className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${billingCycle === 'monthly'
                                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/50'
                                    : 'text-gray-400 hover:text-white'
                                    }`}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setBillingCycle('yearly')}
                                className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${billingCycle === 'yearly'
                                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/50'
                                    : 'text-gray-400 hover:text-white'
                                    }`}
                            >
                                Annually
                            </button>
                        </div>
                    </div>

                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light mb-4 sm:mb-6 bg-gradient-to-r from-white via-teal-200 to-cyan-200 bg-clip-text text-transparent px-4">
                        Choose the Perfect Plan for You
                    </h1>
                    <p className="text-gray-400 text-sm sm:text-base lg:text-lg max-w-3xl mx-auto leading-relaxed px-4">
                        Choose a plan that will help you create professional videos with AI quickly
                        <br className="hidden sm:block" />
                        and easily. Suitable for personal projects, teamwork and large-scale content.
                    </p>
                </div>

                {/* Pricing Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-8">
                    {filteredPlans.map((plan, index) => {
                        const Icon = getIcon(plan.tier);
                        const gradient = getGradient(plan.tier);
                        const glowColor = getGlowColor(plan.tier);
                        const isCurrentPlan = plan.planId === currentPlanId;

                        return (
                            <div
                                key={plan._id}
                                onMouseEnter={() => setHoveredCard(index)}
                                onMouseLeave={() => setHoveredCard(null)}
                                className={`relative rounded-3xl overflow-hidden bg-black/40 backdrop-blur-sm border border-white/10 transition-all duration-500 hover:scale-105 hover:border-white/20 flex flex-col ${hoveredCard === index ? `shadow-2xl ${glowColor}` : 'shadow-xl'
                                    } ${plan.isFeatured ? 'lg:scale-100 border-purple-500/30' : ''}`}
                                style={{
                                    animationDelay: `${index * 0.1}s`,
                                    minHeight: '850px',
                                }}
                            >
                                {/* Current Plan badge */}
                                {isCurrentPlan && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                                        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-3 sm:px-4 py-1 rounded-full text-xs font-semibold shadow-lg shadow-green-500/50 flex items-center gap-1 whitespace-nowrap">
                                            <Check className="w-3 h-3" />
                                            ACTIVE PLAN
                                        </div>
                                    </div>
                                )}

                                {/* Popular badge */}
                                {plan.isFeatured && !isCurrentPlan && (
                                    <div className="absolute hidden -top-3 left-1/2 -translate-x-1/2 z-20">
                                        <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white px-3 sm:px-4 py-1 rounded-full text-xs font-semibold shadow-lg shadow-teal-500/50 flex items-center gap-1 whitespace-nowrap">
                                            <Sparkles className="w-3 h-3" />
                                            MOST POPULAR
                                        </div>
                                    </div>
                                )}

                                {/* Gradient background with animation */}
                                <div
                                    className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-20 transition-opacity duration-500 ${hoveredCard === index ? 'opacity-30' : ''
                                        }`}
                                ></div>

                                {/* Save badge */}
                                {plan.isFeatured && billingCycle === 'yearly' && (
                                    <div className="absolute top-4 sm:top-6 right-4 sm:right-6 bg-gradient-to-r from-black to-gray-900 text-white px-3 sm:px-4 py-1 sm:py-2 rounded-full text-xs sm:text-sm font-medium z-10 border border-white/10 shadow-lg animate-bounce-slow">
                                        Save 25%
                                    </div>
                                )}
                                {plan.isFeatured && billingCycle === "monthly" && (
                                    <div className="absolute top-4 sm:top-6 right-4 sm:right-6 bg-gradient-to-r from-black to-gray-900 text-white px-3 sm:px-4 py-1 sm:py-2 rounded-full text-xs sm:text-sm font-medium z-10 border border-white/10 shadow-lg animate-bounce-slow">
                                        Most Popular
                                    </div>
                                )}

                                {/* Content */}
                                <div className="relative  p-5 sm:p-8">
                                    {/* Decorative wave pattern with icon */}
                                    <div
                                        className={`h-24 hidden sm:h-32 mb-6 sm:mb-8 bg-gradient-to-br ${gradient} rounded-2xl opacity-60 relative overflow-hidden transition-all duration-500 hover:opacity-80`}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                            <Icon
                                                className={`w-10 h-10 sm:w-12 sm:h-12 text-white/80 transition-transform duration-500 ${hoveredCard === index ? 'scale-110 rotate-12' : ''
                                                    }`}
                                            />
                                        </div>
                                    </div>

                                    <h2 className="text-xl sm:text-2xl font-light mb-2 sm:mb-3 flex items-center gap-2">
                                        {plan.name}
                                    </h2>
                                    <p className="text-gray-400 text-xs sm:text-sm mb-6 sm:mb-8 min-h-[40px] leading-relaxed">
                                        {plan.description}
                                    </p>

                                    <div className="mb-6 sm:mb-8">

                                        <span className="text-3xl sm:text-4xl lg:text-4xl font-light bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                            ₹{plan.pricing.amount === 0
                                                ? '0'
                                                : plan.pricing.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </span>

                                        <span className="text-gray-400 ml-2 text-sm sm:text-base">
                                            / {plan.pricing.interval === 'monthly' ? 'monthly' : 'yearly'}
                                        </span>
                                    </div>

                                    <button
                                        onClick={() => handlePlanSelect(plan)}
                                        className={`w-full py-2.5 sm:py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 text-sm sm:text-base ${
                                            isCurrentPlan || processingPlanId === plan._id
                                                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                                : plan.tier === 'enterprise'
                                                ? 'bg-white/5 hover:bg-white/10 border border-white/20 hover:border-white/40'
                                                : plan.tier === 'basic'
                                                ? 'bg-gradient-to-r from-purple-500/70 to-blue-400/70 hover:from-purple-500/90 hover:to-blue-400/90 shadow-lg shadow-purple-500/30'
                                                : 'bg-white/5 hover:bg-white/10 border border-white/20 hover:border-white/40'
                                        }`}
                                        disabled={isCurrentPlan || processingPlanId !== null}
                                    >
                                        {processingPlanId === plan._id ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <svg
                                                    className="animate-spin h-4 w-4"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <circle
                                                        className="opacity-25"
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                    ></circle>
                                                    <path
                                                        className="opacity-75"
                                                        fill="currentColor"
                                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                    ></path>
                                                </svg>
                                                Processing...
                                            </span>
                                        ) : isCurrentPlan ? (
                                            'Current Plan'
                                        ) : plan.tier === 'enterprise' ? (
                                            'Book Demo'
                                        ) : onPlanSelect ? (
                                            'Change Plan'
                                        ) : (
                                            'Subscribe Now'
                                        )}
                                    </button>

                                    {/* Plan Limits */}
                                    <div className="mt-8 sm:mt-12 mb-6 sm:mb-8">
                                        <h3 className="text-base sm:text-lg font-light mb-3 sm:mb-4 text-gray-200">
                                            Plan Limits
                                        </h3>
                                        <div className="space-y-2 sm:space-y-3">
                                            <div className="flex items-start gap-2 sm:gap-3 group">
                                                <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                </div>
                                                <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                    {plan.features.businessProfiles.limit === 1
                                                        ? '1 editor, 3 guest commenters'
                                                        : `${plan.features.businessProfiles.limit} editors, ${plan.features.businessProfiles.limit * 5
                                                        } guest commenters`}
                                                </span>
                                            </div>
                                            <div className="flex items-start gap-2 sm:gap-3 group">
                                                <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                </div>
                                                <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                    {plan.features.credits.amount === 0
                                                        ? 'Unlimited video minutes'
                                                        : `${plan.features.credits.amount.toLocaleString()} video minutes per ${plan.pricing.interval === 'monthly' ? 'month' : 'year'
                                                        }`}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Features */}
                                    <div>
                                        <h3 className="text-base sm:text-lg font-light mb-3 sm:mb-4 text-gray-200">
                                            {plan.tier === 'free'
                                                ? 'Features'
                                                : plan.tier === 'basic'
                                                    ? 'Everything In Starter Plus...'
                                                    : 'Everything In Creator Plus...'}
                                        </h3>
                                        <div className="space-y-2 sm:space-y-3">
                                            {/* Templates Access */}
                                            <div className="flex items-start gap-2 sm:gap-3 group">
                                                <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                </div>
                                                <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                    {plan.features.templates.access === 'basic' ? 'Basic' : 'All'} templates
                                                </span>
                                            </div>

                                            {/* Custom Templates */}
                                            {plan.features.templates.customTemplates && (
                                                <div className="flex items-start gap-2 sm:gap-3 group">
                                                    <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                        Custom templates
                                                    </span>
                                                </div>
                                            )}

                                            {/* AI Providers */}
                                            <div className="flex items-start gap-2 sm:gap-3 group">
                                                <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                </div>
                                                <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                    {plan.features.aiProviders.llm.includes('all')
                                                        ? 'All AI providers'
                                                        : `${plan.features.aiProviders.llm.join(', ')} AI providers`}
                                                </span>
                                            </div>

                                            {/* Credit Rollover */}
                                            {plan.features.credits.rollover && (
                                                <div className="flex items-start gap-2 sm:gap-3 group">
                                                    <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                        Credit rollover
                                                    </span>
                                                </div>
                                            )}

                                            {/* Priority Support */}
                                            {plan.features.additional.prioritySupport && (
                                                <div className="flex items-start gap-2 sm:gap-3 group">
                                                    <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                        Priority support
                                                    </span>
                                                </div>
                                            )}

                                            {/* Analytics */}
                                            {plan.features.additional.analytics && (
                                                <div className="flex items-start gap-2 sm:gap-3 group">
                                                    <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                        Advanced analytics
                                                    </span>
                                                </div>
                                            )}

                                            {/* API Access */}
                                            {plan.features.additional.apiAccess && (
                                                <div className="flex items-start gap-2 sm:gap-3 group">
                                                    <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                        API access
                                                    </span>
                                                </div>
                                            )}

                                            {/* White Label */}
                                            {plan.features.additional.whiteLabel && (
                                                <div className="flex items-start gap-2 sm:gap-3 group">
                                                    <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                        White-label solution
                                                    </span>
                                                </div>
                                            )}

                                            {/* Bulk Generation */}
                                            {plan.features.additional.bulkGeneration && (
                                                <div className="flex items-start gap-2 sm:gap-3 group">
                                                    <div className="bg-white/5 p-1 rounded-full group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-gray-300 text-xs sm:text-sm group-hover:text-white transition-colors">
                                                        Bulk generation
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer CTA */}
                <div className="mt-12 hidden sm:mt-20 text-center animate-fade-in">
                    <p className="text-gray-400 mb-4 text-sm sm:text-base">
                        Need a custom plan for your organization?
                    </p>
                    <button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-purple-500/30 text-sm sm:text-base">
                        Contact Sales
                    </button>
                </div>
            </div>

            <style>{`
        @keyframes gradient-x {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 5s ease infinite;
        }
        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
        </div>
    );
};
