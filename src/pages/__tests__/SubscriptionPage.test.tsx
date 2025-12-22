import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { SubscriptionPage } from '../SubscriptionPage';
import { subscriptionService } from '../../services';
import { Subscription, SubscriptionPlan, UsageAnalytics } from '../../types';

// Mock the subscription service
jest.mock('../../services', () => ({
  subscriptionService: {
    getCurrentSubscription: jest.fn(),
    getCreditBalance: jest.fn(),
    getUsageAnalytics: jest.fn(),
    getAvailablePlans: jest.fn(),
    cancelSubscription: jest.fn(),
    reactivateSubscription: jest.fn(),
  },
}));

const mockSubscriptionService = subscriptionService as jest.Mocked<
  typeof subscriptionService
>;

// Mock window.confirm
global.confirm = jest.fn();

const renderWithRecoil = (component: React.ReactElement) => {
  return render(<RecoilRoot>{component}</RecoilRoot>);
};

describe('SubscriptionPage', () => {
  const mockSubscription: Subscription = {
    id: 'sub-1',
    userId: 'user-1',
    plan: 'pro',
    status: 'active',
    creditsPerMonth: 100,
    maxProfiles: 5,
    features: ['Advanced templates', 'Priority support', 'Custom branding'],
    currentPeriodStart: new Date('2024-01-01'),
    currentPeriodEnd: new Date('2024-02-01'),
    razorpaySubscriptionId: 'rzp_sub_123',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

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
      features: ['Basic templates'],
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
    },
  ];

  const mockAnalytics: UsageAnalytics = {
    period: 'current',
    creditsUsed: 30,
    creditsRemaining: 70,
    generationsCount: 15,
    averageCreditsPerGeneration: 2,
    topTemplateCategories: [
      { category: 'business', count: 10, creditsUsed: 20 },
    ],
    dailyUsage: [{ date: '2024-01-01', creditsUsed: 5, generationsCount: 2 }],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (global.confirm as jest.Mock).mockReturnValue(true);
  });

  it('should render subscription page with active subscription', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Subscription & Billing')).toBeInTheDocument();
    });

    expect(screen.getByText('Pro Plan')).toBeInTheDocument();
    expect(screen.getByText('₹999')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument(); // Credits per month
    expect(screen.getByText('5')).toBeInTheDocument(); // Max profiles
  });

  it('should render free plan state', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(null);
    mockSubscriptionService.getCreditBalance.mockResolvedValue(10);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Free Plan')).toBeInTheDocument();
    });

    expect(
      screen.getByText(
        "You're currently on the free plan with limited features"
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Upgrade to Pro')).toBeInTheDocument();
  });

  it('should show loading state initially', () => {
    mockSubscriptionService.getCurrentSubscription.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );

    renderWithRecoil(<SubscriptionPage />);

    expect(screen.getByRole('status')).toBeInTheDocument(); // Spinner
  });

  it('should handle loading error', async () => {
    mockSubscriptionService.getCurrentSubscription.mockRejectedValue(
      new Error('Failed to load subscription data')
    );

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to load subscription data')
      ).toBeInTheDocument();
    });

    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('should display credit balance', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(75);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('75')).toBeInTheDocument();
    });

    expect(screen.getByText('Credits available')).toBeInTheDocument();
  });

  it('should show subscription features', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Advanced templates')).toBeInTheDocument();
      expect(screen.getByText('Priority support')).toBeInTheDocument();
      expect(screen.getByText('Custom branding')).toBeInTheDocument();
    });
  });

  it('should handle subscription cancellation', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);
    mockSubscriptionService.cancelSubscription.mockResolvedValue();

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Cancel Subscription')).toBeInTheDocument();
    });

    const cancelButton = screen.getByText('Cancel Subscription');
    fireEvent.click(cancelButton);

    expect(global.confirm).toHaveBeenCalledWith(
      'Are you sure you want to cancel your subscription?'
    );

    await waitFor(() => {
      expect(mockSubscriptionService.cancelSubscription).toHaveBeenCalled();
    });
  });

  it('should not cancel subscription if user declines confirmation', async () => {
    (global.confirm as jest.Mock).mockReturnValue(false);

    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Cancel Subscription')).toBeInTheDocument();
    });

    const cancelButton = screen.getByText('Cancel Subscription');
    fireEvent.click(cancelButton);

    expect(global.confirm).toHaveBeenCalled();
    expect(mockSubscriptionService.cancelSubscription).not.toHaveBeenCalled();
  });

  it('should handle subscription reactivation', async () => {
    const cancelledSubscription = {
      ...mockSubscription,
      cancelAtPeriodEnd: true,
    };

    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      cancelledSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);
    mockSubscriptionService.reactivateSubscription.mockResolvedValue(
      mockSubscription
    );

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Cancelling')).toBeInTheDocument();
      expect(screen.getByText('Reactivate')).toBeInTheDocument();
    });

    const reactivateButton = screen.getByText('Reactivate');
    fireEvent.click(reactivateButton);

    await waitFor(() => {
      expect(mockSubscriptionService.reactivateSubscription).toHaveBeenCalled();
    });
  });

  it('should switch between tabs', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Overview')).toBeInTheDocument();
    });

    // Switch to Billing History tab
    const billingTab = screen.getByText('Billing History');
    fireEvent.click(billingTab);

    // Switch to Usage Analytics tab
    const usageTab = screen.getByText('Usage Analytics');
    fireEvent.click(usageTab);

    expect(screen.getByText('💡 Usage Tips')).toBeInTheDocument();
  });

  it('should open upgrade modal', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(null);
    mockSubscriptionService.getCreditBalance.mockResolvedValue(10);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Upgrade to Pro')).toBeInTheDocument();
    });

    const upgradeButton = screen.getByText('Upgrade to Pro');
    fireEvent.click(upgradeButton);

    await waitFor(() => {
      expect(screen.getByText('Choose Your Plan')).toBeInTheDocument();
    });
  });

  it('should open billing modal', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('View Billing History')).toBeInTheDocument();
    });

    const billingButton = screen.getByText('View Billing History');
    fireEvent.click(billingButton);

    await waitFor(() => {
      expect(screen.getByText('Billing History')).toBeInTheDocument();
    });
  });

  it('should open payment methods modal', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Payment Methods')).toBeInTheDocument();
    });

    const paymentButton = screen.getByText('Payment Methods');
    fireEvent.click(paymentButton);

    await waitFor(() => {
      expect(screen.getByText('Payment Methods')).toBeInTheDocument();
    });
  });

  it('should display subscription period information', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Current period:')).toBeInTheDocument();
    });

    expect(screen.getByText('1/1/2024 - 2/1/2024')).toBeInTheDocument();
  });

  it('should show usage analytics in overview', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Used this month: 30')).toBeInTheDocument();
      expect(screen.getByText('Generations: 15')).toBeInTheDocument();
    });
  });

  it('should handle cancellation error', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      mockSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);
    mockSubscriptionService.cancelSubscription.mockRejectedValue(
      new Error('Failed to cancel subscription')
    );

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Cancel Subscription')).toBeInTheDocument();
    });

    const cancelButton = screen.getByText('Cancel Subscription');
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to cancel subscription')
      ).toBeInTheDocument();
    });
  });

  it('should handle reactivation error', async () => {
    const cancelledSubscription = {
      ...mockSubscription,
      cancelAtPeriodEnd: true,
    };

    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(
      cancelledSubscription
    );
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);
    mockSubscriptionService.reactivateSubscription.mockRejectedValue(
      new Error('Failed to reactivate subscription')
    );

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Reactivate')).toBeInTheDocument();
    });

    const reactivateButton = screen.getByText('Reactivate');
    fireEvent.click(reactivateButton);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to reactivate subscription')
      ).toBeInTheDocument();
    });
  });

  it('should retry loading data on error', async () => {
    mockSubscriptionService.getCurrentSubscription
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(mockSubscription);
    mockSubscriptionService.getCreditBalance.mockResolvedValue(70);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue(mockAnalytics);
    mockSubscriptionService.getAvailablePlans.mockResolvedValue(mockPlans);

    renderWithRecoil(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });

    const retryButton = screen.getByText('Try Again');
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('Pro Plan')).toBeInTheDocument();
    });
  });
});
