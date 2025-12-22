import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { SubscriptionStatusWidget } from '../SubscriptionStatusWidget';
import { subscriptionState } from '../../../state/atoms';

const MockRecoilRoot: React.FC<{
  children: React.ReactNode;
  initialState?: any;
}> = ({ children, initialState = {} }) => (
  <RecoilRoot
    initializeState={snapshot => {
      Object.entries(initialState).forEach(([key, value]) => {
        snapshot.set(key, value);
      });
    }}
  >
    {children}
  </RecoilRoot>
);

describe('SubscriptionStatusWidget', () => {
  const mockOnUpgrade = vi.fn();
  const mockOnManageSubscription = vi.fn();
  const mockOnViewBilling = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders free plan correctly', () => {
    const initialState = {
      [subscriptionState.key]: null, // Free plan
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <SubscriptionStatusWidget
          onUpgrade={mockOnUpgrade}
          onManageSubscription={mockOnManageSubscription}
          onViewBilling={mockOnViewBilling}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('Free Plan')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument(); // Status badge
    expect(screen.getByText('Upgrade Plan')).toBeInTheDocument();
    expect(screen.getByText('🚀 Unlock More Features')).toBeInTheDocument();
  });

  it('renders pro plan correctly', () => {
    const initialState = {
      [subscriptionState.key]: {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 100,
        maxProfiles: 5,
        features: ['Advanced templates', 'Priority support', 'Custom branding'],
        currentPeriodStart: new Date('2024-01-01'),
        currentPeriodEnd: new Date('2024-02-01'),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <SubscriptionStatusWidget
          onUpgrade={mockOnUpgrade}
          onManageSubscription={mockOnManageSubscription}
          onViewBilling={mockOnViewBilling}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('Pro Plan')).toBeInTheDocument();
    expect(screen.getByText('₹999/month')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Advanced templates')).toBeInTheDocument();
    expect(screen.getByText('Priority support')).toBeInTheDocument();
  });

  it('shows cancellation notice when subscription is cancelled', () => {
    const initialState = {
      [subscriptionState.key]: {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 100,
        maxProfiles: 5,
        features: ['Advanced templates'],
        currentPeriodStart: new Date('2024-01-01'),
        currentPeriodEnd: new Date('2024-02-01'),
        cancelAtPeriodEnd: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <SubscriptionStatusWidget
          onUpgrade={mockOnUpgrade}
          onManageSubscription={mockOnManageSubscription}
          onViewBilling={mockOnViewBilling}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('Subscription Cancelled')).toBeInTheDocument();
    expect(
      screen.getByText(/Your subscription will end on/)
    ).toBeInTheDocument();
  });

  it('calls onUpgrade when Upgrade Plan button is clicked', () => {
    const initialState = {
      [subscriptionState.key]: null,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <SubscriptionStatusWidget
          onUpgrade={mockOnUpgrade}
          onManageSubscription={mockOnManageSubscription}
          onViewBilling={mockOnViewBilling}
        />
      </MockRecoilRoot>
    );

    const upgradeButton = screen.getByText('Upgrade Plan');
    fireEvent.click(upgradeButton);
    expect(mockOnUpgrade).toHaveBeenCalledTimes(1);
  });

  it('calls onManageSubscription when Manage button is clicked', () => {
    const initialState = {
      [subscriptionState.key]: {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 100,
        maxProfiles: 5,
        features: ['Advanced templates'],
        currentPeriodStart: new Date('2024-01-01'),
        currentPeriodEnd: new Date('2024-02-01'),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <SubscriptionStatusWidget
          onUpgrade={mockOnUpgrade}
          onManageSubscription={mockOnManageSubscription}
          onViewBilling={mockOnViewBilling}
        />
      </MockRecoilRoot>
    );

    const manageButton = screen.getByText('Manage');
    fireEvent.click(manageButton);
    expect(mockOnManageSubscription).toHaveBeenCalledTimes(1);
  });

  it('calls onViewBilling when Billing button is clicked', () => {
    const initialState = {
      [subscriptionState.key]: {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 100,
        maxProfiles: 5,
        features: ['Advanced templates'],
        currentPeriodStart: new Date('2024-01-01'),
        currentPeriodEnd: new Date('2024-02-01'),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <SubscriptionStatusWidget
          onUpgrade={mockOnUpgrade}
          onManageSubscription={mockOnManageSubscription}
          onViewBilling={mockOnViewBilling}
        />
      </MockRecoilRoot>
    );

    const billingButton = screen.getByText('Billing');
    fireEvent.click(billingButton);
    expect(mockOnViewBilling).toHaveBeenCalledTimes(1);
  });

  it('displays enterprise plan correctly', () => {
    const initialState = {
      [subscriptionState.key]: {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'enterprise',
        status: 'active',
        creditsPerMonth: 500,
        maxProfiles: 20,
        features: ['All templates', '24/7 support', 'API access'],
        currentPeriodStart: new Date('2024-01-01'),
        currentPeriodEnd: new Date('2024-02-01'),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <SubscriptionStatusWidget
          onUpgrade={mockOnUpgrade}
          onManageSubscription={mockOnManageSubscription}
          onViewBilling={mockOnViewBilling}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('Enterprise Plan')).toBeInTheDocument();
    expect(screen.getByText('₹2999/month')).toBeInTheDocument();
  });
});
