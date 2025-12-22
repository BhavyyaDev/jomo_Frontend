import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApiService } from '../services/apiService';
import { useRazorpay } from './useRazorpay';
import { subscriptionService } from '../services/subscriptionService';
import { defaultNotify } from '../utils/subscriptionErrors';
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
  RazorpayCheckoutOptions,
  RazorpayPaymentResponse,
} from '../types/subscription';

// User info for Razorpay prefill
export interface UserInfo {
  name?: string;
  email?: string;
  contact?: string;
}

// Subscription data for Razorpay checkout
export interface SubscriptionData {
  subscriptionId: string;
  planName: string;
  planDescription: string;
  amount: number;
  currency: string;
}

export interface UseSubscriptionServiceReturn {
  getAvailablePlans: () => Promise<SubscriptionPlan[]>;
  getCurrentSubscription: () => Promise<CurrentSubscriptionResponse | null>;
  createSubscription: (
    planId: string,
    options?: { customerNotify?: boolean; notes?: Record<string, any> }
  ) => Promise<CreateSubscriptionResponse>;
  verifyPayment: (
    paymentData: PaymentVerificationData
  ) => Promise<VerificationResponse>;
  upgradeSubscription: (
    newPlanId: string,
    immediate: boolean,
    reason?: string
  ) => Promise<UpgradeResponse>;
  cancelSubscription: (reason?: string) => Promise<CancelResponse>;
  openRazorpayCheckout: (
    subscriptionData: SubscriptionData,
    userInfo: UserInfo,
    onSuccess: (response: RazorpayPaymentResponse) => void,
    onFailure?: (error: any) => void,
    onDismiss?: () => void
  ) => void;
  razorpayLoaded: boolean;
}

/**
 * Custom hook for subscription service operations
 * Provides wrapper methods for all subscription API calls with authentication
 * and Razorpay checkout integration
 */
