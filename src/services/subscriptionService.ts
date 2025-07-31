import type {
  Subscription,
  SubscriptionPlan,
  CreditTransaction,
  BillingHistory,
  PaymentMethod,
  UsageAnalytics,
  CreateSubscriptionRequest,
  UpdateSubscriptionRequest,
  RazorpayOptions,
  RazorpayResponse,
  ProrationPreview,
} from '../types/subscription';

// Mock API base URL - replace with actual API endpoint (unused in demo mode)
// const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

class SubscriptionService {
  // Demo data
  private demoSubscription: Subscription = {
    id: 'sub-demo-123',
    userId: 'user-demo-456',
    plan: 'pro',
    status: 'active',
    creditsPerMonth: 100,
    maxProfiles: 5,
    features: [
      'Advanced templates',
      'Priority support',
      'Custom branding',
      'Analytics dashboard',
      'API access'
    ],
    currentPeriodStart: new Date('2024-01-01'),
    currentPeriodEnd: new Date('2024-02-01'),
    razorpaySubscriptionId: 'rzp_sub_demo_123',
    razorpayCustomerId: 'cust_demo_456',
    cancelAtPeriodEnd: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15'),
  };

  private demoPlans: SubscriptionPlan[] = [
    {
      id: 'plan-free',
      name: 'free',
      displayName: 'Free Plan',
      price: 0,
      currency: 'INR',
      interval: 'month',
      creditsPerMonth: 10,
      maxProfiles: 1,
      features: [
        'Basic templates',
        'Email support',
        '10 credits per month',
        'Standard quality exports'
      ],
      description: 'Perfect for getting started',
      razorpayPlanId: '',
    },
    {
      id: 'plan-pro',
      name: 'pro',
      displayName: 'Pro Plan',
      price: 999,
      currency: 'INR',
      interval: 'month',
      creditsPerMonth: 100,
      maxProfiles: 5,
      features: [
        'Advanced templates',
        'Priority support',
        'Custom branding',
        '100 credits per month',
        'HD quality exports',
        'Analytics dashboard'
      ],
      description: 'Perfect for growing businesses',
      razorpayPlanId: 'rzp_plan_pro',
      popular: true,
    },
    {
      id: 'plan-enterprise',
      name: 'enterprise',
      displayName: 'Enterprise Plan',
      price: 2999,
      currency: 'INR',
      interval: 'month',
      creditsPerMonth: 500,
      maxProfiles: 20,
      features: [
        'All templates',
        '24/7 support',
        'White-label solution',
        '500 credits per month',
        '4K quality exports',
        'Advanced analytics',
        'API access',
        'Custom integrations'
      ],
      description: 'For large organizations',
      razorpayPlanId: 'rzp_plan_enterprise',
    },
  ];

  private demoCreditTransactions: CreditTransaction[] = [
    {
      id: 'tx-1',
      userId: 'user-demo-456',
      type: 'subscription',
      amount: 100,
      description: 'Monthly credit allocation - Pro Plan',
      relatedSubscriptionId: 'sub-demo-123',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: 'tx-2',
      userId: 'user-demo-456',
      type: 'spent',
      amount: -5,
      description: 'Poster generation - Business Template',
      relatedJobId: 'job-123',
      createdAt: new Date('2024-01-02'),
    },
    {
      id: 'tx-3',
      userId: 'user-demo-456',
      type: 'spent',
      amount: -3,
      description: 'Poster generation - Festival Template',
      relatedJobId: 'job-124',
      createdAt: new Date('2024-01-03'),
    },
    {
      id: 'tx-4',
      userId: 'user-demo-456',
      type: 'bonus',
      amount: 10,
      description: 'Welcome bonus credits',
      createdAt: new Date('2024-01-01'),
    },
  ];

  private demoBillingHistory: BillingHistory[] = [
    {
      id: 'bill-1',
      userId: 'user-demo-456',
      subscriptionId: 'sub-demo-123',
      razorpayPaymentId: 'pay_demo_123',
      amount: 999,
      currency: 'INR',
      status: 'paid',
      description: 'Pro Plan - Monthly Subscription',
      invoiceUrl: 'https://example.com/invoice-1.pdf',
      createdAt: new Date('2024-01-01'),
      paidAt: new Date('2024-01-01'),
    },
    {
      id: 'bill-2',
      userId: 'user-demo-456',
      subscriptionId: 'sub-demo-123',
      razorpayPaymentId: 'pay_demo_124',
      amount: 999,
      currency: 'INR',
      status: 'paid',
      description: 'Pro Plan - Monthly Subscription',
      invoiceUrl: 'https://example.com/invoice-2.pdf',
      createdAt: new Date('2023-12-01'),
      paidAt: new Date('2023-12-01'),
    },
    {
      id: 'bill-3',
      userId: 'user-demo-456',
      subscriptionId: 'sub-demo-123',
      razorpayPaymentId: 'pay_demo_125',
      amount: 999,
      currency: 'INR',
      status: 'failed',
      description: 'Pro Plan - Monthly Subscription',
      createdAt: new Date('2023-11-01'),
    },
  ];

