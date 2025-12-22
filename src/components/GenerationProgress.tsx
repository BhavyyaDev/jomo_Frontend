import React, { useState, useEffect } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { generationService } from '../services/generationService';
import type { GenerationJob } from '../state/atoms';
import type { GenerationProgress as GenerationProgressType } from '../types/generation';

interface GenerationProgressProps {
  job: GenerationJob;
  onRetry: () => void;
  error: string | null;
}

export const GenerationProgress: React.FC<GenerationProgressProps> = ({
  job,
  onRetry,
  error,
}) => {
  const [progress, setProgress] = useState<GenerationProgressType | null>(null);
  const [, setIsPolling] = useState(true);

  useEffect(() => {
    if (job.status === 'processing' || job.status === 'pending') {
      pollProgress();
    } else {
      setIsPolling(false);
    }
  }, [job.id, job.status]);

  const pollProgress = async () => {
    try {
      const progressData = await generationService.getGenerationProgress(
        job.id
      );
      setProgress(progressData);

      if (
        progressData.status === 'completed' ||
        progressData.status === 'failed'
      ) {
        setIsPolling(false);
      } else {
        // Continue polling
        setTimeout(pollProgress, 2000);
      }
    } catch (err) {
      console.error('Error polling progress:', err);
      setIsPolling(false);
    }
  };

  const getProgressColor = () => {
    if (error || job.status === 'failed') return 'bg-destructive';
    if (job.status === 'completed') return 'bg-green-500';
    return 'bg-accent-medium';
  };

  const getStatusIcon = () => {
    if (error || job.status === 'failed') {
      return (
        <svg
          className='h-8 w-8 text-destructive'
          fill='none'
          viewBox='0 0 24 24'
          stroke='currentColor'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z'
          />
        </svg>
      );
    }

    if (job.status === 'completed') {
      return (
        <svg
          className='h-8 w-8 text-green-500'
          fill='none'
          viewBox='0 0 24 24'
          stroke='currentColor'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
          />
        </svg>
      );
    }

    return <Spinner size='lg' />;
  };

  const getStatusText = () => {
    if (error) return 'Generation Failed';
    if (job.status === 'failed') return 'Generation Failed';
    if (job.status === 'completed') return 'Generation Complete!';
    if (job.status === 'processing') return 'Generating Your Poster...';
    return 'Starting Generation...';
  };

  const getProgressPercentage = () => {
    return progress?.progress || job.progress || 0;
  };

  return (
    <div className='space-y-6'>
      <div className='text-center'>
        <div className='mb-4'>{getStatusIcon()}</div>

        <h3 className='mb-2 text-xl font-semibold text-foreground'>
          {getStatusText()}
        </h3>

        {progress?.stage && !error && job.status !== 'failed' && (
          <p className='text-muted-foreground'>{progress.stage}</p>
        )}
      </div>

      {/* Progress Bar */}
      {!error && job.status !== 'failed' && job.status !== 'completed' && (
        <Card>
          <div className='p-6'>
            <div className='mb-2 flex items-center justify-between'>
              <span className='text-sm font-medium text-foreground'>
                Progress
              </span>
              <span className='text-sm text-muted-foreground'>
                {Math.round(getProgressPercentage())}%
              </span>
            </div>

            <div className='h-2 w-full rounded-full bg-muted'>
              <div
                className={`h-2 rounded-full transition-all duration-500 ${getProgressColor()}`}
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>

            {progress?.estimatedTimeRemaining && (
              <p className='mt-2 text-center text-xs text-muted-foreground'>
                Estimated time remaining: {progress.estimatedTimeRemaining}{' '}
                seconds
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Generation Details */}
      <Card>
        <div className='p-4'>
          <h4 className='mb-3 text-sm font-medium text-foreground'>
            Generation Details
          </h4>

          <div className='space-y-2 text-sm'>
            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Job ID:</span>
              <span className='font-mono text-xs text-foreground'>
                {job.id}
              </span>
            </div>

            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Credits Used:</span>
              <span className='text-foreground'>{job.creditsUsed}</span>
            </div>

            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Started:</span>
              <span className='text-foreground'>
                {job.createdAt.toLocaleTimeString()}
              </span>
            </div>

            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Status:</span>
              <span
                className={`capitalize ${
                  job.status === 'failed'
                    ? 'text-destructive'
                    : job.status === 'completed'
                      ? 'text-green-600'
                      : 'text-accent-medium'
                }`}
              >
                {job.status}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Error Display */}
      {(error || job.status === 'failed') && (
        <Card className='border-destructive bg-destructive/5'>
          <div className='p-4'>
            <div className='flex items-start space-x-3'>
              <svg
                className='mt-0.5 h-5 w-5 text-destructive'
                fill='currentColor'
                viewBox='0 0 20 20'
              >
                <path
                  fillRule='evenodd'
                  d='M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z'
                  clipRule='evenodd'
                />
              </svg>
              <div>
                <h4 className='text-sm font-medium text-destructive'>
                  Generation Failed
                </h4>
                <p className='mt-1 text-sm text-destructive/80'>
                  {error ||
                    job.error ||
                    'An unexpected error occurred during generation.'}
                </p>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={onRetry}
                  className='mt-3 border-destructive text-destructive hover:bg-destructive hover:text-white'
                >
                  Retry Generation
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Success Message */}
      {job.status === 'completed' && !error && (
        <Card className='border-green-200 bg-green-50'>
          <div className='p-4'>
            <div className='flex items-center space-x-3'>
              <svg
                className='h-5 w-5 text-green-600'
                fill='currentColor'
                viewBox='0 0 20 20'
              >
                <path
                  fillRule='evenodd'
                  d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                  clipRule='evenodd'
                />
              </svg>
              <div>
                <h4 className='text-sm font-medium text-green-800'>
                  Generation Complete!
                </h4>
                <p className='mt-1 text-sm text-green-700'>
                  Your poster has been generated successfully. You can now
                  download or share it.
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
