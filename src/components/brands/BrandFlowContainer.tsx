import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRecoilState, useSetRecoilState } from 'recoil';
import { useAuth0 } from '@auth0/auth0-react';
import {
  brandFormState,
  brandCurrentStepState,
  brandLoadingState,
  brandSavingState,
  brandValidationErrorsState,
  brandDraftState,
  activeProfileIdState,
  type BrandFormData,
  type BrandDraft,
} from '../../state/atoms';
import { saveDraft, loadDraft, clearDraft } from '../../utils/brandDraft';
import { brandService } from '../../services/brandService';
import { useProfileService } from '../../hooks/useProfileService';
import { toast } from 'sonner';
import { StepLayout } from './StepLayout';
import { BrandFlowSkeleton } from '../ui/skeletons/BrandFlowSkeleton';
import {
  Step0_Welcome,
  Step1_NicheSelection,
  Step2_BusinessName,
  Step3_Tagline,
  Step4_Description,
  Step5_LogoChoice,
  Step6_LogoUploadOrGenerate,
  Step7_ColorPaletteChoice,
  Step8_ColorPalette,
  Step9_FontSelection,
  Step10_ProductsServices,
  Step11_Address,
  Step12_Preview,
} from './steps';
import {
  Sparkles,
  Briefcase,
  MessageSquare,
  FileText,
  Image as ImageIcon,
  Palette,
  Type,
  Package,
  MapPin,
  Check,
  Wand2,
} from 'lucide-react';

interface BrandFlowContainerProps {
  mode: 'create' | 'edit';
}

