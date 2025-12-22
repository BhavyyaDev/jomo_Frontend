import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecoilRoot } from 'recoil';
import { BrowserRouter } from 'react-router-dom';
import { SubscriptionPlans } from '../../SubscriptionPlans';
import { PlanChangeModal } from '../../PlanChangeModal';
import { CancelSubscriptionModal } from '../../CancelSubscriptionModal';
import type {
  CurrentSubscriptionResponse,
  SubscriptionPlan,
  CreateSubscriptionResponse,
  VerificationResponse,
  UpgradeResponse,
  CancelResponse,
  RazorpayPaymentResponse,
} from '../../../types/subscription';

// Mock modules
let mockCallApi: any;

vi.mock('../../../services/apiService', () => ({
  useApiService: () => ({
    callApi: mockCallApi || vi.fn(),
  }),
}));

vi.mock('../../../contexts/AuthProvider', () => ({
  useAuth: () => ({
    user: {
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
    },
    isAuthenticated: true,
  }),
}));

vi.mock('../../../utils/toast', () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
    loading: vi.fn(() => 'toast-id'),
    dismiss: vi.fn(),
  },
}));

// Mock data
const mockPlans: SubscriptionPlan[] = [
  {
    id: 'plan-free',
    name: 'free',
    displayName: 'Free Plan',
    price: 0,
    currency: 'INR',
    interval: 'month',
    creditsPerMonth: 10,
    maxProfiles: 1,
    features: ['Basic templates', 'Community support'],
    description: 'Perfect for trying out',
    razorpayPlanId: 'rzp_plan_free',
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
    features: ['Advanced templates', 'Priority support', 'Custom branding'],
    description: 'Perfect for growing businesses',
    razorpayPlanId: 'rzp_plan_pro',
    popular: true,
  },
  {
    id: 'plan-max',
    name: 'max',
    displayName: 'Max Plan',
    price: 2999,
    currency: 'INR',
    interval: 'month',
    creditsPerMonth: 500,
    maxProfiles: 20,
    features: [
      'All templates',
      'Dedicated support',
      'API access',
      'White label',
    ],
    description: 'For enterprises',
    razorpayPlanId: 'rzp_plan_max',
  },
];

