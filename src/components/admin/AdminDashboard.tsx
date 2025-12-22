import React, { useEffect, useState } from 'react';
import type { SystemMetrics, UserAnalytics } from '../../types/admin';
import { adminService } from '../../services/adminService';
import { Card } from '../ui/Card';
import { Spinner } from '../ui/Spinner';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
}) => {
  const trendColors = {
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-gray-600',
  };

  return (
    <Card className='p-6'>
      <div className='flex items-center justify-between'>
        <div>
          <p className='text-sm font-medium text-gray-600'>{title}</p>
          <p className='text-2xl font-bold text-gray-900'>{value}</p>
          {subtitle && (
            <p
              className={`text-sm ${trend ? trendColors[trend] : 'text-gray-500'}`}
            >
              {subtitle}
            </p>
          )}
        </div>
        {icon && <div className='text-gray-400'>{icon}</div>}
      </div>
    </Card>
  );
};

interface HealthStatusProps {
  status: 'healthy' | 'warning' | 'critical';
}

const HealthStatus: React.FC<HealthStatusProps> = ({ status }) => {
  const statusConfig = {
    healthy: { color: 'bg-green-500', text: 'Healthy' },
    warning: { color: 'bg-yellow-500', text: 'Warning' },
    critical: { color: 'bg-red-500', text: 'Critical' },
  };

  const config = statusConfig[status];

  return (
    <div className='flex items-center space-x-2'>
      <div className={`h-3 w-3 rounded-full ${config.color}`} />
      <span className='text-sm font-medium'>{config.text}</span>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [metricsData, analyticsData] = await Promise.all([
          adminService.getSystemMetrics(),
          adminService.getUserAnalytics(),
        ]);
        setMetrics(metricsData);
        setAnalytics(analyticsData);
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className='flex h-64 items-center justify-center'>
        <Spinner size='lg' />
      </div>
    );
  }

  if (error) {
    return (
      <div className='py-12 text-center'>
        <p className='text-red-600'>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className='mt-4 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700'
        >
          Retry
        </button>
      </div>
    );
  }

  if (!metrics || !analytics) {
    return null;
  }

  return (
    <div className='space-y-6'>
      {/* System Health */}
      <div className='rounded-lg bg-white p-6 shadow'>
        <div className='mb-4 flex items-center justify-between'>
          <h2 className='text-lg font-semibold text-gray-900'>System Health</h2>
          <HealthStatus status={metrics.systemHealth} />
        </div>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
          <div className='text-center'>
            <p className='text-2xl font-bold text-gray-900'>
              {metrics.uptime}%
            </p>
            <p className='text-sm text-gray-600'>Uptime</p>
          </div>
          <div className='text-center'>
            <p className='text-2xl font-bold text-gray-900'>
              {metrics.responseTime}ms
            </p>
            <p className='text-sm text-gray-600'>Avg Response Time</p>
          </div>
          <div className='text-center'>
            <p className='text-2xl font-bold text-gray-900'>
              {(metrics.errorRate * 100).toFixed(2)}%
            </p>
            <p className='text-sm text-gray-600'>Error Rate</p>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
        <MetricCard
          title='Total Users'
          value={metrics.totalUsers.toLocaleString()}
          subtitle={`+${analytics.newUsersThisMonth} this month`}
          trend='up'
        />
        <MetricCard
          title='Active Users'
          value={metrics.activeUsers.toLocaleString()}
          subtitle={`${analytics.activeUsersToday} today`}
          trend='up'
        />
        <MetricCard
          title='Total Generations'
          value={metrics.totalGenerations.toLocaleString()}
          subtitle='All time'
        />
        <MetricCard
          title='Credits Used'
          value={metrics.totalCreditsUsed.toLocaleString()}
          subtitle='All time'
        />
      </div>

      {/* User Analytics */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        <Card className='p-6'>
          <h3 className='mb-4 text-lg font-semibold text-gray-900'>
            New Users
          </h3>
          <div className='space-y-3'>
            <div className='flex justify-between'>
              <span className='text-gray-600'>Today</span>
              <span className='font-semibold'>{analytics.newUsersToday}</span>
            </div>
            <div className='flex justify-between'>
              <span className='text-gray-600'>This Week</span>
              <span className='font-semibold'>
                {analytics.newUsersThisWeek}
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-gray-600'>This Month</span>
              <span className='font-semibold'>
                {analytics.newUsersThisMonth}
              </span>
            </div>
          </div>
        </Card>

        <Card className='p-6'>
          <h3 className='mb-4 text-lg font-semibold text-gray-900'>
            Top Users
          </h3>
          <div className='space-y-3'>
            {analytics.topUsers.map((user, index) => (
              <div key={user.id} className='flex items-center justify-between'>
                <div className='flex items-center space-x-3'>
                  <span className='text-sm font-medium text-gray-500'>
                    #{index + 1}
                  </span>
                  <div>
                    <p className='text-sm font-medium text-gray-900'>
                      {user.name}
                    </p>
                    <p className='text-xs text-gray-500'>{user.email}</p>
                  </div>
                </div>
                <div className='text-right'>
                  <p className='text-sm font-medium text-gray-900'>
                    {user.generationsCount}
                  </p>
                  <p className='text-xs text-gray-500'>
                    {user.creditsUsed} credits
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
