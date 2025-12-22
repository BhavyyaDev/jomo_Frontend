import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SubscriptionPlans } from '../SubscriptionPlans';
import { subscriptionService } from '../../services';
import { SubscriptionPlan } from '../../types';

// Mock the subscription service
jest.mock('../../services', () => ({
  subscriptionService: {
    getProrationPreview: jest.fn(),
    createRazorpayOrder: jest.fn(),
    openRazorpayCheckout: jest.fn(),
    verifyRazorpayPayment: jest.fn(),
  },
}));

const mockSubscriptionService = subscriptionService as jest.Mocked<
  typeof subscriptionService
>;

describe('SubscriptionPlans', () => {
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
      features: ['Basic templates', 'Email support'],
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
      features: ['Advanced templates', 'Priority support', 'Custom branding'],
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
      features: ['All templates', '24/7 support', 'API access', 'White-label'],
      description: 'For large organizations',
      razorpayPlanId: 'rzp_plan_enterprise',
    },
  ];

  const mockOnPlanSelected = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render all available plans', () => {
    render(
      <SubscriptionPlans
        currentPlan='free'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    expect(screen.getByText('Free Plan')).toBeInTheDocument();
    expect(screen.getByText('Pro Plan')).toBeInTheDocument();
    expect(screen.getByText('Enterprise Plan')).toBeInTheDocument();
  });

  it('should highlight the current plan', () => {
    render(
      <SubscriptionPlans
        currentPlan='pro'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    expect(screen.getByText('Current Plan')).toBeInTheDocument();
  });

  it('should show popular badge for popular plans', () => {
    render(
      <SubscriptionPlans
        currentPlan='free'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    expect(screen.getByText('Most Popular')).toBeInTheDocument();
  });

  it('should display plan features correctly', () => {
    render(
      <SubscriptionPlans
        currentPlan='free'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    expect(screen.getByText('Advanced templates')).toBeInTheDocument();
    expect(screen.getByText('Priority support')).toBeInTheDocument();
    expect(screen.getByText('Custom branding')).toBeInTheDocument();
  });

  it('should display plan pricing correctly', () => {
    render(
      <SubscriptionPlans
        currentPlan='free'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    expect(screen.getByText('₹999')).toBeInTheDocument();
    expect(screen.getByText('₹2999')).toBeInTheDocument();
  });

  it('should handle free to paid plan upgrade', async () => {
    mockSubscriptionService.createRazorpayOrder.mockResolvedValue({
      orderId: 'order_123',
      amount: 99900,
      currency: 'INR',
    });

    mockSubscriptionService.openRazorpayCheckout.mockImplementation(
      async options => {
        // Simulate successful payment
        options.handler({
          razorpay_payment_id: 'pay_123',
          razorpay_signature: 'sig_123',
        });
      }
    );

    mockSubscriptionService.verifyRazorpayPayment.mockResolvedValue({
      success: true,
    });

    render(
      <SubscriptionPlans
        currentPlan='free'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    const upgradeButton = screen.getAllByText('Upgrade Now')[0];
    fireEvent.click(upgradeButton);

    await waitFor(() => {
      expect(mockSubscriptionService.createRazorpayOrder).toHaveBeenCalledWith(
        'plan-pro'
      );
    });

    await waitFor(() => {
      expect(mockSubscriptionService.openRazorpayCheckout).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockOnPlanSelected).toHaveBeenCalled();
    });
  });

  it('should show proration preview for plan changes', async () => {
    const mockProration = {
      immediateCharge: 500,
      nextBillingAmount: 2999,
      nextBillingDate: new Date('2024-02-01'),
      creditsAdjustment: 400,
      description: 'Upgrade to Enterprise Plan with prorated billing',
    };

    mockSubscriptionService.getProrationPreview.mockResolvedValue(
      mockProration
    );

    render(
      <SubscriptionPlans
        currentPlan='pro'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    const switchButton = screen.getByText('Switch Plan');
    fireEvent.click(switchButton);

    await waitFor(() => {
      expect(screen.getByText('Confirm Plan Change')).toBeInTheDocument();
    });

    expect(screen.getByText('Enterprise Plan')).toBeInTheDocument();
    expect(screen.getByText('₹500')).toBeInTheDocument();
    expect(screen.getByText('₹2999')).toBeInTheDocument();
    expect(screen.getByText('+400')).toBeInTheDocument();
  });

  it('should handle proration confirmation', async () => {
    const mockProration = {
      immediateCharge: 500,
      nextBillingAmount: 2999,
      nextBillingDate: new Date('2024-02-01'),
      creditsAdjustment: 400,
      description: 'Upgrade to Enterprise Plan',
    };

    mockSubscriptionService.getProrationPreview.mockResolvedValue(
      mockProration
    );
    mockSubscriptionService.createRazorpayOrder.mockResolvedValue({
      orderId: 'order_123',
      amount: 50000,
      currency: 'INR',
    });

    render(
      <SubscriptionPlans
        currentPlan='pro'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    // Click switch plan
    const switchButton = screen.getByText('Switch Plan');
    fireEvent.click(switchButton);

    await waitFor(() => {
      expect(screen.getByText('Confirm Plan Change')).toBeInTheDocument();
    });

    // Confirm the change
    const confirmButton = screen.getByText('Confirm Change');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(mockSubscriptionService.createRazorpayOrder).toHaveBeenCalledWith(
        'plan-enterprise'
      );
    });
  });

  it('should handle proration cancellation', async () => {
    const mockProration = {
      immediateCharge: 500,
      nextBillingAmount: 2999,
      nextBillingDate: new Date('2024-02-01'),
      creditsAdjustment: 400,
      description: 'Upgrade to Enterprise Plan',
    };

    mockSubscriptionService.getProrationPreview.mockResolvedValue(
      mockProration
    );

    render(
      <SubscriptionPlans
        currentPlan='pro'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    // Click switch plan
    const switchButton = screen.getByText('Switch Plan');
    fireEvent.click(switchButton);

    await waitFor(() => {
      expect(screen.getByText('Confirm Plan Change')).toBeInTheDocument();
    });

    // Cancel the change
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByText('Confirm Plan Change')).not.toBeInTheDocument();
    });
  });

  it('should handle payment errors', async () => {
    mockSubscriptionService.createRazorpayOrder.mockRejectedValue(
      new Error('Payment failed')
    );

    render(
      <SubscriptionPlans
        currentPlan='free'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    const upgradeButton = screen.getAllByText('Upgrade Now')[0];
    fireEvent.click(upgradeButton);

    await waitFor(() => {
      expect(screen.getByText('Payment failed')).toBeInTheDocument();
    });
  });

  it('should disable current plan button', () => {
    render(
      <SubscriptionPlans
        currentPlan='pro'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    const currentPlanButton = screen.getByText('Current Plan');
    expect(currentPlanButton).toBeDisabled();
  });

  it('should show loading state during plan selection', async () => {
    mockSubscriptionService.createRazorpayOrder.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(
      <SubscriptionPlans
        currentPlan='free'
        plans={mockPlans}
        onPlanSelected={mockOnPlanSelected}
      />
    );

    const upgradeButton = screen.getAllByText('Upgrade Now')[0];
    fireEvent.click(upgradeButton);

    // Should show loading state
    await waitFor(() => {
      expect(upgradeButton).toBeDisabled();
    });
  });
});
