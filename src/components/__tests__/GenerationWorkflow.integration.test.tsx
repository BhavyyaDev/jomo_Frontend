import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { BrowserRouter } from 'react-router-dom';
import { GeneratePage } from '../../pages/GeneratePage';
import {
  businessProfilesState,
  creditBalanceState,
  generationJobsState,
} from '../../state/atoms';
import { generationService } from '../../services/generationService';
import { templateService } from '../../services/templateService';
import type { BusinessProfile, GenerationJob } from '../../state/atoms';
import type { Template } from '../../types/template';

// Mock services
jest.mock('../../services/generationService');
jest.mock('../../services/templateService');

const mockGenerationService = generationService as jest.Mocked<
  typeof generationService
>;
const mockTemplateService = templateService as jest.Mocked<
  typeof templateService
>;

const mockProfile: BusinessProfile = {
  id: 'profile-1',
  userId: 'user-1',
  name: 'Test Business',
  tagline: 'Test Tagline',
  description: 'Test Description',
  colorPalette: {
    primary: '#FF0000',
    secondary: '#00FF00',
    accent: '#0000FF',
  },
  typography: {
    primary: 'Arial',
    secondary: 'Helvetica',
  },
  products: ['Product 1', 'Product 2'],
  createdAt: new Date(),
  updatedAt: new Date(),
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
  updatedAt: new Date(),
};

const mockJob: GenerationJob = {
  id: 'job-1',
  userId: 'user-1',
  profileId: 'profile-1',
  templateId: 'template-1',
  status: 'pending',
  progress: 0,
  creditsUsed: 5,
  createdAt: new Date(),
};

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BrowserRouter>
    <RecoilRoot
      initializeState={({ set }) => {
        set(businessProfilesState, [mockProfile]);
        set(creditBalanceState, 100);
        set(generationJobsState, []);
      }}
    >
      {children}
    </RecoilRoot>
  </BrowserRouter>
);