  private demoPaymentMethods: PaymentMethod[] = [
    {
      id: 'pm-1',
      type: 'card',
      last4: '4242',
      brand: 'visa',
      expiryMonth: 12,
      expiryYear: 2025,
      isDefault: true,
      createdAt: new Date('2024-01-01'),
    },
    {
      id: 'pm-2',
      type: 'upi',
      last4: '9876',
      isDefault: false,
      createdAt: new Date('2024-01-05'),
    },
  ];

  private demoUsageAnalytics: UsageAnalytics = {
    period: 'current',
    creditsUsed: 32,
    creditsRemaining: 68,
    generationsCount: 16,
    averageCreditsPerGeneration: 2.0,
    topTemplateCategories: [
      { category: 'business', count: 8, creditsUsed: 20 },
      { category: 'festival', count: 5, creditsUsed: 8 },
      { category: 'social', count: 3, creditsUsed: 4 },
    ],
    dailyUsage: [
      { date: '2024-01-15', creditsUsed: 2, generationsCount: 1 },
      { date: '2024-01-16', creditsUsed: 5, generationsCount: 2 },
      { date: '2024-01-17', creditsUsed: 3, generationsCount: 1 },
      { date: '2024-01-18', creditsUsed: 8, generationsCount: 4 },
      { date: '2024-01-19', creditsUsed: 6, generationsCount: 3 },
      { date: '2024-01-20', creditsUsed: 4, generationsCount: 2 },
      { date: '2024-01-21', creditsUsed: 4, generationsCount: 3 },
    ],
  };

  private async delay(ms: number = 500): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Commented out for demo mode - would normally make real API calls
  // private async request<T>(
  //   endpoint: string,
  //   options: RequestInit = {}
  // ): Promise<T> {
  //   // Real API implementation would go here
  //   throw new Error('Demo mode - API calls disabled');
  // }

  // Subscription Management
  async getCurrentSubscription(): Promise<Subscription | null> {
    await this.delay();
    // Return demo subscription for Pro plan, or null for free plan demo
    return this.demoSubscription;
  }

  async getAvailablePlans(): Promise<SubscriptionPlan[]> {
    await this.delay();
    return this.demoPlans;
  }

  async createSubscription(data: CreateSubscriptionRequest): Promise<Subscription> {
    await this.delay();
    console.log('Demo: Creating subscription', data);
    
    // Find the selected plan
    const selectedPlan = this.demoPlans.find(plan => plan.id === data.planId);
    if (!selectedPlan) {
      throw new Error('Plan not found');
    }

    // Return updated subscription
    return {
      ...this.demoSubscription,
      plan: selectedPlan.name as any,
      creditsPerMonth: selectedPlan.creditsPerMonth,
      maxProfiles: selectedPlan.maxProfiles,
      features: selectedPlan.features,
      updatedAt: new Date(),
    };
  }

  async updateSubscription(data: UpdateSubscriptionRequest): Promise<Subscription> {
    await this.delay();
    console.log('Demo: Updating subscription', data);
    
    if (data.planId) {
      const selectedPlan = this.demoPlans.find(plan => plan.id === data.planId);
      if (selectedPlan) {
        this.demoSubscription = {
          ...this.demoSubscription,
          plan: selectedPlan.name as any,
          creditsPerMonth: selectedPlan.creditsPerMonth,
          maxProfiles: selectedPlan.maxProfiles,
          features: selectedPlan.features,
          updatedAt: new Date(),
        };
      }
    }

    if (data.cancelAtPeriodEnd !== undefined) {
      this.demoSubscription = {
        ...this.demoSubscription,
        cancelAtPeriodEnd: data.cancelAtPeriodEnd,
        updatedAt: new Date(),
      };
    }

    return this.demoSubscription;
  }

  async cancelSubscription(): Promise<void> {
    await this.delay();
    console.log('Demo: Cancelling subscription');
    
    this.demoSubscription = {
      ...this.demoSubscription,
      cancelAtPeriodEnd: true,
      updatedAt: new Date(),
    };
  }

  async reactivateSubscription(): Promise<Subscription> {
    await this.delay();
    console.log('Demo: Reactivating subscription');
    
    this.demoSubscription = {
      ...this.demoSubscription,
      cancelAtPeriodEnd: false,
      updatedAt: new Date(),
    };

    return this.demoSubscription;
  }

  async getProrationPreview(planId: string): Promise<ProrationPreview> {
    await this.delay();
    console.log('Demo: Getting proration preview for plan', planId);
    
    const selectedPlan = this.demoPlans.find(plan => plan.id === planId);
    const currentPlan = this.demoPlans.find(plan => plan.name === this.demoSubscription.plan);
    
    if (!selectedPlan || !currentPlan) {
      throw new Error('Plan not found');
    }

    const priceDifference = selectedPlan.price - currentPlan.price;
    const creditsDifference = selectedPlan.creditsPerMonth - currentPlan.creditsPerMonth;

    return {
      immediateCharge: Math.max(priceDifference * 0.5, 0), // Prorated amount
      nextBillingAmount: selectedPlan.price,
      nextBillingDate: new Date('2024-02-01'),
      creditsAdjustment: creditsDifference,
      description: `${priceDifference > 0 ? 'Upgrade' : 'Downgrade'} to ${selectedPlan.displayName} with prorated billing`,
    };
  }