const mockCurrentSubscription: CurrentSubscriptionResponse = {
  success: true,
  subscription: {
    _id: 'sub-123',
    userId: 'user-123',
    status: 'active',
    currentPeriodStart: '2024-01-01T00:00:00.000Z',
    currentPeriodEnd: '2024-02-01T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    cancelledAt: null,
    scheduledChange: null,
    billing: {
      amount: 99900,
      currency: 'INR',
      interval: 'month',
      intervalCount: 1,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  plan: {
    _id: 'plan-pro',
    name: 'Pro Plan',
    planId: 'rzp_plan_pro',
    description: 'Perfect for growing businesses',
    pricing: {
      amount: 99900,
      currency: 'INR',
      interval: 'month',
    },
    features: {
      credits: {
        monthly: 100,
      },
      businessProfiles: {
        limit: 5,
      },
    },
    tier: 'pro',
  },
};

const mockCreateSubscriptionResponse: CreateSubscriptionResponse = {
  success: true,
  message: 'Subscription created successfully',
  subscription: {
    _id: 'sub-new-123',
    razorpaySubscriptionId: 'rzp_sub_123',
    short_url: 'https://rzp.io/i/test',
    status: 'created',
    billing: {
      amount: 99900,
      currency: 'INR',
      interval: 'month',
      intervalCount: 1,
    },
    totalCount: 12,
    paidCount: 0,
    remainingCount: 12,
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  plan: {
    _id: 'plan-pro',
    name: 'Pro Plan',
    planId: 'rzp_plan_pro',
    description: 'Perfect for growing businesses',
    pricing: {
      amount: 99900,
      currency: 'INR',
      interval: 'month',
    },
    features: {
      credits: {
        monthly: 100,
      },
    },
  },
};

const mockVerificationResponse: VerificationResponse = {
  success: true,
  verified: true,
  message: 'Payment verified successfully',
  data: {
    razorpay_payment_id: 'pay_123',
    razorpay_subscription_id: 'rzp_sub_123',
  },
};

// Mock Razorpay
let mockRazorpayInstance: any;
let mockRazorpayHandler: ((response: RazorpayPaymentResponse) => void) | null =
  null;
let mockRazorpayFailureHandler: ((error: any) => void) | null = null;
let mockRazorpayDismissHandler: (() => void) | null = null;

const createMockRazorpay = () => {
  mockRazorpayInstance = {
    open: vi.fn(),
    on: vi.fn((event: string, handler: any) => {
      if (event === 'payment.failed') {
        mockRazorpayFailureHandler = handler;
      }
    }),
  };

  (window as any).Razorpay = vi.fn((options: any) => {
    if (options) {
      mockRazorpayHandler = options.handler;
      mockRazorpayDismissHandler = options.modal?.ondismiss;
    }
    return mockRazorpayInstance;
  });

  // Add Razorpay script to document to simulate loaded state
  const script = document.createElement('script');
  script.id = 'razorpay-checkout-js';
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  document.body.appendChild(script);
};

// Helper to render with providers
const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <RecoilRoot>{component}</RecoilRoot>
    </BrowserRouter>
  );
};

// Helper to simulate successful payment
const simulateSuccessfulPayment = () => {
  if (mockRazorpayHandler) {
    mockRazorpayHandler({
      razorpay_payment_id: 'pay_123',
      razorpay_subscription_id: 'rzp_sub_123',
      razorpay_signature: 'sig_123',
    });
  }
};

// Helper to simulate payment failure
const simulatePaymentFailure = (error: any) => {
  if (mockRazorpayFailureHandler) {
    mockRazorpayFailureHandler(error);
  }
};

// Helper to simulate payment dismissal
const simulatePaymentDismissal = () => {
  if (mockRazorpayDismissHandler) {
    mockRazorpayDismissHandler();
  }
};

describe('Razorpay Subscription Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createMockRazorpay();

    // Mock environment variables
    vi.stubGlobal('import.meta', {
      env: {
        VITE_API_BASE_URL: 'http://localhost:3000',
        VITE_RAZORPAY_KEY_ID: 'rzp_test_123',
      },
    });

    // Mock callApi function
    mockCallApi = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    mockRazorpayHandler = null;
    mockRazorpayFailureHandler = null;
    mockRazorpayDismissHandler = null;

    // Clean up Razorpay script
    const script = document.getElementById('razorpay-checkout-js');
    if (script) {
      script.remove();
    }
    delete (window as any).Razorpay;
  });

  describe('Complete Subscription Creation Flow', () => {
    it('should complete full subscription flow from plan selection to payment verification', async () => {
      const user = userEvent.setup();

      // Mock API responses
      mockCallApi
        .mockResolvedValueOnce(mockCreateSubscriptionResponse)
        .mockResolvedValueOnce(mockVerificationResponse);

      const onPlanSelected = vi.fn();

      renderWithProviders(
        <SubscriptionPlans
          currentPlan='free'
          plans={mockPlans}
          onPlanSelected={onPlanSelected}
        />
      );

      // Step 1: User selects a plan
      const proPlanButton = screen.getByRole('button', {
        name: /subscribe to pro plan/i,
      });
      await user.click(proPlanButton);

      // Step 2: Verify subscription creation API call
      await waitFor(() => {
        expect(mockCallApi).toHaveBeenCalledWith(
          expect.stringContaining('/api/subscriptions/create'),
          expect.objectContaining({
            method: 'POST',
          })
        );
      });

      // Step 3: Verify Razorpay popup opens
      await waitFor(() => {
        expect(window.Razorpay).toHaveBeenCalled();
        expect(mockRazorpayInstance.open).toHaveBeenCalled();
      });

      // Step 4: Simulate successful payment
      simulateSuccessfulPayment();

      // Step 5: Verify payment verification API call
      await waitFor(() => {
        expect(mockCallApi).toHaveBeenCalledWith(
          expect.stringContaining('/api/subscriptions/verify'),
          expect.objectContaining({
            method: 'POST',
            body: expect.stringContaining('pay_123'),
          })
        );
      });

      // Step 6: Verify success callback
      await waitFor(
        () => {
          expect(onPlanSelected).toHaveBeenCalled();
        },
        { timeout: 3000 }
      );
    });

    it('should handle payment verification failure', async () => {
      const user = userEvent.setup();

      // Mock API responses - verification fails
      mockCallApi
        .mockResolvedValueOnce(mockCreateSubscriptionResponse)
        .mockRejectedValueOnce(new Error('Invalid signature'));

      renderWithProviders(
        <SubscriptionPlans
          currentPlan='free'
          plans={mockPlans}
          onPlanSelected={vi.fn()}
        />
      );

      const proPlanButton = screen.getByRole('button', {
        name: /subscribe to pro plan/i,
      });
      await user.click(proPlanButton);

      await waitFor(() => {
        expect(mockRazorpayInstance.open).toHaveBeenCalled();
      });

      simulateSuccessfulPayment();

      // Should show error message
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });
    });

    it('should handle Razorpay payment failure', async () => {
      const user = userEvent.setup();

      mockCallApi.mockResolvedValueOnce(mockCreateSubscriptionResponse);

      renderWithProviders(
        <SubscriptionPlans
          currentPlan='free'
          plans={mockPlans}
          onPlanSelected={vi.fn()}
        />
      );

      const proPlanButton = screen.getByRole('button', {
        name: /subscribe to pro plan/i,
      });
      await user.click(proPlanButton);

      await waitFor(() => {
        expect(mockRazorpayInstance.open).toHaveBeenCalled();
      });

      // Simulate payment failure
      simulatePaymentFailure({
        code: 'BAD_REQUEST_ERROR',
        description: 'Payment failed due to insufficient funds',
        source: 'customer',
        step: 'payment_authentication',
        reason: 'payment_failed',
      });

      // Should show error message
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/payment failed/i)).toBeInTheDocument();
      });
    });

    it('should handle payment popup dismissal', async () => {
      const user = userEvent.setup();

      mockCallApi.mockResolvedValueOnce(mockCreateSubscriptionResponse);

      renderWithProviders(
        <SubscriptionPlans
          currentPlan='free'
          plans={mockPlans}
          onPlanSelected={vi.fn()}
        />
      );

      const proPlanButton = screen.getByRole('button', {
        name: /subscribe to pro plan/i,
      });
      await user.click(proPlanButton);

      await waitFor(() => {
        expect(mockRazorpayInstance.open).toHaveBeenCalled();
      });

      // Simulate popup dismissal
      simulatePaymentDismissal();

      // Should show cancellation message
      await waitFor(() => {
        expect(screen.getByText(/payment was cancelled/i)).toBeInTheDocument();
      });
    });
  });

  describe('Plan Upgrade Flow', () => {
    it('should handle immediate upgrade successfully', async () => {
      const user = userEvent.setup();

      const mockUpgradeResponse: UpgradeResponse = {
        success: true,
        message: 'Subscription upgraded successfully',
        immediate: true,
        subscription: mockCurrentSubscription.subscription,
        oldPlan: mockCurrentSubscription.plan,
        newPlan: mockPlans[2],
        changeType: 'upgrade',
      };

      const onSuccess = vi.fn();

      renderWithProviders(
        <PlanChangeModal
          currentSubscription={mockCurrentSubscription}
          targetPlan={mockPlans[2]}
          isOpen={true}
          onClose={vi.fn()}
          onConfirm={async immediate => mockUpgradeResponse}
          onSuccess={onSuccess}
        />
      );

      // Check for immediate upgrade option
      const immediateCheckbox = screen.getByLabelText(
        /apply upgrade immediately/i
      );
      expect(immediateCheckbox).toBeInTheDocument();

      // Select immediate upgrade
      await user.click(immediateCheckbox);

      // Confirm upgrade
      const confirmButton = screen.getByRole('button', {
        name: /confirm upgrade/i,
      });
      await user.click(confirmButton);

      // Verify success callback
      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });

    it('should handle scheduled upgrade successfully', async () => {
      const user = userEvent.setup();

      const mockUpgradeResponse: UpgradeResponse = {
        success: true,
        message: 'Upgrade scheduled successfully',
        immediate: false,
        scheduled: true,
        subscription: mockCurrentSubscription.subscription,
        scheduledChange: {
          newPlan: 'plan-max',
          effectiveDate: '2024-02-01T00:00:00.000Z',
          changeType: 'upgrade',
        },
        oldPlan: mockCurrentSubscription.plan,
        newPlan: mockPlans[2],
        changeType: 'upgrade',
        effectiveDate: '2024-02-01T00:00:00.000Z',
      };

      const onSuccess = vi.fn();

      renderWithProviders(
        <PlanChangeModal
          currentSubscription={mockCurrentSubscription}
          targetPlan={mockPlans[2]}
          isOpen={true}
          onClose={vi.fn()}
          onConfirm={async immediate => mockUpgradeResponse}
          onSuccess={onSuccess}
        />
      );

      // Don't check immediate upgrade checkbox (default is scheduled)
      const confirmButton = screen.getByRole('button', {
        name: /confirm upgrade/i,
      });
      await user.click(confirmButton);

      // Verify success callback
      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });

  describe('Plan Downgrade Flow', () => {
    it('should handle scheduled downgrade successfully', async () => {
      const user = userEvent.setup();

      const mockDowngradeResponse: UpgradeResponse = {
        success: true,
        message: 'Downgrade scheduled successfully',
        immediate: false,
        scheduled: true,
        subscription: mockCurrentSubscription.subscription,
        scheduledChange: {
          newPlan: 'plan-free',
          effectiveDate: '2024-02-01T00:00:00.000Z',
          changeType: 'downgrade',
        },
        oldPlan: mockCurrentSubscription.plan,
        newPlan: mockPlans[0],
        changeType: 'downgrade',
        effectiveDate: '2024-02-01T00:00:00.000Z',
      };

      const onSuccess = vi.fn();

      renderWithProviders(
        <PlanChangeModal
          currentSubscription={mockCurrentSubscription}
          targetPlan={mockPlans[0]}
          isOpen={true}
          onClose={vi.fn()}
          onConfirm={async immediate => mockDowngradeResponse}
          onSuccess={onSuccess}
        />
      );

      // Should show downgrade notice
      expect(
        screen.getByText(/at the end of your current billing period/i)
      ).toBeInTheDocument();

      // Confirm downgrade
      const confirmButton = screen.getByRole('button', {
        name: /confirm downgrade/i,
      });
      await user.click(confirmButton);

      // Verify success callback
      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });

  describe('Subscription Cancellation Flow', () => {
    it('should handle cancellation at period end', async () => {
      const user = userEvent.setup();

      const mockCancelResponse: CancelResponse = {
        success: true,
        message: 'Subscription will be cancelled at period end',
        subscription: {
          ...mockCurrentSubscription.subscription,
          cancelAtPeriodEnd: true,
        },
        cancelledImmediately: false,
      };

      const onSuccess = vi.fn();

      renderWithProviders(
        <CancelSubscriptionModal
          subscription={mockCurrentSubscription}
          isOpen={true}
          onClose={vi.fn()}
          onConfirm={async (immediately, reason) => mockCancelResponse}
          onSuccess={onSuccess}
        />
      );

      // Select cancel at period end option (it's the default, so just verify it's selected)
      const periodEndOption = screen.getByLabelText(/cancel at period end/i);
      expect(periodEndOption).toBeChecked();

      // Confirm cancellation
      const confirmButton = screen.getByRole('button', {
        name: /confirm period end cancellation/i,
      });
      await user.click(confirmButton);

      // Verify success callback
      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });

    it('should handle immediate cancellation', async () => {
      const user = userEvent.setup();

      const mockCancelResponse: CancelResponse = {
        success: true,
        message: 'Subscription cancelled immediately',
        subscription: {
          ...mockCurrentSubscription.subscription,
          status: 'cancelled',
          cancelAtPeriodEnd: false,
        },
        cancelledImmediately: true,
      };

      const onSuccess = vi.fn();

      renderWithProviders(
        <CancelSubscriptionModal
          subscription={mockCurrentSubscription}
          isOpen={true}
          onClose={vi.fn()}
          onConfirm={async (immediately, reason) => mockCancelResponse}
          onSuccess={onSuccess}
        />
      );

      // Select immediate cancellation option
      const immediateOption = screen.getByLabelText(/cancel immediately/i);
      await user.click(immediateOption);

      // Add cancellation reason
      const reasonTextarea = screen.getByLabelText(/reason for cancellation/i);
      await user.type(reasonTextarea, 'No longer needed');

      // Confirm cancellation
      const confirmButton = screen.getByRole('button', {
        name: /confirm immediate cancellation/i,
      });
      await user.click(confirmButton);

      // Verify success callback
      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });

  describe('Error Scenarios', () => {
    it('should handle network errors gracefully', async () => {
      const user = userEvent.setup();

      // Mock network error
      mockCallApi.mockRejectedValueOnce(new Error('Network error'));

      renderWithProviders(
        <SubscriptionPlans
          currentPlan='free'
          plans={mockPlans}
          onPlanSelected={vi.fn()}
        />
      );

      const proPlanButton = screen.getByRole('button', {
        name: /subscribe to pro plan/i,
      });
      await user.click(proPlanButton);

      // Should show error message
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });
    });

    it('should handle API errors with proper status codes', async () => {
      const user = userEvent.setup();

      // Mock 409 conflict error (already has subscription)
      mockCallApi.mockRejectedValueOnce(
        new Error('You already have an active subscription')
      );

      renderWithProviders(
        <SubscriptionPlans
          currentPlan='free'
          plans={mockPlans}
          onPlanSelected={vi.fn()}
        />
      );

      const proPlanButton = screen.getByRole('button', {
        name: /subscribe to pro plan/i,
      });
      await user.click(proPlanButton);

      // Should show error message
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });
    });
  });

  describe('Razorpay SDK Loading', () => {
    it('should show loading state while Razorpay SDK loads', async () => {
      // Remove Razorpay from window to simulate loading
      delete (window as any).Razorpay;
      const script = document.getElementById('razorpay-checkout-js');
      if (script) {
        script.remove();
      }

      renderWithProviders(
        <SubscriptionPlans
          currentPlan='free'
          plans={mockPlans}
          onPlanSelected={vi.fn()}
        />
      );

      // Should show loading notice
      expect(screen.getByText(/loading payment system/i)).toBeInTheDocument();

      // Buttons should be disabled
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        if (button.textContent !== 'Current Plan') {
          expect(button).toBeDisabled();
        }
      });
    });

    it('should enable buttons after Razorpay SDK loads', async () => {
      createMockRazorpay();

      renderWithProviders(
        <SubscriptionPlans
          currentPlan='free'
          plans={mockPlans}
          onPlanSelected={vi.fn()}
        />
      );

      // Wait for Razorpay to load
      await waitFor(() => {
        expect(
          screen.queryByText(/loading payment system/i)
        ).not.toBeInTheDocument();
      });

      // Buttons should be enabled
      const subscribeButtons = screen.getAllByRole('button', {
        name: /subscribe to/i,
      });
      subscribeButtons.forEach(button => {
        expect(button).not.toBeDisabled();
      });
    });
  });
});