describe('Generation Workflow Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Mock template service
    mockTemplateService.getTemplates.mockResolvedValue({
      data: [mockTemplate],
      total: 1,
      page: 1,
      limit: 20,
      hasMore: false,
    });

    mockTemplateService.getTemplate.mockResolvedValue(mockTemplate);

    // Mock generation service
    mockGenerationService.calculateCost.mockResolvedValue({
      baseCredits: 5,
      complexityMultiplier: 1,
      customizationCredits: 0,
      totalCredits: 5,
      breakdown: [{ label: 'Base generation', credits: 5 }],
    });

    mockGenerationService.createGenerationJob.mockResolvedValue(mockJob);

    mockGenerationService.getGenerationProgress.mockResolvedValue({
      jobId: 'job-1',
      status: 'completed',
      progress: 100,
      stage: 'Finalizing',
    });

    mockGenerationService.getGenerationResult.mockResolvedValue({
      jobId: 'job-1',
      imageUrl: 'https://example.com/result.jpg',
      downloadUrls: {
        original: 'https://example.com/result.jpg',
        high: 'https://example.com/result-high.jpg',
        medium: 'https://example.com/result-medium.jpg',
        low: 'https://example.com/result-low.jpg',
        thumbnail: 'https://example.com/result-thumb.jpg',
      },
      metadata: {
        dimensions: { width: 800, height: 800 },
        format: 'PNG',
        size: 1024000,
        createdAt: new Date(),
      },
    });
  });

  it('completes full generation workflow from start to finish', async () => {
    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    // 1. Start generation
    expect(screen.getByText('Generate Poster')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Generate Poster'));

    // 2. Profile selection step
    await waitFor(() => {
      expect(screen.getByText('Select Business Profile')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Test Business'));
    fireEvent.click(screen.getByText('Next'));

    // 3. Template selection step
    await waitFor(() => {
      expect(screen.getByText('Choose Template')).toBeInTheDocument();
      expect(screen.getByText('Test Template')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Test Template'));
    fireEvent.click(screen.getByText('Next'));

    // 4. Cost calculation and confirmation
    await waitFor(() => {
      expect(screen.getByText('Confirm Generation')).toBeInTheDocument();
      expect(screen.getByText('Generate for 5 Credits')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Generate for 5 Credits'));

    // 5. Generation progress
    await waitFor(() => {
      expect(screen.getByText('Generating Your Poster...')).toBeInTheDocument();
    });

    // 6. Generation result
    await waitFor(() => {
      expect(
        screen.getByText('Poster Generated Successfully!')
      ).toBeInTheDocument();
      expect(screen.getByText('Download')).toBeInTheDocument();
      expect(screen.getByText('Share Poster')).toBeInTheDocument();
    });

    // Verify all service calls were made
    expect(mockTemplateService.getTemplates).toHaveBeenCalled();
    expect(mockTemplateService.getTemplate).toHaveBeenCalledWith('template-1');
    expect(mockGenerationService.calculateCost).toHaveBeenCalled();
    expect(mockGenerationService.createGenerationJob).toHaveBeenCalledWith({
      profileId: 'profile-1',
      templateId: 'template-1',
      customizations: undefined,
    });
    expect(mockGenerationService.getGenerationProgress).toHaveBeenCalledWith(
      'job-1'
    );
    expect(mockGenerationService.getGenerationResult).toHaveBeenCalledWith(
      'job-1'
    );
  });

  it('handles generation workflow with URL parameters', async () => {
    // Mock URL search params
    delete (window as any).location;
    (window as any).location = {
      search: '?template=template-1&profile=profile-1',
    };

    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    // Should auto-open wizard and skip to template selection
    await waitFor(() => {
      expect(screen.getByText('Choose Template')).toBeInTheDocument();
    });
  });

  it('shows active generations on the page', async () => {
    const activeJob = {
      ...mockJob,
      status: 'processing' as const,
      progress: 50,
    };

    render(
      <TestWrapper>
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, [mockProfile]);
            set(creditBalanceState, 100);
            set(generationJobsState, [activeJob]);
          }}
        >
          <GeneratePage />
        </RecoilRoot>
      </TestWrapper>
    );

    expect(screen.getByText('Active Generations')).toBeInTheDocument();
  });

  it('shows completed generations on the page', async () => {
    const completedJob = {
      ...mockJob,
      status: 'completed' as const,
      progress: 100,
      result: {
        imageUrl: 'https://example.com/result.jpg',
        downloadUrls: {
          original: 'https://example.com/result.jpg',
          high: 'https://example.com/result-high.jpg',
          medium: 'https://example.com/result-medium.jpg',
          low: 'https://example.com/result-low.jpg',
          thumbnail: 'https://example.com/result-thumb.jpg',
        },
      },
    };

    render(
      <TestWrapper>
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, [mockProfile]);
            set(creditBalanceState, 100);
            set(generationJobsState, [completedJob]);
          }}
        >
          <GeneratePage />
        </RecoilRoot>
      </TestWrapper>
    );

    expect(screen.getByText('Recent Generations')).toBeInTheDocument();
  });

  it('handles generation failure with retry option', async () => {
    mockGenerationService.getGenerationProgress.mockResolvedValue({
      jobId: 'job-1',
      status: 'failed',
      progress: 0,
      stage: 'Failed',
      error: 'Generation failed due to server error',
    });

    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    // Start and complete workflow until generation
    fireEvent.click(screen.getByText('Generate Poster'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Business'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Template'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Generate for 5 Credits'));
    });

    // Should show failure state
    await waitFor(() => {
      expect(screen.getByText('Generation Failed')).toBeInTheDocument();
      expect(screen.getByText('Retry Generation')).toBeInTheDocument();
    });
  });

  it('prevents generation when insufficient credits', async () => {
    render(
      <TestWrapper>
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, [mockProfile]);
            set(creditBalanceState, 2); // Less than required 5 credits
            set(generationJobsState, []);
          }}
        >
          <GeneratePage />
        </RecoilRoot>
      </TestWrapper>
    );

    fireEvent.click(screen.getByText('Generate Poster'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Business'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Template'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      expect(screen.getByText('Insufficient Credits')).toBeInTheDocument();
      expect(
        screen.getByText('You need 3 more credits to generate this poster.')
      ).toBeInTheDocument();
    });
  });

  it('shows empty state when no profiles exist', async () => {
    render(
      <TestWrapper>
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, []); // No profiles
            set(creditBalanceState, 100);
            set(generationJobsState, []);
          }}
        >
          <GeneratePage />
        </RecoilRoot>
      </TestWrapper>
    );

    expect(screen.getByText('Generate Poster')).toBeDisabled();
    expect(
      screen.getByText(
        'You need to create at least one business profile before generating posters.'
      )
    ).toBeInTheDocument();
  });

  it('handles template search and filtering in wizard', async () => {
    const additionalTemplate: Template = {
      ...mockTemplate,
      id: 'template-2',
      name: 'Another Template',
      category: 'Business',
    };

    mockTemplateService.getTemplates.mockResolvedValue({
      data: [mockTemplate, additionalTemplate],
      total: 2,
      page: 1,
      limit: 20,
      hasMore: false,
    });

    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    fireEvent.click(screen.getByText('Generate Poster'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Business'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText('Search templates...')
      ).toBeInTheDocument();
      expect(screen.getByText('Test Template')).toBeInTheDocument();
      expect(screen.getByText('Another Template')).toBeInTheDocument();
    });

    // Test search functionality
    const searchInput = screen.getByPlaceholderText('Search templates...');
    fireEvent.change(searchInput, { target: { value: 'Another' } });

    await waitFor(() => {
      expect(mockTemplateService.getTemplates).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'Another' }),
        1,
        20
      );
    });
  });

  it('supports sharing generated posters', async () => {
    mockGenerationService.shareGeneration.mockResolvedValue({
      shareUrl: 'https://facebook.com/share?url=...',
    });

    // Mock window.open
    const mockOpen = jest.fn();
    (window as any).open = mockOpen;

    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    // Complete generation workflow
    fireEvent.click(screen.getByText('Generate Poster'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Business'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Template'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Generate for 5 Credits'));
    });

    await waitFor(() => {
      expect(screen.getByText('Share Poster')).toBeInTheDocument();
    });

    // Open share modal
    fireEvent.click(screen.getByText('Share Poster'));

    await waitFor(() => {
      expect(
        screen.getByText('Choose a platform to share your generated poster:')
      ).toBeInTheDocument();
    });

    // Test Facebook sharing
    fireEvent.click(screen.getByText('Facebook'));

    await waitFor(() => {
      expect(mockGenerationService.shareGeneration).toHaveBeenCalledWith(
        'job-1',
        'facebook'
      );
      expect(mockOpen).toHaveBeenCalledWith(
        'https://facebook.com/share?url=...',
        '_blank',
        'width=600,height=400'
      );
    });
  });

  it('supports downloading generated posters', async () => {
    // Mock document.createElement and related DOM methods
    const mockLink = {
      href: '',
      download: '',
      click: jest.fn(),
    };
    const mockCreateElement = jest.fn().mockReturnValue(mockLink);
    const mockAppendChild = jest.fn();
    const mockRemoveChild = jest.fn();

    (document as any).createElement = mockCreateElement;
    (document.body as any).appendChild = mockAppendChild;
    (document.body as any).removeChild = mockRemoveChild;

    render(
      <TestWrapper>
        <GeneratePage />
      </TestWrapper>
    );

    // Complete generation workflow
    fireEvent.click(screen.getByText('Generate Poster'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Business'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Test Template'));
    });
    fireEvent.click(screen.getByText('Next'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Generate for 5 Credits'));
    });

    await waitFor(() => {
      expect(screen.getByText('Download')).toBeInTheDocument();
    });

    // Test download
    fireEvent.click(screen.getByText('Download'));

    await waitFor(() => {
      expect(mockCreateElement).toHaveBeenCalledWith('a');
      expect(mockLink.click).toHaveBeenCalled();
    });
  });
});
