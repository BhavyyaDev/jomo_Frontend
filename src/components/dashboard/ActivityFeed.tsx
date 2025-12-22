import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import {
  Image,
  User,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Clock,
  Zap,
} from 'lucide-react';

interface Activity {
  id: string;
  type: 'generation' | 'profile' | 'subscription' | 'credit';
  title: string;
  description: string;
  timestamp: Date;
  status?: 'success' | 'warning' | 'error' | 'pending';
}

interface ActivityFeedProps {
  activities: Activity[];
  title?: string;
  maxItems?: number;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities,
  title = 'Recent Activity',
  maxItems = 5,
}) => {
  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'generation':
        return <Image className='h-4 w-4' />;
      case 'profile':
        return <User className='h-4 w-4' />;
      case 'subscription':
        return <CreditCard className='h-4 w-4' />;
      case 'credit':
        return <Zap className='h-4 w-4' />;
      default:
        return <Clock className='h-4 w-4' />;
    }
  };

  const getStatusIcon = (status?: Activity['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className='h-3 w-3 text-green-600' />;
      case 'warning':
        return <AlertCircle className='h-3 w-3 text-yellow-600' />;
      case 'error':
        return <AlertCircle className='h-3 w-3 text-red-600' />;
      case 'pending':
        return <Clock className='h-3 w-3 text-blue-600' />;
      default:
        return null;
    }
  };

  const getStatusColor = (status?: Activity['status']) => {
    switch (status) {
      case 'success':
        return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20';
      case 'error':
        return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20';
      case 'pending':
        return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20';
      default:
        return 'border-border bg-muted/30';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const displayedActivities = activities.slice(0, maxItems);

  return (
    <Card className='border-border/50 bg-card/50 backdrop-blur-sm'>
      <CardHeader className='pb-4'>
        <CardTitle className='flex items-center justify-between text-lg font-semibold'>
          {title}
          <span className='text-sm font-normal text-muted-foreground'>
            {activities.length} total
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='space-y-3'>
          {displayedActivities.length > 0 ? (
            displayedActivities.map(activity => (
              <div
                key={activity.id}
                className={`flex items-start space-x-3 rounded-lg border p-3 ${getStatusColor(activity.status)} transition-colors hover:bg-opacity-80`}
              >
                <div className='flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
                  {getActivityIcon(activity.type)}
                </div>
                <div className='min-w-0 flex-1'>
                  <div className='flex items-center justify-between'>
                    <p className='truncate text-sm font-medium text-foreground'>
                      {activity.title}
                    </p>
                    <div className='flex items-center space-x-2'>
                      {getStatusIcon(activity.status)}
                      <span className='whitespace-nowrap text-xs text-muted-foreground'>
                        {formatTimeAgo(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                  <p className='mt-1 text-sm text-muted-foreground'>
                    {activity.description}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className='py-8 text-center'>
              <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted'>
                <Clock className='h-6 w-6 text-muted-foreground' />
              </div>
              <p className='mb-1 text-sm font-medium text-muted-foreground'>
                No recent activity
              </p>
              <p className='text-xs text-muted-foreground'>
                Your activity will appear here
              </p>
            </div>
          )}
        </div>

        {activities.length > maxItems && (
          <div className='mt-4 border-t border-border pt-4'>
            <button className='w-full text-sm font-medium text-primary transition-colors hover:text-primary/80'>
              View all activity ({activities.length})
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
