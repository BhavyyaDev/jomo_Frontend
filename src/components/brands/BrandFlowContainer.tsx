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
                <div className="max-w-4xl mx-auto px-4 py-8">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold mb-2">
                            {currentStep === 0 && 'Welcome'}
                            {currentStep === 1 && 'Select Your Niche'}
                            {currentStep === 2 && 'Business Name'}
                            {currentStep === 3 && 'Tagline'}
                            {currentStep === 4 && 'Description'}
                            {currentStep === 5 && 'Logo Choice'}
                            {currentStep === 6 && 'Logo Upload/Generate'}
                            {currentStep === 7 && 'Color Palette Choice'}
                            {currentStep === 8 && 'Color Palette'}
                            {currentStep === 9 && 'Font Selection'}
                            {currentStep === 10 && 'Products & Services'}
                            {currentStep === 11 && 'Address (Optional)'}
                            {currentStep === 12 && 'Preview & Submit'}
                        </h1>
                        <p className="text-muted-foreground">
                            {currentStep === 0 && 'Let\'s create your brand profile in just a few steps'}
                            {currentStep === 1 && 'Choose the industry that best describes your business'}
                            {currentStep === 2 && 'What\'s your business called?'}
                            {currentStep === 3 && 'Create a memorable tagline'}
                            {currentStep === 4 && 'Tell us about your business'}
                            {currentStep === 5 && 'Upload your logo or generate one with AI'}
                            {currentStep === 6 && 'Upload or generate your brand logo'}
                            {currentStep === 7 && 'Choose how to set your brand colors'}
                            {currentStep === 8 && 'Select or customize your color palette'}
                            {currentStep === 9 && 'Choose fonts for your brand'}
                            {currentStep === 10 && 'Add your products and services'}
                            {currentStep === 11 && 'Add your business address (optional)'}
                            {currentStep === 12 && 'Review and create your brand profile'}
                        </p>
                    </div>

                    {/* Step content placeholder */}
                    <div className="bg-muted/30 border border-border rounded-lg p-8 mb-8">
                        <p className="text-center text-muted-foreground mb-4">
                            Step {currentStep} component will be rendered here
                        </p>

                        {/* Debug info */}
                        <div className="space-y-2 text-sm">
                            <p className="font-mono">Mode: {mode}</p>
                            <p className="font-mono">Current Step: {currentStep}</p>
                            <p className="font-mono">Brand ID: {brandId || 'N/A'}</p>
                            <p className="font-mono">Is Dirty: {isDirty ? 'Yes' : 'No'}</p>
                            <p className="font-mono">Is Loading: {isLoading ? 'Yes' : 'No'}</p>
                            <p className="font-mono">Is Saving: {isSaving ? 'Yes' : 'No'}</p>
                            {Object.keys(validationErrors).length > 0 && (
                                <div className="mt-4 p-3 bg-destructive/10 border border-destructive rounded">
                                    <p className="font-semibold text-destructive mb-2">Validation Errors:</p>
                                    {Object.entries(validationErrors).map(([key, value]) => (
                                        <p key={key} className="text-destructive text-xs">
                                            {key}: {value}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex justify-between items-center">
                        <button
                            onClick={handleBack}
                            disabled={currentStep === 0}
                            className="px-6 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Back
                        </button>

                        <div className="flex gap-3">
                            {currentStep === 11 && (
                                <button
                                    onClick={handleSkip}
                                    className="px-6 py-2 bg-muted text-muted-foreground rounded-md hover:bg-muted/80 transition-colors"
                                >
                                    Skip
                                </button>
                            )}
                            <button
                                onClick={handleNext}
                                disabled={currentStep >= 12 || isLoading}
                                className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {currentStep === 12 ? 'Create Brand' : 'Next'}
                            </button>
                        </div>
                    </div>

                    {/* Auto-save indicator */}
                    {isSaving && (
                        <div className="fixed bottom-4 right-4 bg-background border border-border rounded-lg shadow-lg px-4 py-2 flex items-center gap-2">
                            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                            <span className="text-sm text-muted-foreground">Saving draft...</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default BrandFlowContainer;
