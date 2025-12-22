import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { AdminDashboard } from '../AdminDashboard';
import { adminService } from '../../../services/adminService';

import { vi } from 'vitest';

// Mock the admin service
vi.mock('../../../services/adminService');
const mockAdminService = adminService as vi.Mocked<typeof adminService>;

// Mock UI components
vi.mock('../../ui/Card', () => ({
  Card: ({ children, className }: any) => (
    <div className={className}>{children}</div>
  ),
}));

vi.mock('../../ui/Spinner', () => ({
  Spinner: ({ size }: any) => <div data-testid='spinner'>Loading {size}</div>,
}));

const mockMetrics = {
  totalUsers: 1250,
  activeUsers: 890,
  totalGenerations: 15420,
  totalCreditsUsed: 45600,
  systemHealth: 'healthy' as const,
  uptime: 99.8,
  responseTime: 120,
  errorRate: 0.02,
};

const mockAnalytics = {
  newUsersToday: 12,
  newUsersThisWeek: 85,
  newUsersThisMonth: 340,
  activeUsersToday: 156,
  activeUsersThisWeek: 650,
  activeUsersThisMonth: 890,
  topUsers: [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      generationsCount: 245,
      creditsUsed: 1200,
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      generationsCount: 189,
      creditsUsed: 950,
    },
  ],
};

describe('AdminDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading state initially', () => {
    mockAdminService.getSystemMetrics.mockImplementation(
      () => new Promise(() => {})
    );
    mockAdminService.getUserAnalytics.mockImplementation(
      () => new Promise(() => {})
    );

    render(<AdminDashboard />);

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('displays system metrics and analytics when loaded', async () => {
    mockAdminService.getSystemMetrics.mockResolvedValue(mockMetrics);
    mockAdminService.getUserAnalytics.mockResolvedValue(mockAnalytics);

    render(<AdminDashboard />);

    await waitFor(() => {
      expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
    });

    // Check system health
    expect(screen.getByText('System Health')).toBeInTheDocument();
    expect(screen.getByText('Healthy')).toBeInTheDocument();
    expect(screen.getByText('99.8%')).toBeInTheDocument();
    expect(screen.getByText('120ms')).toBeInTheDocument();

    // Check key metrics
    expect(screen.getByText('1,250')).toBeInTheDocument(); // Total users
    expect(screen.getByText('890')).toBeInTheDocument(); // Active users
    expect(screen.getByText('15,420')).toBeInTheDocument(); // Total generations
    expect(screen.getByText('45,600')).toBeInTheDocument(); // Credits used

    // Check new users analytics
    expect(screen.getByText('New Users')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument(); // Today
    expect(screen.getByText('85')).toBeInTheDocument(); // This week
    expect(screen.getByText('340')).toBeInTheDocument(); // This month

    // Check top users
    expect(screen.getByText('Top Users')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  it('displays error state when data loading fails', async () => {
    mockAdminService.getSystemMetrics.mockRejectedValue(new Error('API Error'));
    mockAdminService.getUserAnalytics.mockRejectedValue(new Error('API Error'));

    render(<AdminDashboard />);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to load dashboard data')
      ).toBeInTheDocument();
    });

    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('displays different health status colors', async () => {
    const warningMetrics = { ...mockMetrics, systemHealth: 'warning' as const };
    mockAdminService.getSystemMetrics.mockResolvedValue(warningMetrics);
    mockAdminService.getUserAnalytics.mockResolvedValue(mockAnalytics);

    render(<AdminDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Warning')).toBeInTheDocument();
    });
  });

  it('formats large numbers correctly', async () => {
    const largeMetrics = {
      ...mockMetrics,
      totalUsers: 1234567,
      totalGenerations: 9876543,
    };
    mockAdminService.getSystemMetrics.mockResolvedValue(largeMetrics);
    mockAdminService.getUserAnalytics.mockResolvedValue(mockAnalytics);

    render(<AdminDashboard />);

    await waitFor(() => {
      expect(screen.getByText('1,234,567')).toBeInTheDocument();
      expect(screen.getByText('9,876,543')).toBeInTheDocument();
    });
  });

  it('displays error rate as percentage', async () => {
    mockAdminService.getSystemMetrics.mockResolvedValue(mockMetrics);
    mockAdminService.getUserAnalytics.mockResolvedValue(mockAnalytics);

    render(<AdminDashboard />);

    await waitFor(() => {
      expect(screen.getByText('2.00%')).toBeInTheDocument();
    });
  });
});