const BrandFlowContainer: React.FC<BrandFlowContainerProps> = ({ mode }) => {
  const navigate = useNavigate();
  const { step: stepParam, id: brandId } = useParams<{
    step?: string;
    id?: string;
  }>();
  const profileService = useProfileService();

  // Recoil state
  const [formData, setFormData] = useRecoilState(brandFormState);
  const [currentStep, setCurrentStep] = useRecoilState(brandCurrentStepState);
  const [isLoading, setIsLoading] = useRecoilState(brandLoadingState);
  const [isSaving, setIsSaving] = useRecoilState(brandSavingState);
  const [validationErrors, setValidationErrors] = useRecoilState(
    brandValidationErrorsState
  );
  const [, setDraft] = useRecoilState(brandDraftState);
  const setActiveProfileId = useSetRecoilState(activeProfileIdState);

  // Auth0
  const { getAccessTokenSilently } = useAuth0();

  // Local state
  const [isDirty, setIsDirty] = useState(false);
  const [originalData, setOriginalData] = useState<BrandFormData | null>(null);
  const [showResumeDraftDialog, setShowResumeDraftDialog] = useState(false);
  const [draftToResume, setDraftToResume] = useState<BrandDraft | null>(null);
  const [showMagicLoading, setShowMagicLoading] = useState(false);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  // Step validation system (subtask 3.4)
  const validateStep = useCallback(
    (
      step: number,
      data: BrandFormData,
      skipNiche: boolean = false
    ): Record<string, string> => {
      const errors: Record<string, string> = {};

      switch (step) {
        case 0: // Welcome - no validation needed
          break;

        case 1: // Niche Selection
          // Skip niche validation if requested (used in edit mode)
          if (!skipNiche && !data.niche) {
            errors.niche = 'Please select a business niche';
          }
          break;

        case 2: // Business Name
          if (!data.businessName.trim()) {
            errors.businessName = 'Business name is required';
          } else if (data.businessName.length > 100) {
            errors.businessName =
              'Business name must be less than 100 characters';
          }
          break;

        case 3: // Tagline
          if (!data.tagline.trim()) {
            errors.tagline = 'Tagline is required';
          } else if (data.tagline.length > 200) {
            errors.tagline = 'Tagline must be less than 200 characters';
          }
          break;

        case 4: // Description
          if (!data.description.trim()) {
            errors.description = 'Description is required';
          } else if (data.description.length > 1000) {
            errors.description =
              'Description must be less than 1000 characters';
          }
          break;

        case 5: // Logo Choice
          if (!data.logoChoice) {
            errors.logoChoice = 'Please choose a logo option';
          }
          break;

        case 6: // Logo Upload or Generate
          if (!data.logo) {
            errors.logo = 'Please upload or generate a logo';
          }
          break;

        case 7: // Color Palette Choice
          if (!data.colorPaletteChoice) {
            errors.colorPaletteChoice = 'Please choose a color palette option';
          }
          break;

        case 8: // Color Palette
          const hexPattern = /^#[0-9A-Fa-f]{6}$/;
          if (!hexPattern.test(data.colorPalette.primary)) {
            errors.primary = 'Invalid primary color format';
          }
          if (!hexPattern.test(data.colorPalette.secondary)) {
            errors.secondary = 'Invalid secondary color format';
          }
          if (!hexPattern.test(data.colorPalette.accent)) {
            errors.accent = 'Invalid accent color format';
          }
          break;

        case 9: // Font Selection
          if (!data.typography.primary || !data.typography.secondary) {
            errors.typography = 'Please select a font pair';
          }
          break;

        case 10: // Products & Services
          if (data.products.length === 0) {
            errors.products = 'Please add at least one product or service';
          }
          break;

        case 11: // Address (optional)
          if (data.includeAddress && data.address) {
            if (!data.address.street?.trim()) {
              errors.street = 'Street address is required';
            }
            if (!data.address.city?.trim()) {
              errors.city = 'City is required';
            }
            if (!data.address.state?.trim()) {
              errors.state = 'State is required';
            }
            if (!data.address.zipCode?.trim()) {
              errors.zipCode = 'Pincode is required';
            } else if (!/^[0-9]{6}$/.test(data.address.zipCode)) {
              errors.zipCode = 'Invalid pincode format (6 digits required)';
            }
          }
          break;

        case 12: // Preview - final validation
          // Validate all required fields
          // Note: Skip niche validation in edit mode as it's not stored in the profile
          const allErrors = {
            ...validateStep(1, data, skipNiche), // Skip niche if requested
            ...validateStep(2, data, skipNiche),
            ...validateStep(3, data, skipNiche),
            ...validateStep(4, data, skipNiche),
            ...validateStep(6, data, skipNiche),
            ...validateStep(8, data, skipNiche),
            ...validateStep(9, data, skipNiche),
            ...validateStep(10, data, skipNiche),
            ...validateStep(11, data, skipNiche),
          };
          return allErrors;
      }

      return errors;
    },
    []
  );

  // Navigation handlers
  const navigateToStep = useCallback(
    (step: number) => {
      const basePath =
        mode === 'edit' ? `/brands/${brandId}/edit` : '/brands/new';
      navigate(`${basePath}/${step}`);
      // Scroll to top when navigating between steps
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [mode, brandId, navigate]
  );

  const handleNext = useCallback(() => {
    // Validate current step before proceeding
    const errors = validateStep(currentStep, formData);
    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      // Focus first invalid field
      setTimeout(() => {
        const firstErrorField = document.querySelector('[aria-invalid="true"]');
        if (firstErrorField instanceof HTMLElement) {
          firstErrorField.focus();
        }
      }, 100);

      toast.error('Please fix the errors before proceeding');
      return;
    }

    // Clear validation errors and proceed
    setValidationErrors({});

    // In edit mode, skip directly to preview (step 12) after editing any step
    // except when already on preview or welcome screen
    let nextStep;
    if (mode === 'edit' && currentStep > 0 && currentStep < 12) {
      nextStep = 12; // Jump to preview
    } else {
      nextStep = currentStep + 1; // Normal flow
    }

    setCurrentStep(nextStep);
    navigateToStep(nextStep);
  }, [
    currentStep,
    formData,
    validateStep,
    setValidationErrors,
    setCurrentStep,
    navigateToStep,
    mode,
  ]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      // Clear validation errors when going back
      setValidationErrors({});
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      navigateToStep(prevStep);
    } else {
      // At step 0, cancel and go back to brands list
      handleCancel();
    }
  }, [currentStep, navigateToStep, setCurrentStep, setValidationErrors]);

  const handleCancel = useCallback(() => {
    // Clear draft when canceling in both create and edit modes
    // This prevents draft from interfering with future brand creation
    console.log(
      '[Draft] handleCancel called - clearing draft and resetting state'
    );
    clearDraft();

    // Reset Recoil state to initial values
    setFormData({
      niche: '',
      businessName: '',
      tagline: '',
      description: '',
      logoChoice: '',
      logo: undefined,
      logoStyle: undefined,
      colorPaletteChoice: '',
      colorPalette: { primary: '', secondary: '', accent: '' },
      typography: { primary: '', secondary: '' },
      products: [],
      includeAddress: false,
      address: undefined,
    });
    setCurrentStep(0);
    setOriginalData(null);
    setIsDirty(false);
    setValidationErrors({});

    console.log('[Draft] State reset complete, navigating to /brands');
    navigate('/brands');
  }, [
    navigate,
    setFormData,
    setCurrentStep,
    setOriginalData,
    setIsDirty,
    setValidationErrors,
  ]);

  const handleSkip = useCallback(() => {
    // Skip to next step (used for optional steps like address)
    // Clear validation errors
    setValidationErrors({});
    handleNext();
  }, [handleNext, setValidationErrors]);

  // Brand submission handler (subtask 10.7)
  const handleSubmit = useCallback(async () => {
    // Scroll to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Show magic loading
    setShowMagicLoading(true);

    // Final validation before submission
    // In edit mode, skip niche validation as it's not stored in the profile
    const skipNicheValidation = mode === 'edit';
    const errors = validateStep(12, formData, skipNicheValidation);

    if (Object.keys(errors).length > 0) {
      setShowMagicLoading(false);
      setValidationErrors(errors);
      toast.error('Please fix all errors before submitting');

      // Navigate to first step with errors
      // Skip step 1 (niche) in edit mode
      const errorSteps =
        mode === 'edit'
          ? [2, 3, 4, 6, 8, 9, 10, 11]
          : [1, 2, 3, 4, 6, 8, 9, 10, 11];
      for (const step of errorSteps) {
        const stepErrors = validateStep(step, formData, skipNicheValidation);
        if (Object.keys(stepErrors).length > 0) {
          navigateToStep(step);
          break;
        }
      }

      throw new Error('Validation failed');
    }

    try {
      let result;

      // Convert BrandFormData to profile format
      const profileData = brandService.convertToProfileFormat(formData);

      if (mode === 'edit' && brandId) {
        // Update existing brand
        result = await profileService.updateProfile(brandId, profileData);
      } else {
        // Create new brand
        result = await profileService.createProfile(profileData);
      }

      // Show success animation
      setShowMagicLoading(false);
      setShowSuccessAnimation(true);
      toast.success(
        mode === 'edit'
          ? 'Brand updated successfully!'
          : 'Brand created successfully!'
      );

      // Auto-activate the brand (both create and edit modes)
      setActiveProfileId({ id: result.id, name: result.name });
      console.log('Brand auto-activated:', result.id);

      // Clear draft after successful submission
      clearDraft();
      setDraft(null);
      setIsDirty(false);

      // Check if this is a trial user (first profile creation after trial)
      const isGuest = localStorage.getItem('isGuest');
      const guestJobId = localStorage.getItem('guestJobId');

      if (isGuest === 'true' && guestJobId && mode === 'create') {
        console.log('[Trial] Syncing profile to job:', {
          guestJobId,
          profileId: result.id,
        });

        try {
          // Call backend to sync profile to job
          const token = await getAccessTokenSilently();
          const response = await fetch(
            `${import.meta.env.VITE_API_BASE_URL}/api/auth/sync-profile-to-job`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                jobId: guestJobId,
                profileId: result.id,
              }),
            }
          );

          const data = await response.json();

          if (response.ok && data.success) {
            console.log('[Trial] Profile synced successfully');

            // Clean up trial data
            localStorage.removeItem('isGuest');
            localStorage.removeItem('trialBrandDraft');

            // Navigate to gallery after animation
            setTimeout(() => {
              navigate('/gallery');
            }, 2000);
            return; // Exit early to prevent normal navigation
          } else {
            console.error('[Trial] Profile sync failed:', data);
            toast.error(
              'Could not link your trial poster. Please check your gallery.'
            );
          }
        } catch (error) {
          console.error('[Trial] Error syncing profile:', error);
          toast.error(
            'Could not link your trial poster. Please check your gallery.'
          );
        }
      }

      // Reset form state to initial values
      setFormData({
        niche: '',
        businessName: '',
        tagline: '',
        description: '',
        logoChoice: '',
        logo: undefined,
        logoStyle: undefined,
        colorPaletteChoice: '',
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
      });

      // Reset original data (used for dirty checking in edit mode)
      setOriginalData(null);

      // Reset step to 0
      setCurrentStep(0);

      // Clear validation errors
      setValidationErrors({});

      // Wait 2 seconds for success animation, then navigate
      setTimeout(() => {
        navigate(`/brands/${result.id}`);
      }, 2000);
    } catch (error) {
      setShowMagicLoading(false);
      setShowSuccessAnimation(false);
      console.error('Failed to submit brand:', error);
      toast.error(
        mode === 'edit'
          ? 'Failed to update brand. Please try again.'
          : 'Failed to create brand. Please try again.'
      );
      throw error;
    }
  }, [
    formData,
    mode,
    brandId,
    validateStep,
    setValidationErrors,
    navigateToStep,
    navigate,
    setDraft,
  ]);

  // Sync URL param with current step
  useEffect(() => {
    if (stepParam !== undefined) {
      const step = parseInt(stepParam, 10);
      if (!isNaN(step) && step >= 0 && step <= 12) {
        setCurrentStep(step);
      }
    }
  }, [stepParam, setCurrentStep]);

  // Initialize step to 0 if not set
  useEffect(() => {
    if (currentStep === 0 && stepParam === undefined && mode === 'create') {
      navigateToStep(0);
    }
  }, [currentStep, stepParam, mode, navigateToStep]);

  // Draft loading and recovery logic (subtask 3.2)
  useEffect(() => {
    if (mode === 'create') {
      // Check for trial draft first (takes priority)
      const trialDraftStr = localStorage.getItem('trialBrandDraft');
      if (trialDraftStr) {
        try {
          const trialDraft = JSON.parse(trialDraftStr);
          console.log('[Trial Draft] Found trial draft:', trialDraft);

          // Auto-fill niche and skip to step 2 (business name)
          setFormData(prev => ({
            ...prev,
            niche: trialDraft.niche,
            nicheId: trialDraft.nicheId,
          }));
          setCurrentStep(2);
          navigateToStep(2);

          // Don't show resume dialog for trial users
          return;
        } catch (error) {
          console.error('[Trial Draft] Error parsing trial draft:', error);
          localStorage.removeItem('trialBrandDraft');
        }
      }

      // Regular draft logic
      const savedDraft = loadDraft();

      // Only load draft if it was created in 'create' mode
      // This prevents edit mode drafts from interfering with new brand creation
      if (savedDraft && savedDraft.mode === 'create') {
        console.log('[Draft] Found create mode draft:', savedDraft);
        const now = Date.now();
        const draftAge = now - savedDraft.timestamp;
        const twentyFourHours = 24 * 60 * 60 * 1000;

        // Check if draft is expired (> 24 hours)
        if (draftAge > twentyFourHours) {
          // Show expired draft prompt
          setDraftToResume(savedDraft);
          setShowResumeDraftDialog(true);
        } else {
          // Show resume draft dialog for recent drafts
          setDraftToResume(savedDraft);
          setShowResumeDraftDialog(true);
        }
      } else if (savedDraft && savedDraft.mode === 'edit') {
        // Clear edit mode drafts when in create mode
        console.log('[Draft] Clearing edit mode draft in create mode');
        clearDraft();
      }
    }
  }, [mode, setFormData, setCurrentStep, navigateToStep]);

  // Edit mode data loading (subtask 3.5)
  useEffect(() => {
    const loadExistingBrand = async () => {
      if (mode === 'edit' && brandId) {
        // Only load if we haven't loaded yet (originalData is null)
        if (originalData !== null) return;

        setIsLoading(true);
        // Set step to 12 immediately before loading to prevent glitch
        if (!stepParam) {
          setCurrentStep(12);
        }

        try {
          const brand = await profileService.getProfile(brandId);
          const brandFormData = brandService.convertFromProfileFormat(brand);

          // Set form data and original data for dirty checking
          // Create a deep copy for originalData to avoid reference issues
          setFormData(brandFormData);
          setOriginalData(JSON.parse(JSON.stringify(brandFormData)));

          console.log('Brand loaded, originalData set:', {
            tagline: brandFormData.tagline,
            hasOriginalData: true,
          });

          // Navigate to step 12 after data is loaded only if no step specified
          if (!stepParam) {
            navigateToStep(12);
          }
        } catch (error) {
          console.error('Failed to load brand:', error);
          toast.error('Failed to load brand. Please try again.');
          // Navigate back to brands list on error
          navigate('/brands');
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadExistingBrand();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, brandId]);

  // Handle resume draft action
  const handleResumeDraft = useCallback(() => {
    if (draftToResume) {
      setFormData(draftToResume.formData);
      setCurrentStep(draftToResume.currentStep);
      navigateToStep(draftToResume.currentStep);
      setDraft(draftToResume);
      setIsDirty(true);
      setShowResumeDraftDialog(false);
      toast.success('Draft resumed successfully');
    }
  }, [
    draftToResume,
    setFormData,
    setCurrentStep,
    navigateToStep,
    setDraft,
    setIsDirty,
  ]);

  // Handle start fresh action
  const handleStartFresh = useCallback(() => {
    clearDraft();
    setDraftToResume(null);
    setShowResumeDraftDialog(false);

    // Reset form state to initial values
    setFormData({
      niche: '',
      businessName: '',
      tagline: '',
      description: '',
      logoChoice: '',
      logo: undefined,
      logoStyle: undefined,
      colorPaletteChoice: '',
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
    });

    // Reset other states
    setOriginalData(null);
    setIsDirty(false);
    setDraft(null);
    setValidationErrors({});

    setCurrentStep(0);
    navigateToStep(0);
    toast.info('Starting fresh brand creation');
  }, [
    setCurrentStep,
    navigateToStep,
    setFormData,
    setOriginalData,
    setIsDirty,
    setDraft,
    setValidationErrors,
  ]);

  // Auto-save with debouncing (subtask 3.3)
  useEffect(() => {
    // Only auto-save in create mode or when data is dirty in edit mode
    if (!isDirty && mode === 'edit') return;

    // Don't save if we're showing the resume dialog
    if (showResumeDraftDialog) return;

    // Don't save draft for step 0 (welcome) to avoid bad UX
    // Start saving from step 1 (niche) onwards to ensure validation passes
    if (currentStep < 1) return;

    // Debounce the save operation (1 second delay)
    const timer = setTimeout(() => {
      saveDraft(formData, currentStep, mode, brandId);

      const draftData: BrandDraft = {
        formData,
        currentStep,
        timestamp: Date.now(),
        mode,
        brandId: mode === 'edit' ? brandId : undefined,
      };
      setDraft(draftData);
      setIsSaving(true);

      // Reset saving state after a short delay
      setTimeout(() => {
        setIsSaving(false);
      }, 500);
    }, 1000);

    return () => clearTimeout(timer);
  }, [
    formData,
    currentStep,
    isDirty,
    mode,
    brandId,
    showResumeDraftDialog,
    setDraft,
    setIsSaving,
  ]);

  // Track dirty state when form data changes
  useEffect(() => {
    console.log('Dirty check effect running:', {
      mode,
      hasOriginalData: !!originalData,
      tagline: formData.tagline,
      originalTagline: originalData?.tagline,
    });

    if (originalData && mode === 'edit') {
      const hasChanges =
        JSON.stringify(formData) !== JSON.stringify(originalData);
      console.log('Dirty check:', {
        hasChanges,
        mode,
        hasOriginalData: !!originalData,
        formDataTagline: formData.tagline,
        originalDataTagline: originalData.tagline,
      });
      setIsDirty(hasChanges);
    } else if (mode === 'create') {
      // In create mode, consider dirty if any meaningful data is entered
      const hasData =
        formData.businessName.trim() !== '' ||
        formData.tagline.trim() !== '' ||
        formData.description.trim() !== '' ||
        formData.niche !== '' ||
        formData.products.length > 0;
      setIsDirty(hasData);
    } else {
      console.log('Dirty check skipped:', {
        mode,
        hasOriginalData: !!originalData,
      });
    }
  }, [formData, originalData, mode]);

  // Render step function
  const renderStep = () => {
    // Determine if we can proceed based on validation
    const errors = validateStep(currentStep, formData);
    const canProceed = Object.keys(errors).length === 0;

    // Step 0: Welcome (no StepLayout wrapper)
    if (currentStep === 0) {
      return (
        <div className='flex min-h-screen items-center justify-center bg-background px-4 py-8'>
          <Step0_Welcome
            onNext={handleNext}
            onCancel={mode === 'create' ? handleCancel : undefined}
          />
        </div>
      );
    }

    // Step 1: Niche Selection
    if (currentStep === 1) {
      return (
        <StepLayout
          icon={<Briefcase className='h-8 w-8 text-primary' />}
          title='Select Your Niche'
          description='Choose the industry that best describes your business'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step1_NicheSelection
            value={formData.niche}
            onChange={niche => setFormData({ ...formData, niche })}
            onNext={handleNext}
          />
        </StepLayout>
      );
    }

    // Step 2: Business Name
    if (currentStep === 2) {
      return (
        <StepLayout
          icon={<Sparkles className='h-8 w-8 text-primary' />}
          title='Business Name'
          description="What's your business called?"
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step2_BusinessName
            value={formData.businessName}
            onChange={businessName =>
              setFormData({ ...formData, businessName })
            }
            niche={formData.niche}
            error={validationErrors.businessName}
          />
        </StepLayout>
      );
    }

    // Step 3: Tagline
    if (currentStep === 3) {
      return (
        <StepLayout
          icon={<MessageSquare className='h-8 w-8 text-primary' />}
          title='Tagline'
          description='Create a memorable tagline'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step3_Tagline
            value={formData.tagline}
            onChange={tagline => setFormData({ ...formData, tagline })}
            niche={formData.niche}
            businessName={formData.businessName}
            error={validationErrors.tagline}
          />
        </StepLayout>
      );
    }

    // Step 4: Description
    if (currentStep === 4) {
      return (
        <StepLayout
          icon={<FileText className='h-8 w-8 text-primary' />}
          title='Description'
          description='Tell us about your business'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step4_Description
            value={formData.description}
            onChange={description => setFormData({ ...formData, description })}
            error={validationErrors.description}
          />
        </StepLayout>
      );
    }

    // Step 5: Logo Choice
    if (currentStep === 5) {
      return (
        <StepLayout
          icon={<ImageIcon className='h-8 w-8 text-primary' />}
          title='Logo'
          description='How would you like to add your logo?'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step5_LogoChoice
            value={formData.logoChoice}
            onChange={logoChoice => setFormData({ ...formData, logoChoice })}
            onNext={handleNext}
          />
        </StepLayout>
      );
    }

    // Step 6: Logo Upload or Generate
    if (currentStep === 6) {
      return (
        <StepLayout
          icon={<ImageIcon className='h-8 w-8 text-primary' />}
          title={
            formData.logoChoice === 'upload' ? 'Upload Logo' : 'Generate Logo'
          }
          description={
            formData.logoChoice === 'upload'
              ? 'Upload your existing logo'
              : 'Let AI create a unique logo for you'
          }
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step6_LogoUploadOrGenerate
            logoChoice={formData.logoChoice}
            logo={formData.logo}
            logoStyle={formData.logoStyle}
            businessName={formData.businessName}
            niche={formData.niche}
            onLogoChange={logo => setFormData({ ...formData, logo })}
            onLogoStyleChange={logoStyle =>
              setFormData({ ...formData, logoStyle })
            }
          />
        </StepLayout>
      );
    }

    // Step 7: Color Palette Choice
    if (currentStep === 7) {
      return (
        <StepLayout
          icon={<Palette className='h-8 w-8 text-primary' />}
          title='Color Palette'
          description='How would you like to choose your brand colors?'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step7_ColorPaletteChoice
            value={formData.colorPaletteChoice}
            onChange={colorPaletteChoice =>
              setFormData({ ...formData, colorPaletteChoice })
            }
            onNext={handleNext}
          />
        </StepLayout>
      );
    }

    // Step 8: Color Palette Selection
    if (currentStep === 8) {
      return (
        <StepLayout
          icon={<Palette className='h-8 w-8 text-primary' />}
          title={
            formData.colorPaletteChoice === 'custom'
              ? 'Choose Your Colors'
              : 'Select Color Palette'
          }
          description={
            formData.colorPaletteChoice === 'custom'
              ? 'Pick your brand colors'
              : 'Choose from AI-suggested color palettes'
          }
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step8_ColorPalette
            colorPaletteChoice={formData.colorPaletteChoice}
            colorPalette={formData.colorPalette}
            onChange={colorPalette =>
              setFormData({ ...formData, colorPalette })
            }
            businessName={formData.businessName}
            tagline={formData.tagline}
            niche={formData.niche}
            errors={{
              primary: validationErrors.primary,
              secondary: validationErrors.secondary,
              accent: validationErrors.accent,
            }}
          />
        </StepLayout>
      );
    }

    // Step 9: Font Selection
    if (currentStep === 9) {
      return (
        <StepLayout
          icon={<Type className='h-8 w-8 text-primary' />}
          title='Typography'
          description='Choose fonts that match your brand personality'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step9_FontSelection
            typography={formData.typography}
            onChange={typography => setFormData({ ...formData, typography })}
            businessName={formData.businessName}
            tagline={formData.tagline}
          />
        </StepLayout>
      );
    }

    // Step 10: Products & Services
    if (currentStep === 10) {
      return (
        <StepLayout
          icon={<Package className='h-8 w-8 text-primary' />}
          title='Products & Services'
          description='What do you offer to your customers?'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceed}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step10_ProductsServices
            products={formData.products}
            onChange={products => setFormData({ ...formData, products })}
            niche={formData.niche}
          />
        </StepLayout>
      );
    }

    // Step 11: Address (Optional)
    if (currentStep === 11) {
      // Allow proceeding if address is not included OR if included and valid
      const canProceedStep11 = !formData.includeAddress || canProceed;

      return (
        <StepLayout
          icon={<MapPin className='h-8 w-8 text-primary' />}
          title='Business Address'
          description='Add your business location (optional)'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={canProceedStep11}
          showSkip={!formData.includeAddress}
          onSkip={handleSkip}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step11_Address
            includeAddress={formData.includeAddress}
            address={formData.address}
            onChange={data => setFormData({ ...formData, ...data })}
            errors={{
              street: validationErrors.street,
              city: validationErrors.city,
              state: validationErrors.state,
              zipCode: validationErrors.zipCode,
            }}
          />
        </StepLayout>
      );
    }

    // Step 12: Preview & Submit
    if (currentStep === 12) {
      return (
        <StepLayout
          icon={<Check className='h-8 w-8 text-primary' />}
          title='Preview Your Brand'
          description='Review your brand profile before submitting'
          currentStep={currentStep}
          totalSteps={13}
          onBack={handleBack}
          onNext={handleNext}
          canProceed={true}
          hideNavigation={true}
          allowJump={mode === 'edit'}
          onStepClick={mode === 'edit' ? navigateToStep : undefined}
        >
          <Step12_Preview
            formData={formData}
            onNavigateToStep={navigateToStep}
            onSubmit={handleSubmit}
            mode={mode}
            isDirty={isDirty}
            onCancel={handleCancel}
          />
        </StepLayout>
      );
    }

    // Placeholder for remaining steps
    return (
      <div className='min-h-screen bg-background px-4 py-8'>
        <div className='mx-auto max-w-4xl'>
          <div className='mb-8 text-center'>
            <h1 className='mb-2 text-3xl font-bold'>Step {currentStep}</h1>
            <p className='text-muted-foreground'>
              This step is not yet implemented
            </p>
          </div>
          <div className='mb-8 rounded-lg border border-border bg-muted/30 p-8'>
            <p className='text-center text-muted-foreground'>
              Step {currentStep} component will be implemented in future tasks
            </p>
          </div>
          <div className='flex items-center justify-between'>
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className='rounded-md bg-secondary px-6 py-2 text-secondary-foreground transition-colors hover:bg-secondary/80 disabled:cursor-not-allowed disabled:opacity-50'
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={currentStep >= 12}
              className='rounded-md bg-primary px-6 py-2 text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50'
            >
              Next
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className='relative min-h-screen'>
      {/* Resume Draft Dialog */}
      {showResumeDraftDialog && draftToResume && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm'>
          <div className='w-full max-w-md rounded-lg border border-border bg-background p-6 shadow-lg'>
            <h2 className='mb-2 text-xl font-bold'>Resume Draft?</h2>
            <p className='mb-4 text-muted-foreground'>
              {Date.now() - draftToResume.timestamp > 24 * 60 * 60 * 1000
                ? 'We found a draft from more than 24 hours ago. Would you like to resume it or start fresh?'
                : 'We found a saved draft. Would you like to continue where you left off?'}
            </p>
            <div className='mb-6 space-y-2 text-sm'>
              <p>
                <span className='font-medium'>Business Name:</span>{' '}
                {draftToResume.formData.businessName || 'Not set'}
              </p>
              <p>
                <span className='font-medium'>Step:</span>{' '}
                {draftToResume.currentStep + 1} of 13
              </p>
              <p>
                <span className='font-medium'>Last Saved:</span>{' '}
                {new Date(draftToResume.timestamp).toLocaleString()}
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

      {/* Loading state */}
      {isLoading ? (
        <BrandFlowSkeleton />
      ) : (
        <>
          {renderStep()}

          {/* Auto-save indicator */}
          {isSaving && (
            <div className='fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 shadow-lg'>
              <div className='h-2 w-2 animate-pulse rounded-full bg-primary' />
              <span className='text-sm text-muted-foreground'>
                Saving draft...
              </span>
            </div>
          )}
        </>
      )}

      {/* Magical Loading Experience */}
      {showMagicLoading && (
        <div className='absolute inset-0 z-50 flex items-center justify-center backdrop-blur-xl'>
          <div className='px-4 text-center'>
            {/* Animated Magic Wand Icon with Sparkles */}
            <div className='relative mb-8 inline-block'>
              <div className='absolute inset-0 scale-150 bg-teal-400/20 blur-3xl'></div>
              <div className='relative flex items-center justify-center'>
                <Wand2
                  className='h-20 w-20 animate-[gentleRotate_3s_ease-in-out_infinite] text-teal-400 drop-shadow-[0_0_20px_rgba(20,184,166,0.6)]'
                  strokeWidth={2.5}
                />
              </div>
            </div>

            <style>{`
                        @keyframes gentleRotate {
                        0%, 100% { transform: rotate(-5deg); }
                        50% { transform: rotate(5deg); }
                        }
                        @keyframes twinkle {
                        0%, 100% { transform: scale(1); opacity: 1; }
                        50% { transform: scale(1.2); opacity: 0.7; }
                        }
                    `}</style>

            {/* Text */}
            <h2 className='mb-3 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-3xl font-bold text-transparent'>
              {mode === 'edit'
                ? 'Updating your brand...'
                : 'Creating your brand magic...'}
            </h2>
            <p className='mb-8 text-base text-slate-400'>Stay tuned!</p>

            {/* Loading Dots */}
            <div className='flex justify-center gap-2'>
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className='h-2.5 w-2.5 animate-bounce rounded-full bg-teal-400 shadow-[0_0_10px_rgba(20,184,166,0.5)]'
                  style={{
                    animationDelay: `${i * 0.15}s`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Success Animation */}
      {showSuccessAnimation && (
        <div className='absolute inset-0 z-50 flex items-center justify-center backdrop-blur-xl'>
          <div className='px-4 text-center'>
            {/* Success Check Icon */}
            <div className='relative mb-8 inline-block'>
              <div className='absolute inset-0 scale-150 bg-green-500/30 blur-3xl'></div>
              <div className='border-3 relative flex h-24 w-24 animate-[scaleIn_0.5s_ease-out] items-center justify-center rounded-full border-green-500 bg-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.4)]'>
                <Check
                  className='h-12 w-12 text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.6)]'
                  strokeWidth={3}
                />
              </div>
            </div>

            {/* Text */}
            <h2 className='mb-3 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-3xl font-bold text-transparent'>
              {mode === 'edit'
                ? 'Brand Updated!'
                : 'Brand Created Successfully!'}
            </h2>
            <p className='text-base text-slate-400'>
              Redirecting to your brand profile...
            </p>
          </div>

          <style>{`
                    @keyframes scaleIn {
                        from {
                        transform: scale(0);
                        opacity: 0;
                        }
                        to {
                        transform: scale(1);
                        opacity: 1;
                        }
                    }
                    `}</style>
        </div>
      )}
    </div>
  );
};

export default BrandFlowContainer;
