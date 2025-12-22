import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { generationService } from '../services/generationService';
import type { GenerationJob } from '../state/atoms';
import type { GenerationProgress as GenerationProgressType } from '../types/generation';

interface EmbeddedGenerationProgressProps {
  job: GenerationJob;
  onRetry: () => void;
  error: string | null;
}

export const EmbeddedGenerationProgress: React.FC<
  EmbeddedGenerationProgressProps
> = ({ job, onRetry, error }) => {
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

  const getProgressPercentage = () => {
    return progress?.progress || job.progress || 0;
  };

  const getStatusIcon = () => {
    if (error || job.status === 'failed') {
      return (
        <motion.div
          className='flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10'
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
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
        </motion.div>
      );
    }

    if (job.status === 'completed') {
      return (
        <motion.div
          className='flex h-16 w-16 items-center justify-center rounded-full bg-green-100'
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <svg
            className='h-8 w-8 text-green-600'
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
        </motion.div>
      );
    }

    return (
      <motion.div
        className='bg-accent-light flex h-16 w-16 items-center justify-center rounded-full'
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <svg
          className='text-accent-medium h-8 w-8'
          fill='none'
          viewBox='0 0 24 24'
          stroke='currentColor'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
          />
        </svg>
      </motion.div>
    );
  };

  const getStatusText = () => {
    if (error) return 'Generation Failed';
    if (job.status === 'failed') return 'Generation Failed';
    if (job.status === 'completed') return 'Generation Complete!';
    if (job.status === 'processing') return 'Generating Your Poster...';
    return 'Starting Generation...';
  };

  const getStatusDescription = () => {
    if (error || job.status === 'failed') {
      return 'Something went wrong during the generation process. You can try again or contact support if the issue persists.';
    }
    if (job.status === 'completed') {
      return 'Your poster has been generated successfully and is ready for download and sharing.';
    }
    if (progress?.stage) {
      return progress.stage;
    }
    return 'Please wait while we create your personalized poster...';
  };

  return (
    <div className='space-y-8'>
      {/* Status Header */}
      <motion.div
        className='text-center'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className='mb-6'>{getStatusIcon()}</div>

        <h2 className='mb-3 text-2xl font-bold text-foreground'>
          {getStatusText()}
        </h2>

        <p className='mx-auto max-w-2xl text-muted-foreground'>
          {getStatusDescription()}
        </p>
      </motion.div>

      {/* Progress Bar */}
      <AnimatePresence>
        {!error && job.status !== 'failed' && job.status !== 'completed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <div className='p-8'>
                <div className='mb-4 flex items-center justify-between'>
                  <span className='text-sm font-medium text-foreground'>
                    Progress
                  </span>
                  <span className='text-sm text-muted-foreground'>
                    {Math.round(getProgressPercentage())}%
                  </span>
                </div>

                <div className='h-3 w-full overflow-hidden rounded-full bg-muted'>
                  <motion.div
                    className='from-accent-medium to-accent-dark h-full rounded-full bg-gradient-to-r'
                    initial={{ width: '0%' }}
                    animate={{ width: `${getProgressPercentage()}%` }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                  />
                </div>

                {progress?.estimatedTimeRemaining && (
                  <motion.p
                    className='mt-4 text-center text-sm text-muted-foreground'
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    Estimated time remaining: {progress.estimatedTimeRemaining}{' '}
                    seconds
                  </motion.p>
                )}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generation Details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <div className='p-6'>
            <div className='mb-4 flex items-center space-x-2'>
              <svg
                className='text-accent-medium h-5 w-5'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                />
              </svg>
              <h3 className='text-lg font-semibold text-foreground'>
                Generation Details
              </h3>
            </div>

            <div className='grid grid-cols-2 gap-6 text-sm'>
              <div>
                <span className='mb-1 block text-muted-foreground'>
                  Job ID:
                </span>
                <span className='rounded bg-muted px-2 py-1 font-mono text-xs text-foreground'>
                  {job.id}
                </span>
              </div>

              <div>
                <span className='mb-1 block text-muted-foreground'>
                  Credits Used:
                </span>
                <span className='font-semibold text-foreground'>
                  {job.creditsUsed}
                </span>
              </div>

              <div>
                <span className='mb-1 block text-muted-foreground'>
                  Started:
                </span>
                <span className='text-foreground'>
                  {job.createdAt.toLocaleTimeString()}
                </span>
              </div>

              <div>
                <span className='mb-1 block text-muted-foreground'>
                  Status:
                </span>
                <span
                  className={`font-medium capitalize ${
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
      </motion.div>

      {/* Error Display */}
      <AnimatePresence>
        {(error || job.status === 'failed') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className='border-destructive bg-destructive/5'>
              <div className='p-6'>
                <div className='flex items-start space-x-4'>
                  <div className='flex-shrink-0'>
                    <svg
                      className='h-6 w-6 text-destructive'
                      fill='currentColor'
                      viewBox='0 0 20 20'
                    >
                      <path
                        fillRule='evenodd'
                        d='M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z'
                        clipRule='evenodd'
                      />
                    </svg>
                  </div>
                  <div className='flex-1'>
                    <h4 className='mb-2 text-base font-semibold text-destructive'>
                      Generation Failed
                    </h4>
                    <p className='mb-4 text-sm text-destructive/80'>
                      {error ||
                        job.error ||
                        'An unexpected error occurred during generation.'}
                    </p>
                    <Button
                      variant='outline'
                      onClick={onRetry}
                      className='border-destructive text-destructive hover:bg-destructive hover:text-white'
                    >
                      Retry Generation
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Message */}
      <AnimatePresence>
        {job.status === 'completed' && !error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className='border-green-200 bg-green-50'>
              <div className='p-6'>
                <div className='flex items-center space-x-4'>
                  <div className='flex-shrink-0'>
                    <svg
                      className='h-6 w-6 text-green-600'
                      fill='currentColor'
                      viewBox='0 0 20 20'
                    >
                      <path
                        fillRule='evenodd'
                        d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                        clipRule='evenodd'
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className='mb-1 text-base font-semibold text-green-800'>
                      Generation Complete!
                    </h4>
                    <p className='text-sm text-green-700'>
                      Your poster has been generated successfully. You can now
                      download or share it.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fun Facts During Generation */}
      <AnimatePresence>
        {job.status === 'processing' && !error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: 2 }}
          >
            <Card className='bg-accent-light/20'>
              <div className='p-6 text-center'>
                <div className='mb-3'>
                  <svg
                    className='text-accent-medium mx-auto h-8 w-8'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z'
                    />
                  </svg>
                </div>
                <h4 className='text-accent-dark mb-2 text-sm font-semibold'>
                  Did you know?
                </h4>
                <p className='text-accent-dark/80 text-sm'>
                  Our AI analyzes your brand colors and automatically adjusts
                  the template to match your business identity perfectly.
                </p>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
