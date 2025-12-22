export interface Subscription {
  id: string;
  userId: string;
  plan: 'free' | 'basic' | 'pro' | 'enterprise';
  status: 'active' | 'cancelled' | 'expired' | 'past_due';
  creditsPerMonth: number;
  maxProfiles: number;
  features: string[];
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  razorpaySubscriptionId?: string;
  razorpayCustomerId?: string;
  cancelAtPeriodEnd?: boolean;
  trialEnd?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  displayName: string;
  price: number;
  currency: 'INR' | 'USD';
  interval: 'month' | 'year';
  creditsPerMonth: number;
  maxProfiles: number;
  features: string[];
  popular?: boolean;
  description: string;
  razorpayPlanId: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  type: 'earned' | 'spent' | 'refunded' | 'bonus' | 'subscription';
  amount: number;
  description: string;
  relatedJobId?: string;
  relatedSubscriptionId?: string;
  createdAt: Date;
}

export interface BillingHistory {
  id: string;
  userId: string;
  subscriptionId: string;
  razorpayPaymentId: string;
  amount: number;
  currency: string;
  status: 'paid' | 'failed' | 'pending' | 'refunded';
  description: string;
  invoiceUrl?: string;
  createdAt: Date;
  paidAt?: Date;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'upi' | 'netbanking' | 'wallet';
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
  createdAt: Date;
}

export interface UsageAnalytics {
  period: 'current' | 'last30days' | 'last90days';
  creditsUsed: number;
  creditsRemaining: number;
  generationsCount: number;
  averageCreditsPerGeneration: number;
  topTemplateCategories: Array<{
    category: string;
    count: number;
    creditsUsed: number;
  }>;
  dailyUsage: Array<{
    date: string;
    creditsUsed: number;
    generationsCount: number;
  }>;
}

export interface CreateSubscriptionRequest {
  planId: string;
  paymentMethodId?: string;
  couponCode?: string;
}

export interface UpdateSubscriptionRequest {
  planId?: string;
  cancelAtPeriodEnd?: boolean;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  subscription_id?: string;
  customer_id?: string;
  handler: (response: RazorpayResponse) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_subscription_id?: string;
  razorpay_signature: string;
}

export interface ProrationPreview {
  immediateCharge: number;
  nextBillingAmount: number;
  nextBillingDate: Date;
  creditsAdjustment: number;
  description: string;
}

// API Response Types for Razorpay Integration

export interface PaymentVerificationData {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}

export interface VerificationResponse {
  success: boolean;
  verified: boolean;
  message: string;
  data?: {
    razorpay_payment_id: string;
    razorpay_subscription_id: string;
  };
}

export interface UpgradeRequest {
  newPlanId: string;
  immediate: boolean;
  reason?: string;
}

export interface UpgradeResponse {
  success: boolean;
  message: string;
  immediate: boolean;
  scheduled?: boolean;
  subscription: any;
  scheduledChange?: {
    newPlan: string;
    effectiveDate: string;
    changeType: string;
  };
  oldPlan: any;
  newPlan: any;
  changeType: string;
  effectiveDate?: string;
}

export interface CancelRequest {
  reason?: string;
}

export interface CancelResponse {
  success: boolean;
  message: string;
  subscription: {
    _id: string;
    status: string;
    cancelAtPeriodEnd: boolean;
    accessUntil: string;
    cancellationReason?: string;
  };
}

export interface CreateSubscriptionResponse {
  success: boolean;
  message: string;
  subscription: {
    _id: string;
    razorpaySubscriptionId: string;
    short_url: string;
    status: string;
    billing: {
      amount: number;
      currency: string;
      interval: string;
      intervalCount: number;
    };
    totalCount: number;
    paidCount: number;
    remainingCount: number;
    createdAt: string;
  };
  plan: {
    _id: string;
    name: string;
    planId: string;
    description: string;
    pricing: {
      amount: number;
      currency: string;
      interval: string;
    };
    features: {
      credits: {
        monthly: number;
      };
    };
  };
}

export interface CurrentSubscriptionResponse {
  success: boolean;
  subscription: {
    _id: string;
    userId: string;
    status: string;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
    cancelledAt: string | null;
    scheduledChange: {
      newPlan: string;
      effectiveDate: string;
      changeType: string;
    } | null;
    billing: {
      amount: number;
      currency: string;
      interval: string;
      intervalCount: number;
    };
    createdAt: string;
    updatedAt: string;
  };
  plan: {
    _id: string;
    name: string;
    planId: string;
    description: string;
    pricing: {
      amount: number;
      currency: string;
      interval: string;
    };
    features: {
      credits: {
        monthly: number;
      };
      businessProfiles: {
        limit: number;
      };
    };
    tier: string;
  };
}

export interface RazorpayCheckoutOptions {
  key: string;
  subscription_id: string;
  name: string;
  description: string;
  image?: string;
  handler: (response: RazorpayPaymentResponse) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, any>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}
