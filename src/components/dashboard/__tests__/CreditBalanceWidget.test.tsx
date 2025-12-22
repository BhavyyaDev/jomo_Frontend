import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { CreditBalanceWidget } from '../CreditBalanceWidget';
import { creditBalanceState, subscriptionState } from '../../../state/atoms';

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

describe('CreditBalanceWidget', () => {
  const mockOnUpgrade = vi.fn();
  const mockOnViewUsage = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders credit balance correctly', () => {
    const initialState = {
      [creditBalanceState.key]: 68,
      [subscriptionState.key]: {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 100,
        maxProfiles: 5,
        features: ['Advanced templates', 'Priority support'],
        currentPeriodStart: new Date('2024-01-01'),
        currentPeriodEnd: new Date('2024-02-01'),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <CreditBalanceWidget
          onUpgrade={mockOnUpgrade}
          onViewUsage={mockOnViewUsage}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('68')).toBeInTheDocument();
    expect(screen.getByText('Available Credits')).toBeInTheDocument();
    expect(screen.getByText('Pro Plan')).toBeInTheDocument();
    expect(screen.getByText('100 credits/month')).toBeInTheDocument();
  });

  it('shows low credits warning when credits are below 10', () => {
    const initialState = {
      [creditBalanceState.key]: 5,
      [subscriptionState.key]: null,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <CreditBalanceWidget
          onUpgrade={mockOnUpgrade}
          onViewUsage={mockOnViewUsage}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('Low Credits')).toBeInTheDocument();
    expect(screen.getByText('Running low on credits')).toBeInTheDocument();
  });

  it('shows upgrade button for free plan users', () => {
    const initialState = {
      [creditBalanceState.key]: 8,
      [subscriptionState.key]: null, // Free plan
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <CreditBalanceWidget
          onUpgrade={mockOnUpgrade}
          onViewUsage={mockOnViewUsage}
        />
      </MockRecoilRoot>
    );

    const upgradeButton = screen.getByText('Upgrade Plan');
    expect(upgradeButton).toBeInTheDocument();

    fireEvent.click(upgradeButton);
    expect(mockOnUpgrade).toHaveBeenCalledTimes(1);
  });

  it('calls onViewUsage when View Usage button is clicked', () => {
    const initialState = {
      [creditBalanceState.key]: 50,
      [subscriptionState.key]: null,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <CreditBalanceWidget
          onUpgrade={mockOnUpgrade}
          onViewUsage={mockOnViewUsage}
        />
      </MockRecoilRoot>
    );

    const viewUsageButton = screen.getByText('View Usage');
    fireEvent.click(viewUsageButton);
    expect(mockOnViewUsage).toHaveBeenCalledTimes(1);
  });

  it('calculates usage percentage correctly', () => {
    const initialState = {
      [creditBalanceState.key]: 25, // 75% used (75/100)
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
        <CreditBalanceWidget
          onUpgrade={mockOnUpgrade}
          onViewUsage={mockOnViewUsage}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('75 / 100')).toBeInTheDocument();
    expect(screen.getByText('75.0% used this month')).toBeInTheDocument();
  });
});
