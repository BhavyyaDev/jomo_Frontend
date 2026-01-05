import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useRecoilValue } from 'recoil';
import { themeState } from '../../state/atoms';
import { useProfileService } from '../../hooks/useProfileService';
import {
  saveFormDraft,
  loadFormDraft,
  clearFormDraft,
  type FormDraftStorage,
} from '../../utils/brandStorage';
import { transformFormDataToAPI } from '../../utils/brandTransformers';
import type { BrandCreationForm } from '../../utils/brandTransformers';
import ConceptFlux from './ConceptFlux';

interface ConceptContainerProps {
  onCancel: () => void;
  onSuccess: (brandName: string) => void;
  /** Skip draft check - used when new user is creating their first brand */
  skipDraftCheck?: boolean;
}

// Initial form state
const INITIAL_FORM_STATE: BrandCreationForm = {
  niche: '',
  businessName: '',
  tagline: '',
  description: '',
  logoChoice: '',
  logo: undefined,
  logoMode: 'generate',
  logoPrompt: '',
  logoReference: undefined,
  logoPreview: null,
  colorPaletteChoice: 'custom',
  colorPalette: {
    primary: '',
    secondary: '',
    accent: '',
  },
  typography: {
    primary: '',
    secondary: '',
  },
  products: [],
  includeAddress: false,
  address: undefined,
};

