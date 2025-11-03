import React, { useState, useEffect } from 'react';
import { Check, Sparkles, Zap, Crown, X } from 'lucide-react';
import { useApiService } from '../services/apiService';
import { useSubscriptionService } from '../hooks/useSubscriptionService';
import { useAuth0 } from '@auth0/auth0-react';
import { showToast } from '../utils/toast';
import { PricingPlansSkeleton } from './ui/skeletons/PricingPlansSkeleton';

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

            console.log('\n========================================');
            console.log('📦 FULL API RESPONSE:');
            console.log('========================================');
            console.log(JSON.stringify(response, null, 2));
            console.log('========================================\n');

            console.log('✅ Success:', response.success);
            console.log('📋 Number of plans:', response.plans?.length || 0);
            
            if (response.plans) {
                response.plans.forEach((plan, index) => {
                    console.log(`\nPlan ${index + 1}:`, {
                        name: plan.name,
                        tier: plan.tier,
                        planId: plan.planId,
                        price: plan.pricing.amount,
                        interval: plan.pricing.interval,
                        isFeatured: plan.isFeatured,
                    });
                });
            }

            if (response.success) {
                setPlans(response.plans);
            }
        } catch (err) {
            console.error('❌ Failed to load plans:', err);
        } finally {
            setLoading(false);
        }
    };

    const getGradient = (tier: string, planId: string) => {
        // Special handling for manually added enterprise plan - bright light blue with high contrast
        if (planId === 'enterprise') {
            return 'from-sky-500 via-blue-500 to-cyan-500';
        }
        
        // Check if it's a Max plan (monthly or annual) - use premium color
        if (planId.toLowerCase().includes('max')) {
            return 'from-blue-600 via-purple-600 to-blue-800'; // Premium color
        }
        
        switch (tier) {
            case 'free':
                return 'from-teal-700 via-teal-600 to-teal-500'; // Swapped with premium
            case 'basic':
                return 'from-pink-400 via-purple-400 to-blue-300';
            case 'premium':
                return 'from-blue-600 via-purple-600 to-blue-800'; // Swapped with free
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

    // Build feature list from API data - Only 3 key features
    const buildFeatureList = (plan: ApiPlan): string[] => {
        console.log(`\n=== Building features for plan: ${plan.name} (${plan.tier}) ===`);
        console.log('Raw API features data:', JSON.stringify(plan.features, null, 2));
        
        const features: string[] = [];

        // Special handling for manually added Enterprise plan only
        if (plan.planId === 'enterprise') {
            features.push('Unlimited credits');
            features.push('Unlimited brand profiles');
            features.push('Dedicated account manager');
            console.log('✓ Enterprise plan features:', features);
            return features;
        }

        // 1. Credits (app currency) - 0 means 3 credits for free plan
        const credits = plan.features.credits.monthly || plan.features.credits.amount || 0;
        const creditsText = credits === 0 ? '3 credits/month' : `${credits.toLocaleString()} credits/month`;
        console.log('✓ Adding feature:', creditsText);
        features.push(creditsText);

        // 2. Brand Profiles (number of brands you can create)
        const profileLimit = plan.features.businessProfiles.limit || 1;
        const profilesText = profileLimit === 1 ? '1 brand profile' : `${profileLimit} brand profiles`;
        console.log('✓ Adding feature:', profilesText);
        features.push(profilesText);

        // 3. Support (priority support or email only)
        const supportText = plan.features.additional.prioritySupport 
            ? 'Priority support' 
            : 'Email support only';
        console.log('✓ Adding feature:', supportText);
        features.push(supportText);

        console.log(`Final features array for ${plan.name}:`, features);
        console.log('=== End of feature building ===\n');
        
        return features;
    };

    // Filter plans - always show free plan, filter others by interval
    const filteredPlans = plans.filter(
        (plan) => plan.tier === 'free' || plan.pricing.interval === billingCycle
    );

    // Add Enterprise plan (always at the end)
    const enterprisePlan: ApiPlan = {
        _id: 'enterprise-plan',
        name: 'Enterprise',
        planId: 'enterprise',
        description: 'Custom solutions for large teams and organizations',
        tier: 'enterprise',
        pricing: {
            amount: 0,
            currency: 'INR',
            interval: 'monthly',
            intervalCount: 1,
        },
        features: {
            credits: {
                monthly: 0,
                rollover: true,
                period: 'monthly',
                amount: 0,
            },
            businessProfiles: {
                limit: 0, // Unlimited
            },
            templates: {
                access: 'all',
                customTemplates: true,
            },
            aiProviders: {
                llm: ['all'],
                diffusion: ['all'],
            },
            additional: {
                prioritySupport: true,
                analytics: true,
                apiAccess: true,
                whiteLabel: true,
                bulkGeneration: true,
            },
        },
        status: 'active',
        isPublic: true,
        isFeatured: false, // No "Most Popular" tag
        sortOrder: 999,
    };

    // Add enterprise plan at the end
    const allPlansToDisplay = [...filteredPlans, enterprisePlan];

    console.log('Billing Cycle:', billingCycle);
    console.log('All Plans:', plans);
    console.log('Filtered Plans:', filteredPlans);
    console.log('Plans to Display (with Enterprise):', allPlansToDisplay);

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

        if (plan.planId === 'enterprise') {
            // Open email client with pre-filled subject
            const subject = encodeURIComponent('Enterprise Plan Inquiry');
            const body = encodeURIComponent('Hi,\n\nI am interested in learning more about the Enterprise plan for Jomobit.\n\nPlease contact me with more details.\n\nThank you!');
            window.location.href = `mailto:sales@jomobit.com?subject=${subject}&body=${body}`;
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
            <div className="relative text-foreground overflow-hidden min-h-screen">
                {/* Animated background orbs */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-400/20 dark:bg-teal-600/15 rounded-full blur-3xl animate-pulse"></div>
                    <div
                        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-300/15 dark:bg-teal-500/10 rounded-full blur-3xl animate-pulse"
                        style={{ animationDelay: '2s' }}
                    ></div>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
                    {showCloseButton && onClose && (
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors"
                            aria-label="Close"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    )}

                    <div className="text-center mb-12">
                        <div className="h-10 w-64 bg-muted-foreground/20 rounded mx-auto mb-4 animate-pulse" />
                        <div className="h-6 w-96 bg-muted-foreground/20 rounded mx-auto animate-pulse" />
                    </div>

                    <PricingPlansSkeleton />
                </div>
            </div>
        );
    }

    return (
        <div className="relative text-foreground overflow-hidden min-h-screen">
            {/* Animated background orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-400/20 dark:bg-teal-600/15 rounded-full blur-3xl animate-pulse"></div>
                <div
                    className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-300/15 dark:bg-teal-500/10 rounded-full blur-3xl animate-pulse"
                    style={{ animationDelay: '2s' }}
                ></div>
                <div
                    className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-400/15 dark:bg-cyan-600/10 rounded-full blur-3xl animate-pulse"
                    style={{ animationDelay: '4s' }}
                ></div>
            </div>

            <div className="max-w-7xl relative z-10">
                {/* Close button */}
                {showCloseButton && onClose && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 left-4 sm:top-8 sm:left-8 p-2 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 transition-all z-50"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}

                {/* Header */}
                <div className="text-center mb-4 sm:mb-10 animate-fade-in">
                    <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-light mb-2 sm:mb-4 bg-gradient-to-r from-gray-900 via-teal-700 to-teal-600 dark:from-white dark:via-teal-200 dark:to-cyan-200 bg-clip-text text-transparent px-3 sm:px-4">
                        Choose the Perfect Plan
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-base lg:text-lg max-w-5xl mx-auto leading-relaxed px-3 sm:px-4 mb-4 sm:mb-8">
                        Create stunning festival posters with AI in seconds.
                        {/* <br className="hidden sm:block" /> */}
                        Perfect for businesses, social media, and celebrations.
                    </p>

                    {/* Billing toggle - centered below subheader */}
                    <div className="flex justify-center">
                        <div className="inline-flex bg-teal-100/80 dark:bg-teal-950/50 rounded-full p-0.5 sm:p-1 backdrop-blur-xl shadow-xl">
                            <button
                                onClick={() => setBillingCycle('monthly')}
                                className={`px-3 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${billingCycle === 'monthly'
                                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/50'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setBillingCycle('yearly')}
                                className={`px-3 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${billingCycle === 'yearly'
                                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/50'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                            >
                                Annually
                            </button>
                        </div>
                    </div>
                </div>

                {/* Pricing Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 mt-8 items-stretch">
                    {allPlansToDisplay.map((plan, index) => {
                        const Icon = getIcon(plan.tier);
                        const gradient = getGradient(plan.tier, plan.planId);
                        const glowColor = getGlowColor(plan.tier);
                        const isCurrentPlan = plan.planId === currentPlanId;

                        return (
                            <div
                                key={plan._id}
                                className="relative flex flex-col h-full"
                                style={{
                                    animationDelay: `${index * 0.1}s`,
                                }}
                            >
                                {/* Current Plan badge - outside the card */}
                                {isCurrentPlan && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30">
                                        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-3 sm:px-4 py-1 rounded-full text-xs font-semibold shadow-lg shadow-green-500/50 flex items-center gap-1 whitespace-nowrap">
                                            <Check className="w-3 h-3" />
                                            ACTIVE PLAN
                                        </div>
                                    </div>
                                )}

                                {/* Popular badge - outside the card */}
                                {plan.isFeatured && !isCurrentPlan && (
                                    <div className="absolute hidden -top-3 left-1/2 -translate-x-1/2 z-30">
                                        <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white px-3 sm:px-4 py-1 rounded-full text-xs font-semibold shadow-lg shadow-teal-500/50 flex items-center gap-1 whitespace-nowrap">
                                            <Sparkles className="w-3 h-3" />
                                            MOST POPULAR
                                        </div>
                                    </div>
                                )}

                                <div
                                    onMouseEnter={() => setHoveredCard(index)}
                                    onMouseLeave={() => setHoveredCard(null)}
                                    className={`relative rounded-3xl overflow-hidden bg-white dark:bg-black/40 backdrop-blur-sm transition-all duration-500 hover:scale-105 flex flex-col h-full ${hoveredCard === index ? `shadow-2xl ${glowColor}` : 'shadow-xl'
                                        }`}
                                >

                                {/* Gradient background with animation */}
                                <div
                                    className={`absolute inset-0 bg-gradient-to-br ${gradient} ${
                                        plan.planId === 'enterprise' 
                                            ? 'opacity-30 dark:opacity-35' 
                                            : 'opacity-20 dark:opacity-20'
                                    } transition-opacity duration-500 ${
                                        hoveredCard === index 
                                            ? plan.planId === 'enterprise'
                                                ? 'opacity-40 dark:opacity-45'
                                                : 'opacity-30 dark:opacity-30'
                                            : ''
                                    }`}
                                ></div>

                                {/* Save badge */}
                                {plan.isFeatured && billingCycle === 'yearly' && (
                                    <div className="absolute top-3 sm:top-4 right-3 sm:right-4 bg-gradient-to-r from-gray-800 to-gray-900 dark:from-black dark:to-gray-900 text-white px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium z-10 shadow-lg">
                                        Save 25%
                                    </div>
                                )}
                                {plan.isFeatured && billingCycle === "monthly" && !plan.planId.toLowerCase().includes('max') && (
                                    <div className="absolute top-3 sm:top-4 right-3 sm:right-4 bg-gradient-to-r from-gray-800 to-gray-900 dark:from-black dark:to-gray-900 text-white px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium z-10 shadow-lg">
                                        Most Popular
                                    </div>
                                )}

                                {/* Content */}
                                <div className="relative p-5 sm:p-8 pb-6 sm:pb-10 flex flex-col h-full">
                                    {/* Decorative wave pattern with icon */}
                                    <div
                                        className={`h-24 hidden sm:h-32 mb-6 sm:mb-8 bg-gradient-to-br ${gradient} rounded-2xl ${
                                            plan.planId === 'enterprise'
                                                ? 'opacity-75 dark:opacity-80'
                                                : 'opacity-60 dark:opacity-60'
                                        } relative overflow-hidden transition-all duration-500 ${
                                            plan.planId === 'enterprise'
                                                ? 'hover:opacity-85 dark:hover:opacity-90'
                                                : 'hover:opacity-75 dark:hover:opacity-80'
                                        }`}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 dark:from-black/20 to-transparent"></div>
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                            <Icon
                                                className={`w-10 h-10 sm:w-12 sm:h-12 text-white/90 transition-transform duration-500 ${hoveredCard === index ? 'scale-110 rotate-12' : ''
                                                    }`}
                                            />
                                        </div>
                                    </div>

                                    <h2 className="text-xl sm:text-2xl font-light mb-2 sm:mb-3 flex items-center gap-2 text-gray-900 dark:text-white">
                                        {plan.name}
                                    </h2>
                                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-6 sm:mb-8 min-h-[40px] leading-relaxed">
                                        {plan.description}
                                    </p>

                                    <div className="mb-6 sm:mb-8">
                                        {plan.planId === 'enterprise' ? (
                                            <div className="text-2xl sm:text-3xl font-light text-gray-900 dark:text-white">
                                                Custom Pricing
                                            </div>
                                        ) : (
                                            <>
                                                <span className="text-3xl sm:text-4xl lg:text-4xl font-light bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                                                    ₹{plan.pricing.amount === 0
                                                        ? '0'
                                                        : plan.pricing.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </span>

                                                <span className="text-gray-600 dark:text-gray-400 ml-2 text-sm sm:text-base">
                                                    / {plan.pricing.interval === 'monthly' ? 'monthly' : 'yearly'}
                                                </span>
                                            </>
                                        )}
                                    </div>

                                    {/* Features - Only 3 key features */}
                                    <div className="mt-6 sm:mt-8 flex-grow">
                                        <h3 className="text-base sm:text-lg font-light mb-3 sm:mb-4 text-gray-800 dark:text-gray-200">
                                            What's included
                                        </h3>
                                        <div className="space-y-2 sm:space-y-3">
                                            {buildFeatureList(plan).map((feature, idx) => (
                                                <div key={idx} className="flex items-start gap-2 sm:gap-3 group">
                                                    <div className="bg-teal-200 dark:bg-white/5 p-1 rounded-full group-hover:bg-teal-300 dark:group-hover:bg-white/10 transition-colors flex-shrink-0">
                                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-teal-800 dark:text-gray-400 group-hover:text-teal-900 dark:group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-gray-800 dark:text-gray-300 text-xs sm:text-sm group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                                                        {feature}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Button at bottom */}
                                    <button
                                        onClick={() => handlePlanSelect(plan)}
                                        className={`w-full py-3 sm:py-3.5 rounded-xl font-semibold transition-all duration-300 transform hover:scale-[1.02] text-sm sm:text-base mt-6 sm:mt-8 ${
                                            isCurrentPlan || processingPlanId === plan._id
                                                ? 'bg-gray-300 dark:bg-gray-800 text-gray-500 cursor-not-allowed'
                                                : plan.planId === 'enterprise'
                                                ? 'bg-gradient-to-r from-sky-400 via-blue-400 to-cyan-400 hover:from-sky-500 hover:via-blue-500 hover:to-cyan-500 dark:from-sky-500 dark:via-blue-500 dark:to-cyan-500 dark:hover:from-sky-400 dark:hover:via-blue-400 dark:hover:to-cyan-400 text-white shadow-xl shadow-sky-400/50 dark:shadow-sky-500/50 hover:shadow-2xl'
                                                : plan.tier === 'basic'
                                                ? 'bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white shadow-lg shadow-purple-500/40 hover:shadow-xl'
                                                : plan.planId.toLowerCase().includes('max')
                                                ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg shadow-purple-500/40 hover:shadow-xl'
                                                : plan.tier === 'free'
                                                ? 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border-2 border-gray-300 dark:border-gray-600'
                                                : 'bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white shadow-lg shadow-teal-500/30 hover:shadow-xl'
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
                                        ) : plan.planId === 'enterprise' ? (
                                            'Contact Sales'
                                        ) : onPlanSelect ? (
                                            'Upgrade Now'
                                        ) : (
                                            'Subscribe Now'
                                        )}
                                    </button>
                                </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer CTA */}
                <div className="mt-12 hidden sm:mt-20 text-center animate-fade-in">
                    <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm sm:text-base">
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
