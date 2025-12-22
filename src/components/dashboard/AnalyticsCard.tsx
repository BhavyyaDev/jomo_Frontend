import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface AnalyticsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
    period: string;
  };
  icon?: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}

export const AnalyticsCard: React.FC<AnalyticsCardProps> = ({
  title,
  value,
  change,
  icon,
  color = 'primary',
  className = '',
}) => {
  const colorClasses = {
    primary: 'from-primary/10 to-primary/5 border-primary/20',
    success: 'from-green-500/10 to-green-500/5 border-green-500/20',
    warning: 'from-yellow-500/10 to-yellow-500/5 border-yellow-500/20',
    danger: 'from-red-500/10 to-red-500/5 border-red-500/20',
  };

  const iconColorClasses = {
    primary: 'text-primary bg-primary/10',
    success: 'text-green-600 bg-green-500/10',
    warning: 'text-yellow-600 bg-yellow-500/10',
    danger: 'text-red-600 bg-red-500/10',
  };

  const getTrendIcon = () => {
    if (!change) return null;

    switch (change.type) {
      case 'increase':
        return <TrendingUp className='h-3 w-3 text-green-600' />;
      case 'decrease':
        return <TrendingDown className='h-3 w-3 text-red-600' />;
      default:
        return <Minus className='h-3 w-3 text-muted-foreground' />;
    }
  };

  const getTrendColor = () => {
    if (!change) return 'text-muted-foreground';

    switch (change.type) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card
      className={`bg-gradient-to-br ${colorClasses[color]} border ${className}`}
    >
      <CardContent className='p-6'>
        <div className='flex items-center justify-between'>
          <div className='flex-1'>
            <p className='mb-1 text-sm font-medium text-muted-foreground'>
              {title}
            </p>
            <p className='mb-2 text-3xl font-bold text-foreground'>{value}</p>
            {change && (
              <div className='flex items-center space-x-1'>
                {getTrendIcon()}
                <span className={`text-sm font-medium ${getTrendColor()}`}>
                  {change.value > 0 ? '+' : ''}
                  {change.value}%
                </span>
                <span className='text-sm text-muted-foreground'>
                  {change.period}
                </span>
              </div>
            )}
          </div>
          {icon && (
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconColorClasses[color]}`}
            >
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
