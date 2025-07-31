import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { BrowserRouter } from 'react-router-dom';
import { SubscriptionPage } from '../../pages/SubscriptionPage';
import { subscriptionService } from '../../services';

// Mock the subscription service
vi.mock('../../services', () => ({
  subscriptionService: {
    getCurrentSubscription: vi.fn(),
    getCreditBalance: vi.fn(),
    getUsageAnalytics: vi.fn(),
    getAvailablePlans: vi.fn(),
    cancelSubscription: vi.fn(),
    reactivateSubscription: vi.fn(),
  },
}));

const mockSubscriptionService = subscriptionService as any;

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <RecoilRoot>
        {component}
      </RecoilRoot>
    </BrowserRouter>
  );
};

describe('Subscription Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render subscription page with all components', async () => {
    // Mock successful API responses
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue({
      id: 'sub-1',
      userId: 'user-1',
      plan: 'pro',
      status: 'active',
      creditsPerMonth: 100,
      maxProfiles: 5,
      features: ['Advanced templates', 'Priority support'],
      currentPeriodStart: new Date('2024-01-01'),
      currentPeriodEnd: new Date('2024-02-01'),
      razorpaySubscriptionId: 'rzp_sub_123',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    });

    mockSubscriptionService.getCreditBalance.mockResolvedValue(75);

    mockSubscriptionService.getUsageAnalytics.mockResolvedValue({
      period: 'current',
      creditsUsed: 25,
      creditsRemaining: 75,
      generationsCount: 12,
      averageCreditsPerGeneration: 2.1,
      topTemplateCategories: [
        { category: 'business', count: 8, creditsUsed: 16 },
      ],
      dailyUsage: [
        { date: '2024-01-01', creditsUsed: 5, generationsCount: 2 },
      ],
    });

    mockSubscriptionService.getAvailablePlans.mockResolvedValue([
      {
        id: 'plan-pro',
        name: 'pro',
        displayName: 'Pro Plan',
        price: 999,
        currency: 'INR',
        interval: 'month',
        creditsPerMonth: 100,
        maxProfiles: 5,
        features: ['Advanced templates', 'Priority support'],
        description: 'Perfect for growing businesses',
        razorpayPlanId: 'rzp_plan_pro',
      },
    ]);

    renderWithProviders(<SubscriptionPage />);

    // Wait for the page to load
    await waitFor(() => {
      expect(screen.getByText('Subscription & Billing')).toBeInTheDocument();
    });

    // Check that main sections are rendered
    expect(screen.getByText('Current Plan')).toBeInTheDocument();
    expect(screen.getByText('Credit Balance')).toBeInTheDocument();
    expect(screen.getByText('Pro Plan')).toBeInTheDocument();
    expect(screen.getByText('75')).toBeInTheDocument(); // Credit balance

    // Check navigation tabs
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Billing History')).toBeInTheDocument();
    expect(screen.getByText('Usage Analytics')).toBeInTheDocument();
  });

  it('should handle free plan state correctly', async () => {
    mockSubscriptionService.getCurrentSubscription.mockResolvedValue(null);
    mockSubscriptionService.getCreditBalance.mockResolvedValue(10);
    mockSubscriptionService.getUsageAnalytics.mockResolvedValue({
      period: 'current',
      creditsUsed: 5,
      creditsRemaining: 5,
      generationsCount: 2,
      averageCreditsPerGeneration: 2.5,
      topTemplateCategories: [],
      dailyUsage: [],
    });
    mockSubscriptionService.getAvailablePlans.mockResolvedValue([]);

    renderWithProviders(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Free Plan')).toBeInTheDocument();
    });

    expect(screen.getByText("You're currently on the free plan with limited features")).toBeInTheDocument();
    expect(screen.getByText('Upgrade to Pro')).toBeInTheDocument();
  });

  it('should handle loading and error states', async () => {
    // Test loading state
    mockSubscriptionService.getCurrentSubscription.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );

    renderWithProviders(<SubscriptionPage />);

    // Should show loading spinner
    expect(screen.getByRole('status')).toBeInTheDocument();

    // Test error state
    mockSubscriptionService.getCurrentSubscription.mockRejectedValue(
      new Error('Network error')
    );

    renderWithProviders(<SubscriptionPage />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });

    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });
});