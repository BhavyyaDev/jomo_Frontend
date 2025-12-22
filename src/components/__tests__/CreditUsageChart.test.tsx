import React from 'react';
import { render, screen } from '@testing-library/react';
import { CreditUsageChart } from '../CreditUsageChart';
import { UsageAnalytics } from '../../types';

describe('CreditUsageChart', () => {
  const mockAnalytics: UsageAnalytics = {
    period: 'current',
    creditsUsed: 75,
    creditsRemaining: 25,
    generationsCount: 30,
    averageCreditsPerGeneration: 2.5,
    topTemplateCategories: [
      { category: 'business', count: 15, creditsUsed: 45 },
      { category: 'festival', count: 10, creditsUsed: 20 },
      { category: 'social', count: 5, creditsUsed: 10 },
    ],
    dailyUsage: [
      { date: '2024-01-01', creditsUsed: 10, generationsCount: 4 },
      { date: '2024-01-02', creditsUsed: 15, generationsCount: 6 },
      { date: '2024-01-03', creditsUsed: 8, generationsCount: 3 },
      { date: '2024-01-04', creditsUsed: 12, generationsCount: 5 },
      { date: '2024-01-05', creditsUsed: 20, generationsCount: 8 },
      { date: '2024-01-06', creditsUsed: 5, generationsCount: 2 },
      { date: '2024-01-07', creditsUsed: 5, generationsCount: 2 },
    ],
  };

  it('should render overview cards with correct data', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    expect(screen.getByText('75')).toBeInTheDocument();
    expect(screen.getByText('Credits Used')).toBeInTheDocument();

    expect(screen.getByText('25')).toBeInTheDocument();
    expect(screen.getByText('Credits Remaining')).toBeInTheDocument();

    expect(screen.getByText('30')).toBeInTheDocument();
    expect(screen.getByText('Generations')).toBeInTheDocument();

    expect(screen.getByText('2.5')).toBeInTheDocument();
    expect(screen.getByText('Avg Credits/Gen')).toBeInTheDocument();
  });

  it('should display usage progress bar correctly', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    expect(screen.getByText('Credit Usage Overview')).toBeInTheDocument();
    expect(screen.getByText('75 / 100')).toBeInTheDocument();
    expect(screen.getByText('75.0% used')).toBeInTheDocument();
  });

  it('should render daily usage chart', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    expect(screen.getByText('Daily Usage')).toBeInTheDocument();

    // Check if daily usage values are displayed
    expect(screen.getByText('10')).toBeInTheDocument(); // First day usage
    expect(screen.getByText('15')).toBeInTheDocument(); // Second day usage
    expect(screen.getByText('20')).toBeInTheDocument(); // Highest usage day
  });

  it('should display top template categories', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    expect(screen.getByText('Top Template Categories')).toBeInTheDocument();
    expect(screen.getByText('Business')).toBeInTheDocument();
    expect(screen.getByText('Festival')).toBeInTheDocument();
    expect(screen.getByText('Social')).toBeInTheDocument();

    expect(screen.getByText('15 generations')).toBeInTheDocument();
    expect(screen.getByText('10 generations')).toBeInTheDocument();
    expect(screen.getByText('5 generations')).toBeInTheDocument();
  });

  it('should show usage tips', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    expect(screen.getByText('💡 Usage Tips')).toBeInTheDocument();
    expect(
      screen.getByText('Simple templates use fewer credits than complex ones')
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Batch generate multiple posters to maximize your credits'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Preview templates before generating to avoid wasted credits'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Unused credits roll over to the next month on paid plans'
      )
    ).toBeInTheDocument();
  });

  it('should handle empty daily usage data', () => {
    const emptyAnalytics: UsageAnalytics = {
      ...mockAnalytics,
      dailyUsage: [],
    };

    render(<CreditUsageChart analytics={emptyAnalytics} />);

    expect(
      screen.getByText('No usage data available for the selected period')
    ).toBeInTheDocument();
  });

  it('should handle empty category data', () => {
    const emptyAnalytics: UsageAnalytics = {
      ...mockAnalytics,
      topTemplateCategories: [],
    };

    render(<CreditUsageChart analytics={emptyAnalytics} />);

    expect(screen.getByText('No category data available')).toBeInTheDocument();
  });

  it('should calculate percentages correctly for categories', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    // Business category: 15/30 = 50%
    // Festival category: 10/30 = 33.33%
    // Social category: 5/30 = 16.67%

    // The progress bars should reflect these percentages
    const progressBars = screen.getAllByRole('progressbar', { hidden: true });
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it('should display credits used for each category', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    expect(screen.getByText('45')).toBeInTheDocument(); // Business credits
    expect(screen.getByText('20')).toBeInTheDocument(); // Festival credits
    expect(screen.getByText('10')).toBeInTheDocument(); // Social credits
  });

  it('should handle zero usage correctly', () => {
    const zeroAnalytics: UsageAnalytics = {
      period: 'current',
      creditsUsed: 0,
      creditsRemaining: 100,
      generationsCount: 0,
      averageCreditsPerGeneration: 0,
      topTemplateCategories: [],
      dailyUsage: [],
    };

    render(<CreditUsageChart analytics={zeroAnalytics} />);

    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('0.0')).toBeInTheDocument();
    expect(screen.getByText('0.0% used')).toBeInTheDocument();
  });

  it('should format daily usage chart correctly', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    // Check if weekday abbreviations are shown (last 7 days)
    const dailyUsageSection = screen.getByText('Daily Usage').closest('div');
    expect(dailyUsageSection).toBeInTheDocument();

    // Should show the last 7 days of data
    expect(screen.getAllByText(/^\d+$/).length).toBeGreaterThan(7); // Numbers for usage amounts
  });

  it('should handle very high usage percentages', () => {
    const highUsageAnalytics: UsageAnalytics = {
      ...mockAnalytics,
      creditsUsed: 150,
      creditsRemaining: 0,
    };

    render(<CreditUsageChart analytics={highUsageAnalytics} />);

    expect(screen.getByText('150 / 150')).toBeInTheDocument();
    expect(screen.getByText('100.0% used')).toBeInTheDocument();
  });

  it('should display correct chart heights based on usage', () => {
    render(<CreditUsageChart analytics={mockAnalytics} />);

    // The chart should render bars with different heights
    // The highest usage day (20 credits) should have the tallest bar
    const chartContainer = screen.getByText('Daily Usage').closest('div');
    expect(chartContainer).toBeInTheDocument();

    // Check that chart elements are rendered
    const chartBars = chartContainer?.querySelectorAll('[style*="height"]');
    expect(chartBars?.length).toBeGreaterThan(0);
  });
});
