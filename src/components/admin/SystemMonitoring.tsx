import React, { useEffect, useState } from 'react';
import type { HealthCheck } from '../../types/admin';
import { adminService } from '../../services/adminService';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';

interface HealthCheckCardProps {
  healthCheck: HealthCheck;
  onRunCheck: (service: string) => void;
  isRunning: boolean;
}

const HealthCheckCard: React.FC<HealthCheckCardProps> = ({
  healthCheck,
  onRunCheck,
  isRunning,
}) => {
  const getStatusColor = (status: HealthCheck['status']) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 bg-green-100';
      case 'degraded':
        return 'text-yellow-600 bg-yellow-100';
      case 'unhealthy':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: HealthCheck['status']) => {
    switch (status) {
      case 'healthy':
        return '✓';
      case 'degraded':
        return '⚠';
      case 'unhealthy':
        return '✗';
      default:
        return '?';
    }
  };

  const getResponseTimeColor = (responseTime: number) => {
    if (responseTime < 100) return 'text-green-600';
    if (responseTime < 500) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{healthCheck.service}</h3>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(healthCheck.status)}`}>
          <span className="mr-1">{getStatusIcon(healthCheck.status)}</span>
          {healthCheck.status}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Response Time</span>
          <span className={`text-sm font-medium ${getResponseTimeColor(healthCheck.responseTime)}`}>
            {healthCheck.responseTime}ms
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Last Checked</span>
          <span className="text-sm text-gray-900">
            {healthCheck.lastChecked.toLocaleTimeString()}
          </span>
        </div>

        {healthCheck.details && (
          <div className="mt-3 p-3 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-700">{healthCheck.details}</p>
          </div>
        )}

        <div className="pt-3 border-t border-gray-200">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={() => onRunCheck(healthCheck.service)}
            loading={isRunning}
          >
            Run Health Check
          </Button>
        </div>
      </div>
    </Card>
  );
};

interface SystemStatsProps {
  stats: {
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    activeConnections: number;
  };
}

const SystemStats: React.FC<SystemStatsProps> = ({ stats }) => {
  const getUsageColor = (usage: number) => {
    if (usage < 50) return 'bg-green-500';
    if (usage < 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const StatBar: React.FC<{ label: string; value: number; unit?: string }> = ({
    label,
    value,
    unit = '%',
  }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm text-gray-900">
          {value}{unit}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${getUsageColor(value)}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  );

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">System Resources</h3>
      <div className="space-y-4">
        <StatBar label="CPU Usage" value={stats.cpuUsage} />
        <StatBar label="Memory Usage" value={stats.memoryUsage} />
        <StatBar label="Disk Usage" value={stats.diskUsage} />
        <div className="pt-3 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Active Connections</span>
            <span className="text-sm text-gray-900">{stats.activeConnections}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

interface LogViewerProps {
  logs: Array<{
    timestamp: Date;
    level: 'info' | 'warning' | 'error';
    message: string;
    service?: string;
  }>;
}

const LogViewer: React.FC<LogViewerProps> = ({ logs }) => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'info':
        return 'text-blue-600 bg-blue-100';
      case 'warning':
        return 'text-yellow-600 bg-yellow-100';
      case 'error':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Logs</h3>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {logs.map((log, index) => (
          <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-md">
            <span className={`px-2 py-1 text-xs font-medium rounded ${getLevelColor(log.level)}`}>
              {log.level.toUpperCase()}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-900">{log.message}</p>
                <span className="text-xs text-gray-500">
                  {log.timestamp.toLocaleTimeString()}
                </span>
              </div>
              {log.service && (
                <p className="text-xs text-gray-500 mt-1">Service: {log.service}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export const SystemMonitoring: React.FC = () => {
  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningChecks, setRunningChecks] = useState<Set<string>>(new Set());

  // Mock system stats - in real app, this would come from monitoring service
  const [systemStats] = useState({
    cpuUsage: 45,
    memoryUsage: 62,
    diskUsage: 78,
    activeConnections: 1247,
  });

  // Mock logs - in real app, this would come from logging service
  const [logs] = useState([
    {
      timestamp: new Date(Date.now() - 1000 * 60 * 2),
      level: 'info' as const,
      message: 'User authentication successful',
      service: 'Auth Service',
    },
    {
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      level: 'warning' as const,
      message: 'High memory usage detected',
      service: 'System Monitor',
    },
    {
      timestamp: new Date(Date.now() - 1000 * 60 * 8),
      level: 'error' as const,
      message: 'Failed to connect to external API',
      service: 'AI Service',
    },
    {
      timestamp: new Date(Date.now() - 1000 * 60 * 12),
      level: 'info' as const,
      message: 'Database backup completed successfully',
      service: 'Database',
    },
    {
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      level: 'info' as const,
      message: 'New template uploaded',
      service: 'Template Service',
    },
  ]);

  useEffect(() => {
    fetchHealthChecks();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchHealthChecks, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchHealthChecks = async () => {
    try {
      setLoading(true);
      const data = await adminService.getHealthChecks();
      setHealthChecks(data);
    } catch (error) {
      console.error('Failed to fetch health checks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRunHealthCheck = async (service: string) => {
    try {
      setRunningChecks(prev => new Set(prev).add(service));
      const updatedCheck = await adminService.runHealthCheck(service);
      setHealthChecks(prev =>
        prev.map(check =>
          check.service === service ? updatedCheck : check
        )
      );
    } catch (error) {
      console.error('Failed to run health check:', error);
    } finally {
      setRunningChecks(prev => {
        const newSet = new Set(prev);
        newSet.delete(service);
        return newSet;
      });
    }
  };

  const handleRunAllChecks = async () => {
    const promises = healthChecks.map(check => handleRunHealthCheck(check.service));
    await Promise.all(promises);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">System Monitoring</h2>
        <div className="space-x-2">
          <Button variant="outline" onClick={fetchHealthChecks}>
            Refresh
          </Button>
          <Button onClick={handleRunAllChecks}>
            Run All Checks
          </Button>
        </div>
      </div>

      {/* System Stats */}
      <SystemStats stats={systemStats} />

      {/* Health Checks */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Health Checks</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {healthChecks.map((healthCheck) => (
            <HealthCheckCard
              key={healthCheck.service}
              healthCheck={healthCheck}
              onRunCheck={handleRunHealthCheck}
              isRunning={runningChecks.has(healthCheck.service)}
            />
          ))}
        </div>
      </div>

      {/* Logs */}
      <LogViewer logs={logs} />
    </div>
  );
};