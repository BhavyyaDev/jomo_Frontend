import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { BrowserRouter } from 'react-router-dom';
import { GenerationWizard } from '../GenerationWizard';
import { businessProfilesState, selectedTemplateState, creditBalanceState } from '../../state/atoms';
import { generationService } from '../../services/generationService';
import { templateService } from '../../services/templateService';
import type { BusinessProfile, GenerationJob } from '../../state/atoms';
import type { Template } from '../../types/template';

// Mock services
import { vi } from 'vitest';

vi.mock('../../services/generationService');
vi.mock('../../services/templateService');

const mockGenerationService = generationService as any;
const mockTemplateService = templateService as any;

const mockProfile: BusinessProfile = {
  id: 'profile-1',
  userId: 'user-1',
  name: 'Test Business',
  tagline: 'Test Tagline',
  description: 'Test Description',
  colorPalette: {
    primary: '#FF0000',
    secondary: '#00FF00',
    accent: '#0000FF'
  },
  typography: {
    primary: 'Arial',
    secondary: 'Helvetica'
  },
  products: ['Product 1', 'Product 2'],
  createdAt: new Date(),
  updatedAt: new Date()
};

const mockTemplate: Template = {
  id: 'template-1',
  name: 'Test Template',
  description: 'Test template description',
  thumbnail: 'https://example.com/thumbnail.jpg',
  previewUrl: 'https://example.com/preview.jpg',
  aspectRatio: '1:1',
  tags: ['test', 'template'],
  category: 'Test',
  complexity: 'simple',
  popularity: 85,
  createdAt: new Date(),
  updatedAt: new Date()
};

const mockJob: GenerationJob = {
  id: 'job-1',
  userId: 'user-1',
  profileId: 'profile-1',
  templateId: 'template-1',
  status: 'pending',
  progress: 0,
  creditsUsed: 5,
  createdAt: new Date()
};

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BrowserRouter>
    <RecoilRoot
      initializeState={({ set }) => {
        set(businessProfilesState, [mockProfile]);
        set(creditBalanceState, 100);
      }}
    >
      {children}
    </RecoilRoot>
  </BrowserRouter>
);