  // Credit Management
  async getCreditBalance(): Promise<number> {
    await this.delay();
    return this.demoUsageAnalytics.creditsRemaining;
  }

  async getCreditTransactions(limit = 50, offset = 0): Promise<CreditTransaction[]> {
    await this.delay();
    console.log('Demo: Getting credit transactions', { limit, offset });
    return this.demoCreditTransactions.slice(offset, offset + limit);
  }

  async getUsageAnalytics(period: 'current' | 'last30days' | 'last90days' = 'current'): Promise<UsageAnalytics> {
    await this.delay();
    console.log('Demo: Getting usage analytics for period', period);
    
    // Modify data based on period for demo
    const baseAnalytics = { ...this.demoUsageAnalytics };
    
    if (period === 'last30days') {
      baseAnalytics.creditsUsed = 85;
      baseAnalytics.creditsRemaining = 15;
      baseAnalytics.generationsCount = 42;
    } else if (period === 'last90days') {
      baseAnalytics.creditsUsed = 245;
      baseAnalytics.creditsRemaining = 55;
      baseAnalytics.generationsCount = 122;
    }
    
    return baseAnalytics;
  }

  // Billing Management
  async getBillingHistory(limit = 20, offset = 0): Promise<BillingHistory[]> {
    await this.delay();
    console.log('Demo: Getting billing history', { limit, offset });
    return this.demoBillingHistory.slice(offset, offset + limit);
  }

  async downloadInvoice(billingId: string): Promise<Blob> {
    await this.delay();
    console.log('Demo: Downloading invoice', billingId);
    
    // Create a demo PDF blob
    const pdfContent = `Demo Invoice ${billingId}\n\nThis is a demo invoice for testing purposes.\nAmount: ₹999\nDate: ${new Date().toLocaleDateString()}\nStatus: Paid`;
    return new Blob([pdfContent], { type: 'application/pdf' });
  }

  // Payment Methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    await this.delay();
    return this.demoPaymentMethods;
  }

  async addPaymentMethod(paymentMethodId: string): Promise<PaymentMethod> {
    await this.delay();
    console.log('Demo: Adding payment method', paymentMethodId);
    
    const newMethod: PaymentMethod = {
      id: `pm-${Date.now()}`,
      type: 'card',
      last4: '1234',
      brand: 'mastercard',
      expiryMonth: 6,
      expiryYear: 2026,
      isDefault: false,
      createdAt: new Date(),
    };

    this.demoPaymentMethods.push(newMethod);
    return newMethod;
  }

  async removePaymentMethod(paymentMethodId: string): Promise<void> {
    await this.delay();
    console.log('Demo: Removing payment method', paymentMethodId);
    
    const index = this.demoPaymentMethods.findIndex(pm => pm.id === paymentMethodId);
    if (index > -1) {
      this.demoPaymentMethods.splice(index, 1);
    }
  }

  async setDefaultPaymentMethod(paymentMethodId: string): Promise<void> {
    await this.delay();
    console.log('Demo: Setting default payment method', paymentMethodId);
    
    // Update all methods to not be default
    this.demoPaymentMethods.forEach(pm => {
      pm.isDefault = pm.id === paymentMethodId;
    });
  }

  // Razorpay Integration
  async createRazorpayOrder(planId: string): Promise<{ orderId: string; amount: number; currency: string }> {
    await this.delay();
    console.log('Demo: Creating Razorpay order for plan', planId);
    
    const plan = this.demoPlans.find(p => p.id === planId);
    if (!plan) {
      throw new Error('Plan not found');
    }

    return {
      orderId: `order_demo_${Date.now()}`,
      amount: plan.price * 100, // Razorpay expects amount in paise
      currency: plan.currency,
    };
  }

  async verifyRazorpayPayment(response: RazorpayResponse): Promise<{ success: boolean; subscription?: Subscription }> {
    await this.delay();
    console.log('Demo: Verifying Razorpay payment', response);
    
    // Simulate successful payment verification
    return {
      success: true,
      subscription: this.demoSubscription,
    };
  }

  // Utility method to load Razorpay script
  loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  // Open Razorpay checkout
  async openRazorpayCheckout(options: RazorpayOptions): Promise<void> {
    await this.delay(1000); // Simulate payment processing time
    console.log('Demo: Opening Razorpay checkout', options);
    
    // Simulate successful payment for demo
    const demoResponse: RazorpayResponse = {
      razorpay_payment_id: `pay_demo_${Date.now()}`,
      razorpay_subscription_id: `sub_demo_${Date.now()}`,
      razorpay_signature: `sig_demo_${Date.now()}`,
    };

    // Call the success handler
    options.handler(demoResponse);
  }
}

// Extend Window interface for Razorpay
declare global {
  interface Window {
    Razorpay: any;
  }
}

export const subscriptionService = new SubscriptionService();