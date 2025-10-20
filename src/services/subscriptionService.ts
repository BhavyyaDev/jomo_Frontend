import type {
  SubscriptionPlan,
  CreateSubscriptionResponse,
  CurrentSubscriptionResponse,
  PaymentVerificationData,
  VerificationResponse,
  UpgradeRequest,
  UpgradeResponse,
  CancelRequest,
  CancelResponse,
} from '../types/subscription';
import { createSubscriptionError, handleSubscriptionError, type ErrorHandlerOptions } from '../utils/subscriptionErrors';

// API base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

/**
 * Subscription Service
 * Handles all subscription-related API calls with Razorpay integration
 */
class SubscriptionService {
  private errorHandlerOptions: ErrorHandlerOptions = {};

  /**
   * Set error handler options for navigation and notifications
   */
  setErrorHandlers(options: ErrorHandlerOptions) {
    this.errorHandlerOptions = options;
  }
  /**
   * Get available subscription plans
   * Requires authentication
   */
  async getAvailablePlans(token: string): Promise<SubscriptionPlan[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/plans`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await createSubscriptionError(response);
        throw handleSubscriptionError(error, this.errorHandlerOptions);
      }

      const data = await response.json();
      return this.transformPlansResponse(data);
    } catch (error) {
      throw handleSubscriptionError(error, this.errorHandlerOptions);
    }
  }

  /**
   * Get current user's subscription
   * Requires authentication
   */
  async getCurrentSubscription(token: string): Promise<CurrentSubscriptionResponse | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/current`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      // Handle 404 as no subscription (return null without error)
      if (response.status === 404) {
        const data = await response.json();
        if (data.error === 'NO_ACTIVE_SUBSCRIPTION') {
          return null;
        }
      }

      if (!response.ok) {
        const error = await createSubscriptionError(response);
        throw handleSubscriptionError(error, this.errorHandlerOptions);
      }

      const data = await response.json();
      return data as CurrentSubscriptionResponse;
    } catch (error) {
      throw handleSubscriptionError(error, this.errorHandlerOptions);
    }
  }

  /**
   * Create a new subscription
   * Requires authentication
   */
  async createSubscription(
    token: string,
    planId: string,
    options?: {
      customerNotify?: boolean;
      notes?: Record<string, any>;
    }
  ): Promise<CreateSubscriptionResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          planId,
          customerNotify: options?.customerNotify,
          notes: options?.notes,
        }),
      });

      if (!response.ok) {
        const error = await createSubscriptionError(response);
        throw handleSubscriptionError(error, this.errorHandlerOptions);
      }

      const data = await response.json();
      return data as CreateSubscriptionResponse;
    } catch (error) {
      throw handleSubscriptionError(error, this.errorHandlerOptions);
    }
  }

  /**
   * Verify payment after Razorpay checkout
   * Requires authentication
   */
  async verifyPayment(
    token: string,
    paymentData: PaymentVerificationData
  ): Promise<VerificationResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(paymentData),
      });

      if (!response.ok) {
        const error = await createSubscriptionError(response);
        throw handleSubscriptionError(error, this.errorHandlerOptions);
      }

      const data = await response.json();
      return data as VerificationResponse;
    } catch (error) {
      throw handleSubscriptionError(error, this.errorHandlerOptions);
    }
  }

  /**
   * Upgrade or downgrade subscription
   * Requires authentication
   */
  async upgradeSubscription(
    token: string,
    upgradeData: UpgradeRequest
  ): Promise<UpgradeResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/upgrade`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(upgradeData),
      });

      if (!response.ok) {
        const error = await createSubscriptionError(response);
        throw handleSubscriptionError(error, this.errorHandlerOptions);
      }

      const data = await response.json();
      return data as UpgradeResponse;
    } catch (error) {
      throw handleSubscriptionError(error, this.errorHandlerOptions);
    }
  }

  /**
   * Cancel subscription
   * Requires authentication
   */
  async cancelSubscription(
    token: string,
    cancelData: CancelRequest
  ): Promise<CancelResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(cancelData),
      });

      if (!response.ok) {
        const error = await createSubscriptionError(response);
        throw handleSubscriptionError(error, this.errorHandlerOptions);
      }

      const data = await response.json();
      return data as CancelResponse;
    } catch (error) {
      throw handleSubscriptionError(error, this.errorHandlerOptions);
    }
  }

  /**
   * Transform API plans response to internal SubscriptionPlan type
   */
  private transformPlansResponse(data: any): SubscriptionPlan[] {
    // If data is already in the correct format, return as is
    if (Array.isArray(data)) {
      return data.map(plan => this.transformPlan(plan));
    }

    // If data has a plans property
    if (data.plans && Array.isArray(data.plans)) {
      return data.plans.map((plan: any) => this.transformPlan(plan));
    }

    // If data has a success property and plans
    if (data.success && data.plans) {
      return data.plans.map((plan: any) => this.transformPlan(plan));
    }

    return [];
  }

  /**
   * Transform a single plan to internal format
   */
  private transformPlan(plan: any): SubscriptionPlan {
    return {
      id: plan._id || plan.id,
      name: plan.name || plan.planId,
      displayName: plan.displayName || plan.name,
      price: plan.pricing?.amount || plan.price || 0,
      currency: (plan.pricing?.currency || plan.currency || 'INR') as 'INR' | 'USD',
      interval: (plan.pricing?.interval || plan.interval || 'month') as 'month' | 'year',
      creditsPerMonth: plan.features?.credits?.monthly || plan.creditsPerMonth || 0,
      maxProfiles: plan.features?.businessProfiles?.limit || plan.maxProfiles || 1,
      features: plan.features?.list || plan.features || [],
      popular: plan.popular || false,
      description: plan.description || '',
      razorpayPlanId: plan.planId || plan.razorpayPlanId || '',
    };
  }
}

// Export singleton instance
export const subscriptionService = new SubscriptionService();