describe('GenerationWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockTemplateService.getTemplates = vi.fn().mockResolvedValue({
      data: [mockTemplate],
      total: 1,
      page: 1,
      limit: 20,
      hasMore: false
    });
    
    mockTemplateService.getTemplate = vi.fn().mockResolvedValue(mockTemplate);
    
    mockGenerationService.calculateCost = vi.fn().mockResolvedValue({
      baseCredits: 5,
      complexityMultiplier: 1,
      customizationCredits: 0,
      totalCredits: 5,
      breakdown: [
        { label: 'Base generation', credits: 5 }
      ]
    });
    
    mockGenerationService.createGenerationJob = vi.fn().mockResolvedValue(mockJob);
    
    mockGenerationService.getGenerationProgress = vi.fn().mockResolvedValue({
      jobId: 'job-1',
      status: 'completed',
      progress: 100,
      stage: 'Finalizing'
    });
  });

  it('renders wizard with correct steps', () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={vi.fn()}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Generate Poster')).toBeInTheDocument();
    expect(screen.getByText('Select Profile')).toBeInTheDocument();
    expect(screen.getByText('Choose Template')).toBeInTheDocument();
    expect(screen.getByText('Confirm & Generate')).toBeInTheDocument();
  });

  it('shows profile selection step first', () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Select Business Profile')).toBeInTheDocument();
    expect(screen.getByText('Test Business')).toBeInTheDocument();
    expect(screen.getByText('Test Tagline')).toBeInTheDocument();
  });

  it('advances to template selection after profile selection', async () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
        />
      </TestWrapper>
    );

    // Select profile
    fireEvent.click(screen.getByText('Test Business'));
    
    // Click Next
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      expect(screen.getByText('Choose Template')).toBeInTheDocument();
    });
  });

  it('shows template selection with search and filters', async () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
          initialProfileId="profile-1"
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Search templates...')).toBeInTheDocument();
      expect(screen.getByText('Test Template')).toBeInTheDocument();
    });
  });

  it('advances to cost calculation after template selection', async () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
          initialProfileId="profile-1"
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Template')).toBeInTheDocument();
    });

    // Select template
    fireEvent.click(screen.getByText('Test Template'));
    
    // Click Next
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      expect(screen.getByText('Confirm Generation')).toBeInTheDocument();
      expect(screen.getByText('Credit Cost Breakdown')).toBeInTheDocument();
    });
  });

  it('shows cost breakdown and generation button', async () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
          initialProfileId="profile-1"
          initialTemplateId="template-1"
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Base generation')).toBeInTheDocument();
      expect(screen.getByText('5 credits')).toBeInTheDocument();
      expect(screen.getByText('Total Cost')).toBeInTheDocument();
      expect(screen.getByText('Generate for 5 Credits')).toBeInTheDocument();
    });
  });

  it('starts generation when generate button is clicked', async () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
          initialProfileId="profile-1"
          initialTemplateId="template-1"
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Generate for 5 Credits')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Generate for 5 Credits'));

    await waitFor(() => {
      expect(mockGenerationService.createGenerationJob).toHaveBeenCalledWith({
        profileId: 'profile-1',
        templateId: 'template-1',
        customizations: undefined
      });
    });
  });

  it('shows progress during generation', async () => {
    mockGenerationService.getGenerationProgress.mockResolvedValue({
      jobId: 'job-1',
      status: 'processing',
      progress: 50,
      stage: 'Processing template'
    });

    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
          initialProfileId="profile-1"
          initialTemplateId="template-1"
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Generate for 5 Credits')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Generate for 5 Credits'));

    await waitFor(() => {
      expect(screen.getByText('Generating Your Poster...')).toBeInTheDocument();
      expect(screen.getByText('Processing template')).toBeInTheDocument();
    });
  });

  it('shows result when generation completes', async () => {
    mockGenerationService.getGenerationResult.mockResolvedValue({
      jobId: 'job-1',
      imageUrl: 'https://example.com/result.jpg',
      downloadUrls: {
        original: 'https://example.com/result.jpg',
        high: 'https://example.com/result-high.jpg',
        medium: 'https://example.com/result-medium.jpg',
        low: 'https://example.com/result-low.jpg',
        thumbnail: 'https://example.com/result-thumb.jpg'
      },
      metadata: {
        dimensions: { width: 800, height: 800 },
        format: 'PNG',
        size: 1024000,
        createdAt: new Date()
      }
    });

    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
          initialProfileId="profile-1"
          initialTemplateId="template-1"
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Generate for 5 Credits')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Generate for 5 Credits'));

    await waitFor(() => {
      expect(screen.getByText('Poster Generated Successfully!')).toBeInTheDocument();
      expect(screen.getByText('Download')).toBeInTheDocument();
      expect(screen.getByText('Share Poster')).toBeInTheDocument();
    });
  });

  it('handles insufficient credits', async () => {
    render(
      <TestWrapper>
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, [mockProfile]);
            set(creditBalanceState, 2); // Less than required 5 credits
          }}
        >
          <GenerationWizard
            isOpen={true}
            onClose={jest.fn()}
            initialProfileId="profile-1"
            initialTemplateId="template-1"
          />
        </RecoilRoot>
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Insufficient Credits')).toBeInTheDocument();
      expect(screen.getByText('You need 3 more credits to generate this poster.')).toBeInTheDocument();
      expect(screen.getByText('Buy Credits')).toBeInTheDocument();
    });
  });

  it('handles generation errors with retry option', async () => {
    mockGenerationService.createGenerationJob.mockRejectedValue(new Error('Generation failed'));

    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
          initialProfileId="profile-1"
          initialTemplateId="template-1"
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Generate for 5 Credits')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Generate for 5 Credits'));

    await waitFor(() => {
      expect(screen.getByText('Generation failed')).toBeInTheDocument();
    });
  });

  it('allows navigation between steps', async () => {
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={jest.fn()}
        />
      </TestWrapper>
    );

    // Select profile and go to next step
    fireEvent.click(screen.getByText('Test Business'));
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      expect(screen.getByText('Choose Template')).toBeInTheDocument();
    });

    // Go back to profile selection
    fireEvent.click(screen.getByText('Previous'));

    await waitFor(() => {
      expect(screen.getByText('Select Business Profile')).toBeInTheDocument();
    });
  });

  it('closes wizard and resets state', () => {
    const onClose = vi.fn();
    
    render(
      <TestWrapper>
        <GenerationWizard
          isOpen={true}
          onClose={onClose}
        />
      </TestWrapper>
    );

    // Close the modal (assuming there's a close button)
    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalled();
  });
});