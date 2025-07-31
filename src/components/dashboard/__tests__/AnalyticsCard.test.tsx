import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect } from 'vitest';
import { AnalyticsCard } from '../AnalyticsCard';
import { CreditCard } from 'lucide-react';

describe('AnalyticsCard', () => {
  it('renders analytics card with basic props', () => {
    render(
      <AnalyticsCard
        title="Test Metric"
        value="100"
      />
    );

    expect(screen.getByText('Test Metric')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('renders analytics card with change indicator', () => {
    render(
      <AnalyticsCard
        title="Credits"
        value={68}
        change={{ value: 12, type: 'increase', period: 'this month' }}
        icon={<CreditCard className="w-6 h-6" />}
        color="primary"
      />
    );

    expect(screen.getByText('Credits')).toBeInTheDocument();
    expect(screen.getByText('68')).toBeInTheDocument();
    expect(screen.getByText('+12%')).toBeInTheDocument();
    expect(screen.getByText('this month')).toBeInTheDocument();
  });

  it('renders with different colors', () => {
    const { rerender } = render(
      <AnalyticsCard
        title="Success Metric"
        value="95%"
        color="success"
      />
    );

    expect(screen.getByText('Success Metric')).toBeInTheDocument();

    rerender(
      <AnalyticsCard
        title="Warning Metric"
        value="50%"
        color="warning"
      />
    );

    expect(screen.getByText('Warning Metric')).toBeInTheDocument();
  });
});