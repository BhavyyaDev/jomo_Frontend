import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRecoilState } from 'recoil';
import {
    brandFormState,
    brandCurrentStepState,
    brandLoadingState,
    brandSavingState,
    brandValidationErrorsState,
    brandDraftState,
    type BrandFormData,
    type BrandDraft,
} from '../../state/atoms';
import { saveDraft, loadDraft, clearDraft } from '../../utils/brandDraft';
import { brandService } from '../../services/brandService';
import { toast } from 'sonner';
import { StepLayout } from './StepLayout';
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
    Step12_Preview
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
    Check
} from 'lucide-react';

interface BrandFlowContainerProps {
    mode: 'create' | 'edit';
}

const BrandFlowContainer: React.FC<BrandFlowContainerProps> = ({ mode }) => {
    const navigate = useNavigate();
    const { step: stepParam, id: brandId } = useParams<{ step?: string; id?: string }>();

    // Recoil state
    const [formData, setFormData] = useRecoilState(brandFormState);
    const [currentStep, setCurrentStep] = useRecoilState(brandCurrentStepState);
    const [isLoading, setIsLoading] = useRecoilState(brandLoadingState);
    const [isSaving, setIsSaving] = useRecoilState(brandSavingState);
    const [validationErrors, setValidationErrors] = useRecoilState(brandValidationErrorsState);
    const [, setDraft] = useRecoilState(brandDraftState);

    // Local state
    const [isDirty, setIsDirty] = useState(false);
    const [originalData, setOriginalData] = useState<BrandFormData | null>(null);
    const [showResumeDraftDialog, setShowResumeDraftDialog] = useState(false);
    const [draftToResume, setDraftToResume] = useState<BrandDraft | null>(null);

    // Step validation system (subtask 3.4)
    const validateStep = useCallback((step: number, data: BrandFormData): Record<string, string> => {
        const errors: Record<string, string> = {};

        switch (step) {
            case 0: // Welcome - no validation needed
                break;

            case 1: // Niche Selection
                if (!data.niche) {
                    errors.niche = 'Please select a business niche';
                }
                break;

            case 2: // Business Name
                if (!data.businessName.trim()) {
                    errors.businessName = 'Business name is required';
                } else if (data.businessName.length > 100) {
                    errors.businessName = 'Business name must be less than 100 characters';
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
                    errors.description = 'Description must be less than 1000 characters';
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
                const allErrors = {
                    ...validateStep(1, data),
                    ...validateStep(2, data),
                    ...validateStep(3, data),
                    ...validateStep(4, data),
                    ...validateStep(6, data),
                    ...validateStep(8, data),
                    ...validateStep(9, data),
                    ...validateStep(10, data),
                    ...validateStep(11, data),
                };
                return allErrors;
        }

        return errors;
    }, []);

    // Navigation handlers
    const navigateToStep = useCallback((step: number) => {
        const basePath = mode === 'edit' ? `/brands/${brandId}/edit` : '/brands/new';
        navigate(`${basePath}/${step}`);
    }, [mode, brandId, navigate]);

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
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        navigateToStep(nextStep);
    }, [currentStep, formData, validateStep, setValidationErrors, setCurrentStep, navigateToStep]);

    const handleBack = useCallback(() => {
        if (currentStep > 0) {
            // Clear validation errors when going back
            setValidationErrors({});
            const prevStep = currentStep - 1;
            setCurrentStep(prevStep);
            navigateToStep(prevStep);
        }
    }, [currentStep, navigateToStep, setCurrentStep, setValidationErrors]);

    const handleSkip = useCallback(() => {
        // Skip to next step (used for optional steps like address)
        // Clear validation errors
        setValidationErrors({});
        handleNext();
    }, [handleNext, setValidationErrors]);

    // Brand submission handler (subtask 10.7)
    const handleSubmit = useCallback(async () => {
        // Final validation before submission
        const errors = validateStep(12, formData);
        
        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            toast.error('Please fix all errors before submitting');
            
            // Navigate to first step with errors
            const errorSteps = [1, 2, 3, 4, 6, 8, 9, 10, 11];
            for (const step of errorSteps) {
                const stepErrors = validateStep(step, formData);
                if (Object.keys(stepErrors).length > 0) {
                    navigateToStep(step);
                    break;
                }
            }
            
            throw new Error('Validation failed');
        }

        try {
            let result;
            
            if (mode === 'edit' && brandId) {
                // Update existing brand
                result = await brandService.updateBrand(brandId, formData);
                toast.success('Brand updated successfully!');
            } else {
                // Create new brand
                result = await brandService.createBrand(formData);
                toast.success('Brand created successfully!');
            }

            // Clear draft after successful submission
            clearDraft();
            setDraft(null);
            setIsDirty(false);

            // Wait 2 seconds for success animation, then navigate
            setTimeout(() => {
                navigate(`/brands/${result.id}`);
            }, 2000);

        } catch (error) {
            console.error('Failed to submit brand:', error);
            toast.error(
                mode === 'edit' 
                    ? 'Failed to update brand. Please try again.' 
                    : 'Failed to create brand. Please try again.'
            );
            throw error;
        }
    }, [formData, mode, brandId, validateStep, setValidationErrors, navigateToStep, navigate, setDraft]);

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
            const savedDraft = loadDraft();
            if (savedDraft) {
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
            }
        }
    }, [mode]);

    // Edit mode data loading (subtask 3.5)
    useEffect(() => {
        const loadExistingBrand = async () => {
            if (mode === 'edit' && brandId) {
                setIsLoading(true);
                try {
                    const brand = await brandService.getBrand(brandId);
                    const brandFormData = brandService.convertFromProfileFormat(brand);

                    // Set form data and original data for dirty checking
                    setFormData(brandFormData);
                    setOriginalData(brandFormData);

                    toast.success('Brand loaded successfully');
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
    }, [draftToResume, setFormData, setCurrentStep, navigateToStep, setDraft, setIsDirty]);

    // Handle start fresh action
    const handleStartFresh = useCallback(() => {
        clearDraft();
        setDraftToResume(null);
        setShowResumeDraftDialog(false);
        setCurrentStep(0);
        navigateToStep(0);
        toast.info('Starting fresh brand creation');
    }, [setCurrentStep, navigateToStep]);

    // Auto-save with debouncing (subtask 3.3)
    useEffect(() => {
        // Only auto-save in create mode or when data is dirty in edit mode
        if (!isDirty && mode === 'edit') return;

        // Don't save if we're showing the resume dialog
        if (showResumeDraftDialog) return;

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
    }, [formData, currentStep, isDirty, mode, brandId, showResumeDraftDialog, setDraft, setIsSaving]);

    // Track dirty state when form data changes
    useEffect(() => {
        if (originalData && mode === 'edit') {
            const hasChanges = JSON.stringify(formData) !== JSON.stringify(originalData);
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
                <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
                    <Step0_Welcome onNext={handleNext} />
                </div>
            );
        }

        // Step 1: Niche Selection
        if (currentStep === 1) {
            return (
                <StepLayout
                    icon={<Briefcase className="w-8 h-8 text-primary" />}
                    title="Select Your Niche"
                    description="Choose the industry that best describes your business"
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
                        onChange={(niche) => setFormData({ ...formData, niche })}
                        onNext={handleNext}
                    />
                </StepLayout>
            );
        }

        // Step 2: Business Name
        if (currentStep === 2) {
            return (
                <StepLayout
                    icon={<Sparkles className="w-8 h-8 text-primary" />}
                    title="Business Name"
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
                        onChange={(businessName) => setFormData({ ...formData, businessName })}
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
                    icon={<MessageSquare className="w-8 h-8 text-primary" />}
                    title="Tagline"
                    description="Create a memorable tagline"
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
                        onChange={(tagline) => setFormData({ ...formData, tagline })}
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
                    icon={<FileText className="w-8 h-8 text-primary" />}
                    title="Description"
                    description="Tell us about your business"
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
                        onChange={(description) => setFormData({ ...formData, description })}
                        error={validationErrors.description}
                    />
                </StepLayout>
            );
        }

        // Step 5: Logo Choice
        if (currentStep === 5) {
            return (
                <StepLayout
                    icon={<ImageIcon className="w-8 h-8 text-primary" />}
                    title="Logo"
                    description="How would you like to add your logo?"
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
                        onChange={(logoChoice) => setFormData({ ...formData, logoChoice })}
                        onNext={handleNext}
                    />
                </StepLayout>
            );
        }

        // Step 6: Logo Upload or Generate
        if (currentStep === 6) {
            return (
                <StepLayout
                    icon={<ImageIcon className="w-8 h-8 text-primary" />}
                    title={formData.logoChoice === 'upload' ? 'Upload Logo' : 'Generate Logo'}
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
                        onLogoChange={(logo) => setFormData({ ...formData, logo })}
                        onLogoStyleChange={(logoStyle) => setFormData({ ...formData, logoStyle })}
                    />
                </StepLayout>
            );
        }

        // Step 7: Color Palette Choice
        if (currentStep === 7) {
            return (
                <StepLayout
                    icon={<Palette className="w-8 h-8 text-primary" />}
                    title="Color Palette"
                    description="How would you like to choose your brand colors?"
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
                        onChange={(colorPaletteChoice) => setFormData({ ...formData, colorPaletteChoice })}
                        onNext={handleNext}
                    />
                </StepLayout>
            );
        }

        // Step 8: Color Palette Selection
        if (currentStep === 8) {
            return (
                <StepLayout
                    icon={<Palette className="w-8 h-8 text-primary" />}
                    title={formData.colorPaletteChoice === 'custom' ? 'Choose Your Colors' : 'Select Color Palette'}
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
                        onChange={(colorPalette) => setFormData({ ...formData, colorPalette })}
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
                    icon={<Type className="w-8 h-8 text-primary" />}
                    title="Typography"
                    description="Choose fonts that match your brand personality"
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
                        onChange={(typography) => setFormData({ ...formData, typography })}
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
                    icon={<Package className="w-8 h-8 text-primary" />}
                    title="Products & Services"
                    description="What do you offer to your customers?"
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
                        onChange={(products) => setFormData({ ...formData, products })}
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
                    icon={<MapPin className="w-8 h-8 text-primary" />}
                    title="Business Address"
                    description="Add your business location (optional)"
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
                        onChange={(data) => setFormData({ ...formData, ...data })}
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
                    icon={<Check className="w-8 h-8 text-primary" />}
                    title="Preview Your Brand"
                    description="Review your brand profile before submitting"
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
                    />
                </StepLayout>
            );
        }

        // Placeholder for remaining steps
        return (
            <div className="min-h-screen bg-background px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold mb-2">Step {currentStep}</h1>
                        <p className="text-muted-foreground">This step is not yet implemented</p>
                    </div>
                    <div className="bg-muted/30 border border-border rounded-lg p-8 mb-8">
                        <p className="text-center text-muted-foreground">
                            Step {currentStep} component will be implemented in future tasks
                        </p>
                    </div>
                    <div className="flex justify-between items-center">
                        <button
                            onClick={handleBack}
                            disabled={currentStep === 0}
                            className="px-6 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Back
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={currentStep >= 12}
                            className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Resume Draft Dialog */}
            {showResumeDraftDialog && draftToResume && (
                <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-background border border-border rounded-lg shadow-lg max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-2">Resume Draft?</h2>
                        <p className="text-muted-foreground mb-4">
                            {Date.now() - draftToResume.timestamp > 24 * 60 * 60 * 1000
                                ? 'We found a draft from more than 24 hours ago. Would you like to resume it or start fresh?'
                                : 'We found a saved draft. Would you like to continue where you left off?'}
                        </p>
                        <div className="space-y-2 mb-6 text-sm">
                            <p>
                                <span className="font-medium">Business Name:</span>{' '}
                                {draftToResume.formData.businessName || 'Not set'}
                            </p>
                            <p>
                                <span className="font-medium">Step:</span> {draftToResume.currentStep + 1} of 13
                            </p>
                            <p>
                                <span className="font-medium">Last Saved:</span>{' '}
                                {new Date(draftToResume.timestamp).toLocaleString()}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleStartFresh}
                                className="flex-1 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80"
                            >
                                Start Fresh
                            </button>
                            <button
                                onClick={handleResumeDraft}
                                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                            >
                                Resume
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Loading state */}
            {isLoading ? (
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-muted-foreground">Loading brand data...</p>
                    </div>
                </div>
            ) : (
                <>
                    {renderStep()}
                    
                    {/* Auto-save indicator */}
                    {isSaving && (
                        <div className="fixed bottom-4 right-4 bg-background border border-border rounded-lg shadow-lg px-4 py-2 flex items-center gap-2 z-50">
                            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                            <span className="text-sm text-muted-foreground">Saving draft...</span>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default BrandFlowContainer;
