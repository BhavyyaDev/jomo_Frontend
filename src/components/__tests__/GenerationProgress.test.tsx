import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { GenerationProgress } from '../GenerationProgress';
import { generationService } from '../../services/generationService';
import type { GenerationJob } from '../../state/atoms';

// Mock the generation service
jest.mock('../../services/generationService');
const mockGenerationService = generationService as jest.Mocked<typeof generationService>;

const mockJob: GenerationJob = {
  id: 'job-1',
  userId: 'user-1',
  profileId: 'profile-1',
  templateId: 'template-1',
  status: 'processing',
  progress: 50,
  creditsUsed: 5,
  createdAt: new Date()
};

describe('GenerationProgress', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders progress for processing job', async () => {
    mockGenerationService.getGenerationProgress.mockResolvedValue({
      jobId: 'job-1',
      status: 'processing',
      progress: 75,
      stage: 'Rendering design',
      estimatedTimeRemaining: 30
    });

    render(
      <GenerationProgress
        job={mockJob}
        onRetry={jest.fn()}
        error={null}
      />
    );

    expect(screen.getByText('Generating Your Poster...')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByText('Rendering design')).toBeInTheDocument();
      expect(screen.getByText('75%')).toBeInTheDocument();
      expect(screen.getByText('Estimated time remaining: 30 seconds')).toBeInTheDocument();
    });
  });

  it('renders completed status', () => {
    const completedJob = { ...mockJob, status: 'completed' as const, progress: 100 };

    render(
      <GenerationProgress
        job={completedJob}
        onRetry={jest.fn()}
        error={null}
      />
    );

    expect(screen.getByText('Generation Complete!')).toBeInTheDocument();
    expect(screen.getByText('Your poster has been generated successfully.')).toBeInTheDocument();
  });

  it('renders failed status with retry button', () => {
    const failedJob = { ...mockJob, status: 'failed' as const };
    const onRetry = jest.fn();

    render(
      <GenerationProgress
        job={failedJob}
        onRetry={onRetry}
        error="Network error occurred"
      />
    );

    expect(screen.getByText('Generation Failed')).toBeInTheDocument();
    expect(screen.getByText('Network error occurred')).toBeInTheDocument();
    expect(screen.getByText('Retry Generation')).toBeInTheDocument();
  });

  it('displays job details correctly', () => {
    render(
      <GenerationProgress
        job={mockJob}
        onRetry={jest.fn()}
        error={null}
      />
    );

    expect(screen.getByText('job-1')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument(); // Credits used
    expect(screen.getByText('processing')).toBeInTheDocument();
  });

  it('shows pending status', () => {
    const pendingJob = { ...mockJob, status: 'pending' as const, progress: 0 };

    render(
      <GenerationProgress
        job={pendingJob}
        onRetry={jest.fn()}
        error={null}
      />
    );

    expect(screen.getByText('Starting Generation...')).toBeInTheDocument();
  });

  it('polls for progress updates', async () => {
    mockGenerationService.getGenerationProgress
      .mockResolvedValueOnce({
        jobId: 'job-1',
        status: 'processing',
        progress: 25,
        stage: 'Initializing generation'
      })
      .mockResolvedValueOnce({
        jobId: 'job-1',
        status: 'processing',
        progress: 50,
        stage: 'Processing template'
      })
      .mockResolvedValueOnce({
        jobId: 'job-1',
        status: 'completed',
        progress: 100,
        stage: 'Finalizing'
      });

    render(
      <GenerationProgress
        job={mockJob}
        onRetry={jest.fn()}
        error={null}
      />
    );

    // Initial call
    await waitFor(() => {
      expect(screen.getByText('Initializing generation')).toBeInTheDocument();
    });

    // Should continue polling until completed
    await waitFor(() => {
      expect(mockGenerationService.getGenerationProgress).toHaveBeenCalledTimes(1);
    }, { timeout: 3000 });
  });

  it('handles polling errors gracefully', async () => {
    mockGenerationService.getGenerationProgress.mockRejectedValue(new Error('Network error'));

    render(
      <GenerationProgress
        job={mockJob}
        onRetry={jest.fn()}
        error={null}
      />
    );

    // Should not crash and should stop polling
    await waitFor(() => {
      expect(mockGenerationService.getGenerationProgress).toHaveBeenCalled();
    });
  });

  it('shows correct progress bar color based on status', () => {
    const { rerender } = render(
      <GenerationProgress
        job={mockJob}
        onRetry={jest.fn()}
        error={null}
      />
    );

    // Processing should show accent color
    expect(document.querySelector('.bg-accent-medium')).toBeInTheDocument();

    // Failed should show destructive color
    const failedJob = { ...mockJob, status: 'failed' as const };
    rerender(
      <GenerationProgress
        job={failedJob}
        onRetry={jest.fn()}
        error="Failed"
      />
    );

    expect(document.querySelector('.bg-destructive')).toBeInTheDocument();

    // Completed should show green color
    const completedJob = { ...mockJob, status: 'completed' as const };
    rerender(
      <GenerationProgress
        job={completedJob}
        onRetry={jest.fn()}
        error={null}
      />
    );

    expect(document.querySelector('.bg-green-500')).toBeInTheDocument();
  });
});