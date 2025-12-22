import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { CostCalculator } from '../CostCalculator';
import { businessProfilesState } from '../../state/atoms';
import { generationService } from '../../services/generationService';
import { templateService } from '../../services/templateService';
import type { BusinessProfile } from '../../state/atoms';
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
  category: 'Test Category',
  complexity: 'medium',
  popularity: 85,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <RecoilRoot
    initializeState={({ set }) => {
      set(businessProfilesState, [mockProfile]);
    }}
  >
    {children}
  </RecoilRoot>
);

describe('CostCalculator', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockTemplateService.getTemplate.mockResolvedValue(mockTemplate);
    mockGenerationService.calculateCost.mockResolvedValue({
      baseCredits: 5,
      complexityMultiplier: 1.5,
      customizationCredits: 2,
      totalCredits: 10,
      breakdown: [
        { label: 'Base generation', credits: 5 },
        { label: 'Medium template', credits: 3 },
        { label: 'Customizations', credits: 2 },
      ],
    });
  });

  it('renders loading state initially', () => {
    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Calculating cost...')).toBeInTheDocument();
  });

  it('displays profile and template summaries', async () => {
    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Selected Profile')).toBeInTheDocument();
      expect(screen.getByText('Test Business')).toBeInTheDocument();
      expect(screen.getByText('Test Tagline')).toBeInTheDocument();

      expect(screen.getByText('Selected Template')).toBeInTheDocument();
      expect(screen.getByText('Test Template')).toBeInTheDocument();
      expect(screen.getByText('Test Category • 1:1')).toBeInTheDocument();
    });
  });

  it('displays cost breakdown correctly', async () => {
    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Credit Cost Breakdown')).toBeInTheDocument();
      expect(screen.getByText('Base generation')).toBeInTheDocument();
      expect(screen.getByText('5 credits')).toBeInTheDocument();
      expect(screen.getByText('Medium template')).toBeInTheDocument();
      expect(screen.getByText('3 credits')).toBeInTheDocument();
      expect(screen.getByText('Customizations')).toBeInTheDocument();
      expect(screen.getByText('2 credits')).toBeInTheDocument();
      expect(screen.getByText('Total Cost')).toBeInTheDocument();
      expect(screen.getByText('10 credits')).toBeInTheDocument();
    });
  });

  it('shows available credits', async () => {
    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Available Credits')).toBeInTheDocument();
      expect(screen.getByText('50')).toBeInTheDocument();
    });
  });

  it('shows generate button when credits are sufficient', async () => {
    const onGenerate = jest.fn();

    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={onGenerate}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Generate for 10 Credits')).toBeInTheDocument();
      expect(screen.getByText('Generate for 10 Credits')).not.toBeDisabled();
    });
  });

  it('shows insufficient credits warning when credits are low', async () => {
    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={5} // Less than required 10 credits
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Insufficient Credits')).toBeInTheDocument();
      expect(
        screen.getByText('You need 5 more credits to generate this poster.')
      ).toBeInTheDocument();
      expect(screen.getByText('Buy Credits')).toBeInTheDocument();
      expect(screen.getByText('Insufficient Credits')).toBeDisabled();
    });
  });

  it('shows loading state on generate button when generating', async () => {
    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={true}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Generating...')).toBeInTheDocument();
      expect(screen.getByText('Generating...')).toBeDisabled();
    });
  });

  it('handles template not found error', async () => {
    mockTemplateService.getTemplate.mockResolvedValue(null);

    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Error Loading Data')).toBeInTheDocument();
      expect(screen.getByText('Template not found')).toBeInTheDocument();
      expect(screen.getByText('Try Again')).toBeInTheDocument();
    });
  });

  it('handles profile not found error', async () => {
    render(
      <TestWrapper>
        <RecoilRoot
          initializeState={({ set }) => {
            set(businessProfilesState, []); // No profiles
          }}
        >
          <CostCalculator
            profileId='profile-1'
            templateId='template-1'
            availableCredits={50}
            onGenerate={jest.fn()}
            isGenerating={false}
          />
        </RecoilRoot>
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Error Loading Data')).toBeInTheDocument();
      expect(screen.getByText('Profile not found')).toBeInTheDocument();
    });
  });

  it('handles cost calculation error', async () => {
    mockGenerationService.calculateCost.mockRejectedValue(
      new Error('Cost calculation failed')
    );

    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Error Loading Data')).toBeInTheDocument();
      expect(screen.getByText('Cost calculation failed')).toBeInTheDocument();
    });
  });

  it('includes customizations in cost calculation', async () => {
    const customizations = {
      text: 'Custom text',
      colors: ['#FF0000', '#00FF00'],
      fonts: ['Arial'],
    };

    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          customizations={customizations}
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(mockGenerationService.calculateCost).toHaveBeenCalledWith(
        mockTemplate,
        customizations
      );
    });
  });

  it('displays profile color palette', async () => {
    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      const colorElements = document.querySelectorAll(
        '[style*="background-color"]'
      );
      expect(colorElements.length).toBeGreaterThan(0);
    });
  });

  it('displays template complexity badge', async () => {
    render(
      <TestWrapper>
        <CostCalculator
          profileId='profile-1'
          templateId='template-1'
          availableCredits={50}
          onGenerate={jest.fn()}
          isGenerating={false}
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('medium')).toBeInTheDocument();
    });
  });
});
