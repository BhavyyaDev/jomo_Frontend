import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { RecentGenerationsWidget } from '../RecentGenerationsWidget';
import { generationJobsState } from '../../../state/atoms';
import type { GenerationJob } from '../../../state/atoms';

const MockRecoilRoot: React.FC<{
  children: React.ReactNode;
  initialState?: any;
}> = ({ children, initialState = {} }) => (
  <RecoilRoot
    initializeState={snapshot => {
      Object.entries(initialState).forEach(([key, value]) => {
        snapshot.set(key, value);
      });
    }}
  >
    {children}
  </RecoilRoot>
);

describe('RecentGenerationsWidget', () => {
  const mockOnViewAll = vi.fn();
  const mockOnViewGeneration = vi.fn();

  const mockJobs: GenerationJob[] = [
    {
      id: 'job_001',
      userId: 'user-1',
      profileId: 'profile-1',
      templateId: 'template-1',
      status: 'completed',
      progress: 100,
      creditsUsed: 5,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000 + 30000),
    },
    {
      id: 'job_002',
      userId: 'user-1',
      profileId: 'profile-1',
      templateId: 'template-2',
      status: 'processing',
      progress: 75,
      creditsUsed: 3,
      createdAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
    },
    {
      id: 'job_003',
      userId: 'user-1',
      profileId: 'profile-1',
      templateId: 'template-3',
      status: 'failed',
      progress: 0,
      creditsUsed: 4,
      error: 'Processing failed',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders recent generations correctly', () => {
    const initialState = {
      [generationJobsState.key]: mockJobs,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <RecentGenerationsWidget
          onViewAll={mockOnViewAll}
          onViewGeneration={mockOnViewGeneration}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('Recent Generations')).toBeInTheDocument();
    expect(screen.getByText('Generation #job_001')).toBeInTheDocument();
    expect(screen.getByText('Generation #job_002')).toBeInTheDocument();
    expect(screen.getByText('Generation #job_003')).toBeInTheDocument();
  });

  it('displays correct stats summary', () => {
    const initialState = {
      [generationJobsState.key]: mockJobs,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <RecentGenerationsWidget
          onViewAll={mockOnViewAll}
          onViewGeneration={mockOnViewGeneration}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('1')).toBeInTheDocument(); // Completed count
    expect(screen.getByText('1')).toBeInTheDocument(); // In Progress count
    expect(screen.getByText('3')).toBeInTheDocument(); // Total count
  });

  it('shows active jobs badge when there are processing jobs', () => {
    const initialState = {
      [generationJobsState.key]: mockJobs,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <RecentGenerationsWidget
          onViewAll={mockOnViewAll}
          onViewGeneration={mockOnViewGeneration}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('1 Active')).toBeInTheDocument();
  });

  it('shows empty state when no generations exist', () => {
    const initialState = {
      [generationJobsState.key]: [],
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <RecentGenerationsWidget
          onViewAll={mockOnViewAll}
          onViewGeneration={mockOnViewGeneration}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('No generations yet')).toBeInTheDocument();
    expect(
      screen.getByText('Start creating your first poster')
    ).toBeInTheDocument();
  });

  it('calls onViewGeneration when a generation item is clicked', () => {
    const initialState = {
      [generationJobsState.key]: mockJobs,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <RecentGenerationsWidget
          onViewAll={mockOnViewAll}
          onViewGeneration={mockOnViewGeneration}
        />
      </MockRecoilRoot>
    );

    const generationItem = screen
      .getByText('Generation #job_001')
      .closest('div');
    fireEvent.click(generationItem!);
    expect(mockOnViewGeneration).toHaveBeenCalledWith('job_001');
  });

  it('calls onViewAll when View All Generations button is clicked', () => {
    const initialState = {
      [generationJobsState.key]: mockJobs,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <RecentGenerationsWidget
          onViewAll={mockOnViewAll}
          onViewGeneration={mockOnViewGeneration}
        />
      </MockRecoilRoot>
    );

    const viewAllButton = screen.getByText('View All Generations');
    fireEvent.click(viewAllButton);
    expect(mockOnViewAll).toHaveBeenCalledTimes(1);
  });

  it('displays progress for processing jobs', () => {
    const initialState = {
      [generationJobsState.key]: mockJobs,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <RecentGenerationsWidget
          onViewAll={mockOnViewAll}
          onViewGeneration={mockOnViewGeneration}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('shows active jobs progress section when there are processing jobs', () => {
    const initialState = {
      [generationJobsState.key]: mockJobs,
    };

    render(
      <MockRecoilRoot initialState={initialState}>
        <RecentGenerationsWidget
          onViewAll={mockOnViewAll}
          onViewGeneration={mockOnViewGeneration}
        />
      </MockRecoilRoot>
    );

    expect(screen.getByText('1 generation in progress')).toBeInTheDocument();
  });
});