export function useSubscriptionService(): UseSubscriptionServiceReturn {
  const { callApi } = useApiService();
  const { loaded: razorpayLoaded, Razorpay } = useRazorpay();
  const navigate = useNavigate();

  // Set up error handlers for the subscription service
  useEffect(() => {
    subscriptionService.setErrorHandlers({
      onNavigate: (path: string) => {
        navigate(path);
      },
      onNotify: (
        message: string,
        type: 'error' | 'warning' | 'info' | 'success'
      ) => {
        // Use default notify for now (console logging)
        // This can be replaced with a proper toast notification library
        defaultNotify(message, type);
      },
    });
  }, [navigate]);

  // Get available subscription plans (requires auth)
  const getAvailablePlans = useCallback(async (): Promise<
    SubscriptionPlan[]
  > => {
    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/api/plans`;

      const response = await callApi<{
        success: boolean;
        plans: SubscriptionPlan[];
      }>(url, {
        method: 'GET',
      });

      // Extract plans array from response
      return response.plans || [];
    } catch (error) {
      console.error('Failed to fetch available plans:', error);
      throw error;
    }
  }, [callApi]);

  // Get current user's subscription (requires auth)
  const getCurrentSubscription =
    useCallback(async (): Promise<CurrentSubscriptionResponse | null> => {
      try {
        // Use callApi to get the token automatically
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/subscriptions/current`;

        try {
          const response = await callApi<CurrentSubscriptionResponse>(url, {
            method: 'GET',
          });
          return response;
        } catch (error: any) {
          // Handle 404 as no subscription
          if (error.message?.includes('404')) {
            return null;
          }
          throw error;
        }
      } catch (error) {
        console.error('Failed to fetch current subscription:', error);
        throw error;
      }
    }, [callApi]);

  // Create a new subscription (requires auth)
  const createSubscription = useCallback(
    async (
      planId: string,
      options?: { customerNotify?: boolean; notes?: Record<string, any> }
    ): Promise<CreateSubscriptionResponse> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/subscriptions/create`;

        const response = await callApi<CreateSubscriptionResponse>(url, {
          method: 'POST',
          body: JSON.stringify({
            planId,
            customerNotify: options?.customerNotify,
            notes: options?.notes,
          }),
        });

        if (!response.success) {
          throw new Error(response.message || 'Failed to create subscription');
        }

        return response;
      } catch (error) {
        console.error('Failed to create subscription:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Verify payment after Razorpay checkout (requires auth)
  const verifyPayment = useCallback(
    async (
      paymentData: PaymentVerificationData
    ): Promise<VerificationResponse> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/subscriptions/verify`;

        const response = await callApi<VerificationResponse>(url, {
          method: 'POST',
          body: JSON.stringify(paymentData),
        });

        if (!response.success || !response.verified) {
          throw new Error(response.message || 'Payment verification failed');
        }

        return response;
      } catch (error) {
        console.error('Failed to verify payment:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Upgrade or downgrade subscription (requires auth)
  const upgradeSubscription = useCallback(
    async (
      newPlanId: string,
      immediate: boolean,
      reason?: string
    ): Promise<UpgradeResponse> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/subscriptions/upgrade`;

        const upgradeData: UpgradeRequest = {
          newPlanId,
          immediate,
          reason,
        };

        const response = await callApi<UpgradeResponse>(url, {
          method: 'POST',
          body: JSON.stringify(upgradeData),
        });

        if (!response.success) {
          throw new Error(response.message || 'Failed to upgrade subscription');
        }

        return response;
      } catch (error) {
        console.error('Failed to upgrade subscription:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Cancel subscription (requires auth)
  // Note: Cancellation always happens at cycle end (cancel_at_cycle_end: true)
  const cancelSubscription = useCallback(
    async (reason?: string): Promise<CancelResponse> => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/api/subscriptions/cancel`;

        const cancelData: CancelRequest = {
          reason,
        };

        const response = await callApi<CancelResponse>(url, {
          method: 'POST',
          body: JSON.stringify(cancelData),
        });

        if (!response.success) {
          throw new Error(response.message || 'Failed to cancel subscription');
        }

        return response;
      } catch (error) {
        console.error('Failed to cancel subscription:', error);
        throw error;
      }
    },
    [callApi]
  );

  // Open Razorpay checkout popup
  const openRazorpayCheckout = useCallback(
    (
      subscriptionData: SubscriptionData,
      userInfo: UserInfo,
      onSuccess: (response: RazorpayPaymentResponse) => void,
      onFailure?: (error: any) => void,
      onDismiss?: () => void
    ): void => {
      if (!razorpayLoaded || !Razorpay) {
        const error = new Error('Razorpay SDK not loaded. Please try again.');
        console.error(error);
        onFailure?.(error);
        return;
      }

      const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (
        !razorpayKeyId ||
        razorpayKeyId === 'rzp_test_xxxxxxxxxx' ||
        !razorpayKeyId.startsWith('rzp_')
      ) {
        const error = new Error(
          'Razorpay Key ID not configured properly. Please add a valid Razorpay key to your .env file.'
        );
        console.error(error);
        onFailure?.(error);
        return;
      }

      // Configure Razorpay checkout options
      const options: RazorpayCheckoutOptions = {
        key: razorpayKeyId,
        subscription_id: subscriptionData.subscriptionId,
        name: 'Jomobit',
        description: `${subscriptionData.planName} - ${subscriptionData.planDescription}`,
        image: '/logo.png', // Optional: Add your logo
        handler: (response: RazorpayPaymentResponse) => {
          console.log('Payment successful:', response);
          onSuccess(response);
        },
        prefill: {
          name: userInfo.name,
          email: userInfo.email,
          contact: userInfo.contact,
        },
        notes: {
          plan_name: subscriptionData.planName,
        },
        theme: {
          color: '#3B82F6', // Primary blue color
        },
        modal: {
          ondismiss: () => {
            console.log('Payment popup dismissed');
            onDismiss?.();
          },
        },
      };

      try {
        // Create and open Razorpay checkout
        const razorpayInstance = new Razorpay(options);

        // Handle payment failure
        razorpayInstance.on('payment.failed', (response: any) => {
          console.error('Payment failed:', response.error);
          const error = {
            code: response.error.code,
            description: response.error.description,
            source: response.error.source,
            step: response.error.step,
            reason: response.error.reason,
            metadata: response.error.metadata,
          };
          onFailure?.(error);
        });

        // Open the checkout popup
        razorpayInstance.open();
      } catch (error) {
        console.error('Failed to open Razorpay checkout:', error);
        onFailure?.(error);
      }
    },
    [razorpayLoaded, Razorpay]
  );

  return {
    getAvailablePlans,
    getCurrentSubscription,
    createSubscription,
    verifyPayment,
    upgradeSubscription,
    cancelSubscription,
    openRazorpayCheckout,
    razorpayLoaded,
  };
}
