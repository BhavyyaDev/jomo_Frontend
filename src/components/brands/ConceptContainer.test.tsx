import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecoilRoot } from 'recoil';
import ConceptContainer from './ConceptContainer';
import * as brandStorage from '../../utils/brandStorage';
import * as brandTransformers from '../../utils/brandTransformers';

// Mock the hooks and utilities
vi.mock('../../hooks/useProfileService', () => ({
  useProfileService: () => ({
    createProfile: vi.fn().mockResolvedValue({
      id: 'new-brand-id',
      name: 'Test Brand',
    }),
  }),
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

// Mock the ConceptFlux component for testing
vi.mock('./ConceptFlux', () => ({
  default: ({ onSubmit, isSubmitting }: any) => (
    <div data-testid='concept-flux'>
      <button
        onClick={onSubmit}
        disabled={isSubmitting}
        data-testid='submit-button'
      >
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </button>
    </div>
  ),
}));

describe('ConceptContainer', () => {
  const mockOnCancel = vi.fn();
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the top navigation bar with exit button and title', () => {
    render(
      <RecoilRoot>
        <ConceptContainer onCancel={mockOnCancel} onSuccess={mockOnSuccess} />
      </RecoilRoot>
    );

    // Check for exit button (Requirement 4.5)
    expect(screen.getByText(/Exit/i)).toBeInTheDocument();

    // Check for "Brand Journey" title (Requirement 4.5)
    expect(screen.getByText('Brand Journey')).toBeInTheDocument();
  });

  it('calls onCancel when exit button is clicked', async () => {
    const user = userEvent.setup();

    render(
      <RecoilRoot>
        <ConceptContainer onCancel={mockOnCancel} onSuccess={mockOnSuccess} />
      </RecoilRoot>
    );

    const exitButton = screen.getByRole('button', { name: /exit/i });
    await user.click(exitButton);

    // Requirement 4.6: Exit Creator closes the creation flow
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('renders ConceptFlux component', () => {
    render(
      <RecoilRoot>
        <ConceptContainer onCancel={mockOnCancel} onSuccess={mockOnSuccess} />
      </RecoilRoot>
    );

    expect(screen.getByTestId('concept-flux')).toBeInTheDocument();
  });

  it('loads form draft on mount if available', () => {
    const mockDraft = {
      formData: {
        niche: 'Fashion',
        businessName: 'Test Brand',
        tagline: 'Test Tagline',
        description: 'Test Description',
        logoChoice: '',
        logo: undefined,
        logoMode: 'generate' as const,
        logoPrompt: '',
        logoReference: undefined,
        logoPreview: null,
        colorPaletteChoice: 'custom',
        colorPalette: {
          primary: '#3B82F6',
          secondary: '#64748b',
          accent: '#f59e0b',
        },
        typography: {
          primary: 'Inter',
          secondary: 'Roboto',
        },
        products: [],
        includeAddress: false,
        address: undefined,
      },
      currentStep: 2,
      timestamp: Date.now(),
    };

    vi.spyOn(brandStorage, 'loadFormDraft').mockReturnValue(mockDraft);

    render(
      <RecoilRoot>
        <ConceptContainer onCancel={mockOnCancel} onSuccess={mockOnSuccess} />
      </RecoilRoot>
    );

    // Verify loadFormDraft was called (Requirement 17.4)
    expect(brandStorage.loadFormDraft).toHaveBeenCalled();
  });

  it('applies theme classes correctly', () => {
    const { container } = render(
      <RecoilRoot>
        <ConceptContainer onCancel={mockOnCancel} onSuccess={mockOnSuccess} />
      </RecoilRoot>
    );

    // Check that theme-aware classes are applied
    const mainDiv = container.querySelector('.min-h-screen');
    expect(mainDiv).toBeInTheDocument();
  });
});
