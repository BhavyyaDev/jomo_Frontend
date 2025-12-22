import React from 'react';
import { useRecoilValue } from 'recoil';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { generationJobsState } from '../../state/atoms';
import {
  completedGenerationJobsSelector,
  activeGenerationJobsSelector,
} from '../../state/selectors';

interface RecentGenerationsWidgetProps {
  onViewAll?: () => void;
  onViewGeneration?: (jobId: string) => void;
}

export const RecentGenerationsWidget: React.FC<
  RecentGenerationsWidgetProps
> = ({ onViewAll, onViewGeneration }) => {
  const allJobs = useRecoilValue(generationJobsState);
  const completedJobs = useRecoilValue(completedGenerationJobsSelector);
  const activeJobs = useRecoilValue(activeGenerationJobsSelector);

  // Get recent jobs (last 5)
  const recentJobs = [...allJobs]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <div className='h-2 w-2 rounded-full bg-green-500'></div>;
      case 'processing':
        return (
          <div className='h-2 w-2 animate-pulse rounded-full bg-blue-500'></div>
        );
      case 'pending':
        return <div className='h-2 w-2 rounded-full bg-yellow-500'></div>;
      case 'failed':
        return <div className='h-2 w-2 rounded-full bg-red-500'></div>;
      default:
        return <div className='h-2 w-2 rounded-full bg-gray-400'></div>;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'processing':
        return 'Processing';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
      default:
        return 'Unknown';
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

  return (
    <Card variant='elevated' className='h-full'>
      <CardHeader>
        <CardTitle className='flex items-center justify-between'>
          <span className='flex items-center gap-2'>
            <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-green-500 to-teal-600'>
              <svg
                className='h-4 w-4 text-white'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                />
              </svg>
            </div>
            Recent Generations
          </span>
          {activeJobs.length > 0 && (
            <span className='rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-800 dark:bg-blue-900/30 dark:text-blue-200'>
              {activeJobs.length} Active
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        {/* Stats Summary */}
        <div className='grid grid-cols-3 gap-4'>
          <div className='text-center'>
            <div className='text-lg font-semibold text-foreground'>
              {completedJobs.length}
            </div>
            <div className='text-xs text-muted-foreground'>Completed</div>
          </div>
          <div className='text-center'>
            <div className='text-lg font-semibold text-blue-600'>
              {activeJobs.length}
            </div>
            <div className='text-xs text-muted-foreground'>In Progress</div>
          </div>
          <div className='text-center'>
            <div className='text-lg font-semibold text-foreground'>
              {allJobs.length}
            </div>
            <div className='text-xs text-muted-foreground'>Total</div>
          </div>
        </div>

        {/* Recent Jobs List */}
        <div className='space-y-3'>
          {recentJobs.length > 0 ? (
            recentJobs.map(job => (
              <div
                key={job.id}
                className='flex cursor-pointer items-center justify-between rounded-lg bg-muted/50 p-3 transition-colors hover:bg-muted/70'
                onClick={() => onViewGeneration?.(job.id)}
              >
                <div className='flex items-center gap-3'>
                  {getStatusIcon(job.status)}
                  <div>
                    <div className='text-sm font-medium'>
                      Generation #{job.id.slice(-6)}
                    </div>
                    <div className='text-xs text-muted-foreground'>
                      {job.creditsUsed} credits •{' '}
                      {formatTimeAgo(new Date(job.createdAt))}
                    </div>
                  </div>
                </div>
                <div className='text-right'>
                  <div className='text-xs font-medium'>
                    {getStatusText(job.status)}
                  </div>
                  {job.status === 'processing' && (
                    <div className='text-xs text-muted-foreground'>
                      {job.progress}%
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className='py-8 text-center'>
              <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted'>
                <svg
                  className='h-6 w-6 text-muted-foreground'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                  />
                </svg>
              </div>
              <div className='mb-1 text-sm font-medium text-muted-foreground'>
                No generations yet
              </div>
              <div className='text-xs text-muted-foreground'>
                Start creating your first poster
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        {recentJobs.length > 0 && onViewAll && (
          <Button variant='outline' size='sm' fullWidth onClick={onViewAll}>
            View All Generations
          </Button>
        )}

        {/* Active Jobs Progress */}
        {activeJobs.length > 0 && (
          <div className='rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20'>
            <div className='mb-2 flex items-center gap-2'>
              <div className='h-2 w-2 animate-pulse rounded-full bg-blue-500'></div>
              <div className='text-sm font-medium text-blue-800 dark:text-blue-200'>
                {activeJobs.length} generation{activeJobs.length > 1 ? 's' : ''}{' '}
                in progress
              </div>
            </div>
            {activeJobs.slice(0, 2).map(job => (
              <div
                key={job.id}
                className='mb-1 flex items-center justify-between text-xs text-blue-700 dark:text-blue-300'
              >
                <span>#{job.id.slice(-6)}</span>
                <span>{job.progress}% complete</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