const ConceptContainer: React.FC<ConceptContainerProps> = ({
  onCancel,
  onSuccess,
  skipDraftCheck = false,
}) => {
  const theme = useRecoilValue(themeState);
  const { createProfile } = useProfileService();

  const [formData, setFormData] =
    useState<BrandCreationForm>(INITIAL_FORM_STATE);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Draft resume dialog state
  const [showDraftDialog, setShowDraftDialog] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<FormDraftStorage | null>(
    null
  );

  // Check for draft on mount
  useEffect(() => {
    if (skipDraftCheck) {
      console.log('[ConceptContainer] Skipping draft check for new user');
      // Clear any existing draft for fresh start
      clearFormDraft();
      return;
    }

    const draft = loadFormDraft();
    if (draft && (draft.formData.businessName || draft.formData.niche)) {
      console.log('[ConceptContainer] Found existing draft:', draft);
      setPendingDraft(draft);
      setShowDraftDialog(true);
    }
  }, [skipDraftCheck]);

  // Check for trial draft on mount (takes priority over regular draft)
  useEffect(() => {
    const trialDraftStr = localStorage.getItem('trialBrandDraft');

    if (trialDraftStr) {
      try {
        const trialDraft = JSON.parse(trialDraftStr);
        console.log('[ConceptContainer] Found trial draft:', trialDraft);

        // Auto-fill niche from trial draft
        setFormData(prev => ({
          ...prev,
          niche: trialDraft.niche || '',
        }));

        // Skip to step 1 (business name) - step 0 is niche selection
        setCurrentStep(1);

        console.log(
          '[ConceptContainer] Trial draft loaded, skipping to business name step'
        );
      } catch (error) {
        console.error('[ConceptContainer] Error parsing trial draft:', error);
        localStorage.removeItem('trialBrandDraft');
      }
    }
  }, []); // Run once on mount

  // Handle resume draft
  const handleResumeDraft = () => {
    if (pendingDraft) {
      console.log('[ConceptContainer] Resuming draft');
      setFormData(pendingDraft.formData);
      setCurrentStep(pendingDraft.currentStep);
      toast.success('Draft resumed successfully');
    }
    setShowDraftDialog(false);
    setPendingDraft(null);
  };

  // Handle start fresh
  const handleStartFresh = () => {
    console.log('[ConceptContainer] Starting fresh, clearing draft');
    clearFormDraft();
    setFormData(INITIAL_FORM_STATE);
    setCurrentStep(0);
    setShowDraftDialog(false);
    setPendingDraft(null);
  };

  // Format timestamp for display
  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  // Save form draft whenever formData or currentStep changes
  useEffect(() => {
    // Don't save if we're on the initial state
    if (formData.businessName || formData.niche || formData.description) {
      saveFormDraft(formData, currentStep);
    }
  }, [formData, currentStep]);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [error]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Transform form data to API format
      const apiData = transformFormDataToAPI(formData);

      console.log('[ConceptContainer] Submitting brand creation:', apiData);

      // Call Profile_Service to create the brand
      const newBrand = await createProfile(apiData as any);

      console.log('[ConceptContainer] Brand created successfully:', newBrand);

      // Clear form draft on success
      clearFormDraft();

      // Call success callback with brand name
      console.log(
        '[ConceptContainer] Calling onSuccess with brand name:',
        formData.businessName
      );
      onSuccess(formData.businessName);
    } catch (err) {
      // Log actual error for debugging
      console.error('[ConceptContainer] Brand creation failed:', err);

      // Display generic error message to user (Requirements 16.1, 16.2)
      setError('Something went wrong');
      toast.error('Something went wrong');

      // Re-enable submit button (Requirement 16.5)
      setIsSubmitting(false);

      // Keep Creation_Flow open and maintain form data (Requirements 16.4, 16.6)
      // Form data is already maintained in state
    }
  };

  return (
    <div
      className={`relative min-h-screen ${
        theme === 'dark'
          ? 'bg-[#050505] bg-[radial-gradient(circle_at_center,_#0b322e_0%,_#050505_100%)]'
          : 'bg-gray-50 bg-[radial-gradient(circle_at_center,_#e0f2f1_0%,_#f9fafb_100%)]'
      }`}
    >
      {/* Draft Resume Dialog */}
      {showDraftDialog && pendingDraft && (
        <div className='fixed inset-0 z-[70] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm'>
          <div className='w-full max-w-md rounded-lg border border-border bg-background p-6 shadow-lg'>
            <h2 className='mb-2 text-xl font-bold text-foreground'>
              Resume Draft?
            </h2>
            <p className='mb-4 text-muted-foreground'>
              {Date.now() - pendingDraft.timestamp > 24 * 60 * 60 * 1000
                ? 'We found a draft from more than 24 hours ago. Would you like to resume it or start fresh?'
                : 'We found a saved draft. Would you like to continue where you left off?'}
            </p>
            <div className='mb-6 space-y-2 text-sm'>
              <p>
                <span className='font-medium text-foreground'>
                  Business Name:
                </span>{' '}
                <span className='text-foreground'>
                  {pendingDraft.formData.businessName || 'Not set'}
                </span>
              </p>
              <p>
                <span className='font-medium text-foreground'>Last Saved:</span>{' '}
                <span className='text-foreground'>
                  {formatTimestamp(pendingDraft.timestamp)}
                </span>
              </p>
            </div>
            <div className='flex gap-3'>
              <button
                onClick={handleStartFresh}
                className='flex-1 rounded-md bg-secondary px-4 py-2 text-secondary-foreground hover:bg-secondary/80'
              >
                Start Fresh
              </button>
              <button
                onClick={handleResumeDraft}
                className='flex-1 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90'
              >
                Resume
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Toast - Fixed position at top center */}
      {error && (
        <div
          className={`animate-bounce-in fixed left-1/2 top-6 z-[60] w-[90%] -translate-x-1/2 rounded-lg border px-6 py-3 text-center text-sm shadow-xl md:w-auto ${
            theme === 'dark'
              ? 'border-red-700 bg-red-900/90 text-white'
              : 'border-red-300 bg-red-100 text-red-900'
          }`}
          role='alert'
          aria-live='assertive'
        >
          ⚠️ {error}
        </div>
      )}

      {/* Top Navigation Bar - Requirements 4.5 */}
      <div
        className={`fixed left-0 top-0 z-50 flex w-full items-center justify-between border-b px-4 py-3 md:px-6 md:py-4 ${
          theme === 'dark'
            ? 'border-white/5 bg-black/50 backdrop-blur-md'
            : 'border-gray-200 bg-white/50 backdrop-blur-md'
        }`}
      >
        {/* Exit Creator Button - Requirement 4.6 */}
        <button
          onClick={onCancel}
          className={`z-20 flex items-center gap-1 font-mono text-xs uppercase tracking-wider transition-colors md:text-sm ${
            theme === 'dark'
              ? 'text-gray-400 hover:text-white'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          aria-label='Exit brand creator'
        >
          <span className='text-base leading-none md:text-lg'>←</span>
          <span>
            Exit <span className='hidden xs:inline'>Creator</span>
          </span>
        </button>

        {/* Centered Title - "Brand Journey" - Requirement 4.5 */}
        <div
          className={`pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap text-[10px] font-bold uppercase tracking-wider md:text-xs ${
            theme === 'dark' ? 'text-teal-550' : 'text-teal-600'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 animate-pulse rounded-full md:h-2 md:w-2 ${
              theme === 'dark' ? 'bg-teal-550' : 'bg-teal-600'
            }`}
          ></span>
          Brand Journey
        </div>

        {/* Empty spacer to balance layout */}
        <div className='w-8 md:w-24'></div>
      </div>

      {/* Main Content Area */}
      <div className='mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 pb-20 pt-20 md:px-6 md:pt-24'>
        <ConceptFlux
          formData={formData}
          setFormData={setFormData}
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
};

export default ConceptContainer;
