import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import type { BrandCreationForm } from '../../utils/brandTransformers';
import {
  NICHES,
  DESCRIPTION_GUIDELINES,
  getGuidelineTitles,
} from './constants';
import {
  IconQuote,
  IconBulb,
  IconArrowLeft,
  IconArrowRight,
  IconUpload,
  IconImage,
  IconSparkles,
  IconCloudArrowUp,
  IconPackage,
  IconPlus,
} from './Icons';
import { saveFormDraft } from '../../utils/brandStorage';
import { brandService } from '../../services/brandService';
import { useApiService } from '../../services/apiService';
import handleImageKitUpload from '../../utils/imageKit';

interface ConceptFluxProps {
  formData: BrandCreationForm;
  setFormData: React.Dispatch<React.SetStateAction<BrandCreationForm>>;
  currentStep: number;
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  onSubmit: () => void;
  isSubmitting: boolean;
}

/**
 * ConceptFlux Component - Multi-step brand creation wizard
 *
 * Handles the step-by-step brand creation flow with form draft persistence.
 * Steps 0-7: Niche, Name, Tagline, Description, Logo Strategy, Logo Config, Products, Review
 */
const ConceptFlux: React.FC<ConceptFluxProps> = ({
  formData,
  setFormData,
  currentStep,
  setCurrentStep,
  onSubmit,
  isSubmitting,
}) => {
  // Get API service
  const { callApi } = useApiService();

  // Local state for UI interactions
  const [isCustomNiche, setIsCustomNiche] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [showGuidelinesModal, setShowGuidelinesModal] = useState(false);
  const [expandedGuideline, setExpandedGuideline] = useState<number | null>(0); // First guideline expanded by default
  const [showAdvancedLogo, setShowAdvancedLogo] = useState(false);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [productInput, setProductInput] = useState('');
  const [showProductHint, setShowProductHint] = useState(false);

  // Refs for auto-focus
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const customNicheRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoReferenceInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus on step change
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentStep]);

  // Auto-focus on custom niche input
  useEffect(() => {
    if (isCustomNiche && customNicheRef.current) {
      customNicheRef.current.focus();
    }
  }, [isCustomNiche]);

  // Save form draft whenever formData or currentStep changes
  useEffect(() => {
    saveFormDraft(formData, currentStep);
  }, [formData, currentStep]);

  // Product Hint Auto-Show Logic
  useEffect(() => {
    if (currentStep === 6) {
      setShowProductHint(true);
      const timer = setTimeout(() => setShowProductHint(false), 6000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [currentStep]);

  // Toggle accordion item
  const toggleGuideline = (index: number) => {
    setExpandedGuideline(expandedGuideline === index ? null : index);
  };

  // Handle guideline button click
  const handleGuidelineButtonClick = () => {
    // On mobile, open modal; on desktop, toggle sidebar
    if (window.innerWidth < 1024) {
      setShowGuidelinesModal(true);
    } else {
      setShowGuidelines(!showGuidelines);
    }
  };

  // Step validation logic
  const canProceed = (): boolean => {
    switch (currentStep) {
      case 0:
        return !!formData.niche;
      case 1:
        return !!formData.businessName.trim();
      case 2:
        return true; // Tagline is optional
      case 3:
        return !!formData.description.trim();
      case 4:
        return true; // Selection automatically advances
      case 5:
        // Must have a logo AND not be uploading
        return !!formData.logoPreview && !isUploadingLogo;
      case 6:
        return formData.products.length > 0;
      default:
        return true;
    }
  };

  // Navigation functions
  const nextStep = () => {
    if (canProceed()) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      // Prevent auto-skip on multi-line textareas or specific steps
      if (currentStep === 3 || currentStep === 6) return;

      // Validation check before enter works
      if (!canProceed()) return;

      if (currentStep === 5) return; // Explicit actions for logo confirmation usually required

      // If on tagline step and tagline is empty, set default value
      if (currentStep === 2 && !formData.tagline.trim()) {
        setFormData(prev => ({ ...prev, tagline: '_' }));
      }

      nextStep();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create blob URL for immediate preview
    const objectUrl = URL.createObjectURL(file);

    // Show preview immediately
    setFormData(prev => ({
      ...prev,
      logoFile: file,
      logoPreview: objectUrl,
    }));

    // Upload to ImageKit in background
    setIsUploadingLogo(true);
    try {
      const logoUrl = await handleImageKitUpload(file, callApi);

      if (logoUrl) {
        // Replace blob URL with permanent ImageKit URL
        setFormData(prev => ({
          ...prev,
          logo: logoUrl,
          logoPreview: logoUrl,
        }));
        toast.success('Logo uploaded successfully!');
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('[ConceptFlux] Logo upload error:', error);
      toast.error('Something went wrong');
      // Clear the preview on error
      setFormData(prev => ({
        ...prev,
        logoFile: null,
        logoPreview: null,
        logo: undefined,
      }));
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleLogoReferenceUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        logoReference: file,
      }));
    }
  };

  const handleGenerateLogo = async () => {
    setIsGeneratingLogo(true);

    try {
      // Prepare request with required and optional parameters
      const request: any = {
        businessName: formData.businessName,
        niche: formData.niche,
        description: formData.description,
        style: formData.logoPrompt || 'Modern, professional, clean', // Default style if not provided
      };

      // Add optional parameters if provided
      if (formData.logoPrompt) {
        request.additionalContext = formData.logoPrompt;
      }

      if (formData.logoReference) {
        request.referenceImage = formData.logoReference;
      }

      console.log('[ConceptFlux] Generating logo with request:', {
        ...request,
        referenceImage: request.referenceImage
          ? request.referenceImage.name
          : 'none',
      });

      // Call the API
      const logoUrl = await brandService.generateLogo(request, callApi);

      console.log('[ConceptFlux] Logo generated successfully:', logoUrl);

      // Update form data with generated logo (set both logo and logoPreview)
      setFormData(prev => ({
        ...prev,
        logo: logoUrl,
        logoPreview: logoUrl,
      }));

      toast.success('Logo generated successfully!');
    } catch (error) {
      console.error('[ConceptFlux] Logo generation failed:', error);
      toast.error('Something went wrong');
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const addProduct = () => {
    if (!productInput.trim()) return;
    setFormData(prev => ({
      ...prev,
      products: [
        ...prev.products,
        { id: Date.now().toString(), name: productInput.trim() },
      ],
    }));
    setProductInput('');
  };

  return (
    <div className='mx-auto flex min-h-[500px] w-full max-w-5xl flex-col justify-center px-0 md:min-h-[600px] md:px-0'>
      {/* Step 0: Niche Selection */}
      {currentStep === 0 && (
        <div className='mx-auto w-full max-w-3xl space-y-6 duration-500 animate-in fade-in md:space-y-8'>
          <h2 className='font-display text-3xl font-bold leading-tight text-foreground md:text-5xl'>
            First, what is the <span className='text-primary'>type</span> of your business?
            
          </h2>

          {!isCustomNiche ? (
            <>
              <div className='flex flex-wrap gap-2 md:gap-3'>
                {NICHES.map(niche => (
                  <button
                    key={niche}
                    onClick={() => {
                      if (niche === 'Other') {
                        setFormData(prev => ({ ...prev, niche: '' }));
                        setIsCustomNiche(true);
                      } else {
                        setFormData(prev => ({ ...prev, niche }));
                      }
                    }}
                    className={`rounded-full border px-4 py-2 text-xs transition-all duration-300 md:px-5 md:py-2.5 md:text-base ${
                      formData.niche === niche
                        ? 'border-primary bg-primary font-bold text-primary-foreground'
                        : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'
                    }`}
                  >
                    {niche}
                  </button>
                ))}
              </div>

              {/* Navigation Buttons */}
              <div className='fixed bottom-8 right-8 z-10 flex items-center gap-3'>
                <button
                  onClick={nextStep}
                  disabled={!formData.niche}
                  className='flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50'
                >
                  <span>Next</span>
                  <IconArrowRight className='h-4 w-4' />
                </button>
              </div>
            </>
          ) : (
            <div className='space-y-6 duration-300 animate-in fade-in'>
              <input
                ref={customNicheRef}
                type='text'
                value={formData.niche}
                onChange={e =>
                  setFormData(prev => ({ ...prev, niche: e.target.value }))
                }
                onKeyDown={e => {
                  if (e.key === 'Enter' && formData.niche) nextStep();
                }}
                placeholder='Type your niche here...'
                style={{ boxShadow: 'none' }}
                className='w-full border-0 border-b-2 border-border bg-transparent py-3 text-2xl text-foreground placeholder-muted focus:border-b-2 focus:border-border focus:shadow-none focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 md:py-4 md:text-4xl'
              />
              <div className='flex items-center gap-4'>
                <button
                  onClick={nextStep}
                  disabled={!formData.niche}
                  className='rounded-lg bg-primary px-6 py-2 font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50'
                >
                  Confirm
                </button>
                <button
                  onClick={() => setIsCustomNiche(false)}
                  className='text-muted-foreground transition-colors hover:text-foreground'
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 1: Name Input */}
      {currentStep === 1 && (
        <div className='mx-auto w-full max-w-3xl space-y-6 duration-500 animate-in fade-in'>
          <h2 className='font-display text-3xl font-bold leading-tight text-foreground md:text-5xl'>
            What is the <span className='text-primary'>name</span> of your business?
          </h2>
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type='text'
            value={formData.businessName}
            onChange={e =>
              setFormData(prev => ({ ...prev, businessName: e.target.value }))
            }
            onKeyDown={handleKeyPress}
            placeholder='Type your answer...'
            style={{ boxShadow: 'none' }}
            className='w-full border-0 border-b-2 border-border bg-transparent py-3 text-2xl text-foreground focus:border-b-2 focus:border-border focus:shadow-none focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 md:py-4 md:text-4xl'
          />
          <div className='mt-6 flex items-center gap-4'>
            <button
              onClick={nextStep}
              disabled={!formData.businessName.trim()}
              className='rounded-lg bg-primary px-6 py-2 font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50'
            >
              Next
            </button>
            <span className='hidden text-sm text-muted-foreground md:inline'>
              Press Enter ↵
            </span>
          </div>
        </div>
      )}

      {/* Step 2: Tagline Input */}
      {currentStep === 2 && (
        <div className='mx-auto w-full max-w-3xl space-y-6 duration-500 animate-in fade-in'>
          <div className='mb-2 flex items-center gap-4'>
            <div className='hidden rounded-full bg-muted/50 p-3 text-primary md:block'>
              <IconQuote className='h-6 w-6' />
            </div>
            <h2 className='font-display text-3xl font-bold leading-tight text-foreground md:text-5xl'>
              What's your brand <span className='text-primary'>tagline</span>?
            </h2>
          </div>

          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type='text'
            value={formData.tagline}
            onChange={e =>
              setFormData(prev => ({ ...prev, tagline: e.target.value }))
            }
            onKeyDown={handleKeyPress}
            placeholder='e.g. Just Do It (Optional)'
            style={{ boxShadow: 'none' }}
            className='w-full border-0 border-b-2 border-border bg-transparent py-3 text-2xl text-foreground  focus:border-b-2 focus:border-border focus:shadow-none focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 md:py-4 md:text-4xl'
          />
          <div className='mt-6 flex items-center gap-4'>
            <button
              onClick={() => {
                // If tagline is empty, set default value before proceeding
                if (!formData.tagline.trim()) {
                  setFormData(prev => ({ ...prev, tagline: '_' }));
                }
                nextStep();
              }}
              className='rounded-lg bg-primary px-6 py-2 font-bold text-primary-foreground transition-colors hover:bg-primary/90'
            >
              {formData.tagline ? 'Continue' : 'Skip for now'}
            </button>
            <span className='hidden text-sm text-muted-foreground md:inline'>
              Press Enter ↵
            </span>
          </div>
        </div>
      )}

      {/* Step 3: Description Input with Accordion Guidelines */}
      {currentStep === 3 && (
        <div
          className={`mx-auto w-full transition-all duration-500 ease-in-out animate-in fade-in ${
            showGuidelines ? 'max-w-7xl' : 'max-w-3xl'
          }`}
        >
          <div
            className={`grid gap-8 ${
              showGuidelines
                ? 'grid-cols-1 items-start lg:grid-cols-[1fr_400px]'
                : 'grid-cols-1'
            }`}
          >
            {/* Left: Input Area */}
            <div className='flex flex-col space-y-6'>
              <h2 className='font-display text-3xl font-bold leading-tight text-foreground md:text-5xl'>
                Tell us in  <span className='text-primary'>detail</span> about your business.
              </h2>

              <div className='relative'>
                <textarea
                  ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                  value={formData.description}
                  onChange={e =>
                    setFormData(prev => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder={`Example: \nA futuristic tech brand that focuses on...\n\nConsider including:\n${getGuidelineTitles()}`}
                  rows={6}
                  style={{ boxShadow: 'none' }}
                  className='w-full resize-none border-0 border-b-2 border-border bg-transparent py-3 text-lg leading-relaxed text-foreground  focus:border-b-2 focus:border-border focus:shadow-none focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 md:py-4 md:text-2xl'
                />
              </div>

              <div className='mt-4 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center'>
                <button
                  onClick={nextStep}
                  disabled={!formData.description.trim()}
                  className='rounded-xl bg-primary px-8 py-3 text-center text-sm font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50'
                >
                  Confirm Description
                </button>

                {/* Guideline Toggle Button */}
                <button
                  onClick={handleGuidelineButtonClick}
                  className={`flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                    showGuidelines
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {showGuidelines ? (
                    <>
                      Close Guide <span className='text-lg'>×</span>
                    </>
                  ) : (
                    <>
                      <IconBulb className='h-4 w-4' /> View Writing Guide
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right: Guidelines Accordion Panel (Desktop/Tablet) */}
            {showGuidelines && (
              <div className='custom-scrollbar hidden border-border pt-4 duration-300 animate-in fade-in md:block lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:border-l lg:pl-8 lg:pt-0'>
                <div className='mb-4'>
                  <h3 className='font-display text-lg font-bold text-foreground'>
                    Writing Guide
                  </h3>
                  <p className='text-xs uppercase tracking-wider text-muted-foreground'>
                    8 Key Elements
                  </p>
                </div>

                {/* Accordion */}
                <div className='space-y-2'>
                  {DESCRIPTION_GUIDELINES.map((item, idx) => (
                    <div
                      key={idx}
                      className='overflow-hidden rounded-lg border border-border bg-card transition-all hover:border-primary/30'
                    >
                      {/* Accordion Header */}
                      <button
                        onClick={() => toggleGuideline(idx)}
                        className='flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-muted/50'
                      >
                        <span className='text-sm font-bold text-foreground'>
                          {item.title}
                        </span>
                        <span
                          className={`text-muted-foreground transition-transform ${
                            expandedGuideline === idx ? 'rotate-180' : ''
                          }`}
                        >
                          ▼
                        </span>
                      </button>

                      {/* Accordion Content */}
                      {expandedGuideline === idx && (
                        <div className='border-t border-border bg-muted/30 p-4 pt-3 duration-200 animate-in fade-in slide-in-from-top-2'>
                          <ul className='space-y-2'>
                            {item.points.map((point, pIdx) => (
                              <li
                                key={pIdx}
                                className='flex items-start gap-2 text-xs leading-relaxed text-muted-foreground'
                              >
                                <span className='mt-1 text-primary'>•</span>{' '}
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Guidelines Modal */}
          {showGuidelinesModal && (
            <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm md:hidden'>
              <div className='relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-background shadow-2xl'>
                {/* Modal Header */}
                <div className='sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/95 p-4 backdrop-blur-sm'>
                  <div>
                    <h3 className='font-display text-lg font-bold text-foreground'>
                      Writing Guide
                    </h3>
                    <p className='text-xs text-muted-foreground'>
                      8 Key Elements
                    </p>
                  </div>
                  <button
                    onClick={() => setShowGuidelinesModal(false)}
                    className='rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
                  >
                    <span className='text-2xl leading-none'>×</span>
                  </button>
                </div>

                {/* Modal Content - Scrollable */}
                <div
                  className='custom-scrollbar overflow-y-auto p-4'
                  style={{ maxHeight: 'calc(90vh - 140px)' }}
                >
                  <div className='space-y-2'>
                    {DESCRIPTION_GUIDELINES.map((item, idx) => (
                      <div
                        key={idx}
                        className='overflow-hidden rounded-lg border border-border bg-card'
                      >
                        {/* Accordion Header */}
                        <button
                          onClick={() => toggleGuideline(idx)}
                          className='flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-muted/50'
                        >
                          <span className='text-sm font-bold text-foreground'>
                            {item.title}
                          </span>
                          <span
                            className={`text-muted-foreground transition-transform ${
                              expandedGuideline === idx ? 'rotate-180' : ''
                            }`}
                          >
                            ▼
                          </span>
                        </button>

                        {/* Accordion Content */}
                        {expandedGuideline === idx && (
                          <div className='border-t border-border bg-muted/30 p-4 pt-3 duration-200 animate-in fade-in slide-in-from-top-2'>
                            <ul className='space-y-2'>
                              {item.points.map((point, pIdx) => (
                                <li
                                  key={pIdx}
                                  className='flex items-start gap-2 text-xs leading-relaxed text-muted-foreground'
                                >
                                  <span className='mt-1 text-primary'>•</span>{' '}
                                  {point}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Modal Footer */}
                <div className='sticky bottom-0 border-t border-border bg-background/95 p-4 backdrop-blur-sm'>
                  <button
                    onClick={() => setShowGuidelinesModal(false)}
                    className='w-full rounded-xl bg-primary px-6 py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90'
                  >
                    Close & Continue Writing
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Logo Strategy */}
      {currentStep === 4 && (
        <div className='mx-auto w-full max-w-5xl space-y-8 duration-500 animate-in fade-in md:space-y-12'>
          <div className='text-center'>
            <h2 className='font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl'>
              How about the <span className='text-primary'>logo</span>?
            </h2>
            <p className='mt-2 text-sm text-muted-foreground md:text-base'>
              Choose how to establish your visual anchor.
            </p>
          </div>

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8'>
            {/* Option 1: Generate */}
            <button
              onClick={() => {
                setFormData(prev => ({
                  ...prev,
                  logoMode: 'generate',
                  logoPreview: null,
                  logoFile: null,
                  logoPrompt: '',
                  logoReference: null,
                }));
                nextStep();
              }}
              aria-label='Generate new using AI'
              className={`group relative flex h-64 flex-col rounded-2xl border p-6 text-left backdrop-blur-md transition-all duration-500 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background md:h-80 md:p-10 ${
                formData.logoMode === 'generate'
                  ? 'border-primary/50 bg-primary/10 shadow-[0_0_30px_hsl(var(--primary)/0.1)]'
                  : 'border-border bg-muted/50 hover:border-border/50 hover:bg-muted'
              }`}
            >
              <div className='mt-auto'>
                <h3 className='font-display mb-2 text-xl font-light text-foreground md:text-2xl'>
                  Generate new using AI
                </h3>
                <div className='mb-4 h-px w-12 bg-primary transition-all duration-700 ease-out group-hover:w-full'></div>
                <p className='max-w-xs text-left font-mono text-xs font-light leading-relaxed text-muted-foreground'>
                  Leverage our diffusion models to construct a unique mark from
                  your brand's linguistic DNA.
                </p>
              </div>
            </button>

            {/* Option 2: Upload */}
            <button
              onClick={() => {
                setFormData(prev => ({
                  ...prev,
                  logoMode: 'upload',
                  logoPreview: null,
                  logoFile: null,
                  logoPrompt: '',
                  logoReference: null,
                }));
                nextStep();
              }}
              aria-label='Upload existing logo'
              className={`group relative flex h-64 flex-col rounded-2xl border p-6 text-left backdrop-blur-md transition-all duration-500 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background md:h-80 md:p-10 ${
                formData.logoMode === 'upload'
                  ? 'border-primary/50 bg-primary/10 shadow-[0_0_30px_hsl(var(--primary)/0.1)]'
                  : 'border-border bg-muted/50 hover:border-border/50 hover:bg-muted'
              }`}
            >
              <div className='absolute right-6 top-6 opacity-50 transition-opacity group-hover:opacity-100'>
                <IconUpload className='h-5 w-5 text-muted-foreground' />
              </div>
              <div className='mt-auto'>
                <h3 className='font-display mb-2 text-xl font-light text-foreground md:text-2xl'>
                  I have my own logo
                </h3>
                <div className='mb-4 h-px w-12 bg-foreground transition-all duration-700 ease-out group-hover:w-full'></div>
                <p className='max-w-xs text-left font-mono text-xs font-light leading-relaxed text-muted-foreground'>
                  Integrate existing vector or raster assets into your new brand
                  architecture.
                </p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Logo Configuration */}
      {currentStep === 5 && (
        <div className='mx-auto w-full max-w-5xl duration-500 animate-in fade-in'>
          {formData.logoMode === 'generate' ? (
            <div className='grid h-full grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12'>
              {/* Left: Controls */}
              <div className='order-2 flex flex-col justify-center space-y-6 md:space-y-8 lg:order-1'>
                <div>
                  <h2 className='font-display mb-4 text-2xl font-bold text-foreground md:mb-6 md:text-3xl'>
                    Logo Creation
                  </h2>
                  <p className='mb-6 text-sm leading-relaxed text-muted-foreground md:mb-8'>
                    The system will interpret your brand name{' '}
                    <span className='text-foreground'>
                      "{formData.businessName}"
                    </span>{' '}
                    and niche{' '}
                    <span className='text-foreground'>"{formData.niche}"</span>{' '}
                    automatically to generate a unique identity.
                  </p>
                </div>

                <div className='space-y-6 '>
                  {/* Advanced Options Toggle */}
                  <div className='pt-2 hidden '>
                    <button
                      onClick={() => setShowAdvancedLogo(!showAdvancedLogo)}
                      className='mb-4 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground'
                    >
                      <IconSparkles className='h-3 w-3' />
                      {showAdvancedLogo
                        ? 'Hide Advanced Parameters'
                        : 'Show Advanced Parameters'}
                    </button>

                    {showAdvancedLogo && (
                      <div className='space-y-4 duration-300 animate-in fade-in'>
                        <div className='group relative'>
                          <label className='mb-2 block font-mono text-xs text-muted-foreground'>
                            Style Preference & Visual Direction
                          </label>
                          <input
                            type='text'
                            value={formData.logoPrompt || ''}
                            onChange={e =>
                              setFormData(prev => ({
                                ...prev,
                                logoPrompt: e.target.value,
                              }))
                            }
                            placeholder='e.g. Minimalist, geometric, abstract...'
                            className='w-full rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground placeholder-muted-foreground transition-colors focus:border-primary focus:outline-none'
                          />
                        </div>

                        <div>
                          <label className='mb-2 block font-mono text-xs text-muted-foreground'>
                            Reference Image (Optional)
                          </label>
                          <input
                            type='file'
                            ref={logoReferenceInputRef}
                            className='hidden'
                            accept='image/*'
                            onChange={handleLogoReferenceUpload}
                          />
                          <div
                            onClick={() =>
                              logoReferenceInputRef.current?.click()
                            }
                            className='flex h-20 cursor-pointer items-center justify-center rounded-lg border border-dashed border-border transition-colors hover:border-muted-foreground hover:bg-muted'
                          >
                            {formData.logoReference ? (
                              <span className='text-[10px] font-bold uppercase text-primary'>
                                {formData.logoReference.name}
                              </span>
                            ) : (
                              <span className='text-[10px] uppercase text-muted-foreground'>
                                Upload Reference
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Generate Button or Generated Message */}
                  {!formData.logoPreview ? (
                    <button
                      onClick={handleGenerateLogo}
                      disabled={isGeneratingLogo}
                      className='group flex items-center gap-4 text-left disabled:opacity-50'
                    >
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all md:h-14 md:w-14 ${
                          isGeneratingLogo
                            ? 'border-primary bg-primary/10'
                            : 'border-foreground bg-foreground group-hover:scale-110'
                        }`}
                      >
                        {isGeneratingLogo ? (
                          <div className='h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent' />
                        ) : (
                          <IconArrowRight className='h-5 w-5 text-background' />
                        )}
                      </div>
                      <div>
                        <span className='block text-sm font-bold uppercase tracking-wider text-foreground'>
                          {isGeneratingLogo
                            ? 'Processing...'
                            : 'Generate Preview'}
                        </span>
                        <span className='block font-mono text-xs text-muted-foreground'>
                          v2.1 Diffusion Model
                        </span>
                      </div>
                    </button>
                  ) : (
                    <div className='rounded-lg border border-primary/30 bg-primary/5 p-4'>
                      <p className='font-mono text-xs text-muted-foreground'>
                        <span className='font-bold text-primary'>
                          ✓ Logo Generated
                        </span>
                        <br />
                        Preview shown on the right. Use the back button to
                        choose a different logo strategy.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Preview Stage */}
              <div className='relative order-1 flex h-[300px] items-center justify-center rounded-sm border border-dashed border-border bg-muted/20 md:h-[400px] lg:order-2'>
                <div className='pointer-events-none absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-accent/5'></div>

                {formData.logoPreview ? (
                  <div className='relative z-10 flex h-full w-full flex-col items-center justify-center p-8 duration-300 animate-in fade-in'>
                    <img
                      src={formData.logoPreview}
                      alt='Generated logo preview'
                      className='max-h-[80%] max-w-full rounded-lg object-contain shadow-2xl'
                    />

                    <button
                      onClick={e => {
                        e.stopPropagation();
                        nextStep();
                      }}
                      aria-label='Continue with generated logo'
                      className='absolute bottom-6 right-6 bg-foreground px-6 py-2 text-xs font-bold uppercase tracking-widest text-background transition-colors hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background'
                    >
                      Continue
                    </button>
                  </div>
                ) : (
                  <div className='z-10 text-center opacity-30'>
                    <div className='mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-dashed border-border md:h-24 md:w-24'>
                      <IconImage className='h-8 w-8 text-foreground' />
                    </div>
                    <p className='font-mono text-xs uppercase tracking-widest'>
                      Waiting for Input
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className='grid h-full grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12'>
              <div className='order-2 lg:order-1'>
                <h2 className='font-display mb-4 text-2xl font-bold text-foreground md:mb-6 md:text-3xl'>
                  Asset Import
                </h2>
                <p className='mb-6 text-sm leading-relaxed text-muted-foreground md:mb-8'>
                  Upload your existing brand marks. We support standard vector
                  and raster formats for immediate integration.
                </p>

                <input
                  type='file'
                  ref={fileInputRef}
                  className='hidden'
                  accept='image/*'
                  onChange={handleFileUpload}
                />

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingLogo}
                  className='flex w-full items-center justify-center gap-3 rounded-sm border border-border px-8 py-4 font-mono text-xs font-bold uppercase tracking-widest text-foreground transition-all hover:border-foreground disabled:cursor-not-allowed disabled:opacity-50 md:w-auto'
                >
                  <IconUpload className='h-4 w-4' />
                  {isUploadingLogo ? 'Uploading...' : 'Select System File'}
                </button>
              </div>

              <div
                className='group relative order-1 flex h-[300px] cursor-pointer items-center justify-center rounded-sm border border-dashed border-border bg-muted/20 transition-colors hover:border-muted-foreground md:h-[400px] lg:order-2'
                onClick={() =>
                  !isUploadingLogo && fileInputRef.current?.click()
                }
              >
                {isUploadingLogo ? (
                  <div className='flex flex-col items-center gap-4'>
                    <div className='h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent' />
                    <p className='font-mono text-xs uppercase text-muted-foreground'>
                      Uploading to Cloud...
                    </p>
                  </div>
                ) : formData.logoPreview ? (
                  <div className='relative flex h-full w-full flex-col items-center justify-center p-8 duration-300 animate-in fade-in'>
                    <img
                      src={formData.logoPreview}
                      alt='Uploaded logo preview'
                      className='max-h-[80%] max-w-full object-contain shadow-lg'
                    />
                    <div className='absolute bottom-6 flex gap-4'>
                      <span className='font-mono text-xs uppercase text-muted-foreground'>
                        {formData.logoFile?.name}
                      </span>
                    </div>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        nextStep();
                      }}
                      aria-label='Confirm uploaded logo'
                      className='absolute bottom-6 right-6 bg-foreground px-6 py-2 text-xs font-bold uppercase tracking-widest text-background transition-colors hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background'
                    >
                      Confirm
                    </button>
                  </div>
                ) : (
                  <div className='pointer-events-none text-center'>
                    <p className='mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground'>
                      Drop Zone
                    </p>
                    <IconCloudArrowUp className='mx-auto h-8 w-8 text-muted' />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 6: Products */}
      {currentStep === 6 && (
        <div className='mx-auto w-full max-w-3xl space-y-6 duration-500 animate-in fade-in'>
          <h2 className='font-display text-3xl font-bold leading-tight text-foreground md:text-5xl'>
            Enter your <span className='text-primary'>Products</span>.
          </h2>

          {/* Product List */}
          <div className='space-y-4'>
            <div className='flex items-end justify-between'>
              <label className='block font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground'>
                Inventory Manifest
              </label>

              {/* Interactive Hint Icon */}
              <div className='relative'>
                <button
                  onClick={() => setShowProductHint(!showProductHint)}
                  className={`rounded-full p-1.5 transition-colors ${
                    showProductHint
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-primary hover:bg-muted/80'
                  }`}
                >
                  <IconBulb className='h-4 w-4' />
                </button>

                {/* Floating Tooltip */}
                <div
                  className={`absolute bottom-full right-0 z-20 mb-3 w-64 origin-bottom-right rounded-lg border border-border bg-card p-4 shadow-2xl transition-all duration-300 ${
                    showProductHint
                      ? 'scale-100 opacity-100'
                      : 'pointer-events-none scale-95 opacity-0'
                  }`}
                >
                  <p className='text-xs font-light leading-relaxed text-foreground'>
                    <span className='mb-1 block text-[10px] font-bold uppercase tracking-wide text-primary'>
                      Visual Tip
                    </span>
                    Providing details (e.g.,{' '}
                    <span className='italic text-foreground'>
                      "Matte Black Aluminium Bottle"
                    </span>{' '}
                    vs <span className='italic text-foreground'>"Bottle"</span>)
                    helps create better visuals.
                  </p>
                </div>
              </div>
            </div>

            <div className='flex items-center gap-2 border-b-2 border-border pb-2 md:gap-4'>
              <input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                type='text'
                value={productInput}
                onChange={e => setProductInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') addProduct();
                }}
                placeholder="Add product (e.g. 'Silk Scarf')"
                className='w-full bg-transparent text-xl text-foreground placeholder-muted-foreground focus:outline-none md:text-2xl'
              />
              <button
                onClick={addProduct}
                disabled={!productInput.trim()}
                aria-label='Add product to list'
                className='flex-shrink-0 rounded-full bg-muted p-2 transition-colors hover:bg-muted/80 disabled:opacity-50'
              >
                <IconPlus className='h-5 w-5 text-primary' />
              </button>
            </div>

            <div className='mt-4 flex flex-wrap gap-2'>
              {formData.products.map(p => (
                <span
                  key={p.id}
                  className='flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1.5 text-sm text-foreground duration-300 animate-in fade-in md:px-4 md:py-2'
                >
                  {p.name}
                  <button
                    onClick={() =>
                      setFormData(prev => ({
                        ...prev,
                        products: prev.products.filter(x => x.id !== p.id),
                      }))
                    }
                    className='text-muted-foreground transition-colors hover:text-foreground'
                  >
                    ×
                  </button>
                </span>
              ))}
              {formData.products.length === 0 && (
                <span className='text-sm italic text-muted-foreground'>
                  No products added yet.
                </span>
              )}
            </div>
          </div>

          <div className='mt-8 flex gap-4'>
            <button
              onClick={nextStep}
              disabled={!canProceed()}
              className='w-full rounded-full bg-foreground px-8 py-3 text-lg font-bold text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto'
            >
              Complete Profile
            </button>
          </div>
        </div>
      )}

      {/* Step 7: Final Review */}
      {currentStep === 7 && (
        <div className='mx-auto w-full max-w-6xl pb-16 duration-500 animate-in fade-in md:pb-0'>
          <div className='mb-8 text-center md:mb-10'>
            <h2 className='font-display mb-4 text-3xl font-bold text-foreground md:text-5xl'>
              So, how does this look?
            </h2>
            <p className='text-base font-light text-muted-foreground md:text-lg'>
              Here is the brand we've built together. Ready to make it official?
            </p>
          </div>

          <div className='mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12'>
            {/* Column 1: Visual Identity (5 cols) */}
            <div className='flex flex-col lg:col-span-5'>
              <div className='group relative flex min-h-[400px] flex-col items-center justify-between overflow-hidden rounded-[24px] border border-border bg-card p-6 text-center md:min-h-[500px] md:rounded-[32px] md:p-8'>
                {/* Ambient Background */}
                <div className='pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-50'></div>
                <div className='absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-border to-transparent'></div>

                {/* Logo Hero */}
                <div className='relative mx-auto mb-6 mt-4 flex aspect-square w-full max-w-[200px] items-center justify-center md:mb-8 md:max-w-[280px]'>
                  <div className='absolute inset-0 rounded-full bg-primary/20 opacity-20 blur-[60px] transition-opacity duration-1000 group-hover:opacity-40'></div>
                  <div className='relative z-10 h-full w-full p-6'>
                    {formData.logoPreview ? (
                      <img
                        src={formData.logoPreview}
                        alt={`${formData.businessName} logo preview`}
                        className='h-full w-full object-contain drop-shadow-2xl transition-transform duration-700 group-hover:scale-105'
                      />
                    ) : (
                      <div className='flex h-full w-full items-center justify-center rounded-2xl border-2 border-dashed border-border text-muted'>
                        <IconImage className='h-12 w-12' aria-hidden='true' />
                      </div>
                    )}
                  </div>
                </div>

                {/* Identity Text */}
                <div className='relative z-10 w-full'>
                  <h3 className='font-display mb-2 break-words text-3xl font-bold leading-none tracking-tight text-foreground md:mb-3 md:text-5xl'>
                    {formData.businessName}
                  </h3>
                  <p className='mb-4 font-serif text-lg italic text-primary opacity-90 md:mb-6 md:text-xl'>
                    "{formData.tagline}"
                  </p>

                  <div className='flex flex-wrap justify-center gap-2'>
                    <span className='rounded-full border border-border bg-muted/50 px-3 py-1.5 font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground'>
                      {formData.niche}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Strategic Assets (7 cols) */}
            <div className='flex flex-col gap-6 lg:col-span-7'>
              {/* Brand Narrative Card */}
              <div className='relative flex h-[280px] flex-col overflow-hidden rounded-[24px] border border-border bg-card p-6 md:h-[300px] md:rounded-[32px] md:p-8'>
                <div className='absolute right-6 top-6 text-muted'>
                  <IconQuote
                    className='h-8 w-8 md:h-10 md:w-10'
                    aria-hidden='true'
                  />
                </div>

                <h3 className='mb-4 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-primary'>
                  <IconSparkles className='h-3 w-3' aria-hidden='true' />
                  Brand Narrative
                </h3>

                <div className='relative z-10 flex-1 overflow-y-auto pr-2'>
                  <p className='whitespace-pre-wrap text-base font-light leading-relaxed text-foreground md:text-xl'>
                    {formData.description}
                  </p>
                </div>

                {/* Fade for scroll indication */}
                <div className='pointer-events-none absolute bottom-0 left-0 h-12 w-full bg-gradient-to-t from-card to-transparent'></div>
              </div>

              {/* Product Inventory Card */}
              <div className='flex min-h-[200px] flex-1 flex-col rounded-[24px] border border-border bg-card p-6 md:rounded-[32px] md:p-8'>
                <div className='mb-6 flex items-center justify-between'>
                  <h3 className='flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground'>
                    <IconPackage className='h-4 w-4' aria-hidden='true' />
                    Product Matrix
                  </h3>
                  <span
                    className='rounded border border-border bg-muted px-2 py-1 font-mono text-[10px] font-bold text-foreground'
                    aria-label={`${formData.products.length} products`}
                  >
                    {formData.products.length} SKUs
                  </span>
                </div>

                <div className='grid max-h-[160px] grid-cols-1 gap-3 overflow-y-auto pr-2 sm:grid-cols-2'>
                  {formData.products.map(p => (
                    <div
                      key={p.id}
                      className='group flex items-center gap-3 rounded-2xl border border-border bg-muted/40 p-3 transition-all hover:border-primary/30 hover:bg-muted'
                    >
                      <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors group-hover:text-primary'>
                        <span className='font-display text-sm font-bold'>
                          {p.name.charAt(0)}
                        </span>
                      </div>
                      <div className='min-w-0'>
                        <p className='truncate text-sm font-medium text-foreground transition-colors group-hover:text-foreground'>
                          {p.name}
                        </p>
                        <p className='font-mono text-[10px] uppercase tracking-wider text-muted-foreground'>
                          Asset ID: {p.id.slice(-4)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className='flex flex-col-reverse items-center justify-end gap-6 pb-6 md:flex-row'>
            <button
              onClick={() => setCurrentStep(0)}
              aria-label='Go back to adjust brand parameters'
              className='px-4 text-sm font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus:ring-2 focus:ring-muted-foreground focus:ring-offset-2 focus:ring-offset-background'
            >
              Adjust Parameters
            </button>
            <button
              onClick={onSubmit}
              disabled={isSubmitting}
              aria-label={
                isSubmitting
                  ? 'Launching brand identity'
                  : 'Launch brand identity'
              }
              className='flex w-full items-center justify-center gap-3 rounded-full bg-foreground px-12 py-5 text-sm font-bold uppercase tracking-widest text-background transition-all hover:scale-[1.02] hover:bg-primary hover:shadow-[0_0_40px_hsl(var(--primary)/0.3)] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 md:w-auto'
            >
              {isSubmitting ? 'Initializing...' : 'Launch Brand Identity'}
            </button>
          </div>
        </div>
      )}

      {/* Navigation Arrows */}
      {currentStep > 0 && currentStep < 7 && (
        <div className='fixed bottom-6 right-6 z-50 flex gap-2 md:bottom-10 md:right-10'>
          <button
            onClick={prevStep}
            aria-label='Go to previous step'
            className='rounded-full border border-border bg-card p-3 text-foreground transition-colors hover:border-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background'
          >
            <span className='sr-only'>Previous step</span>
            <IconArrowLeft className='h-4 w-4' />
          </button>
          <button
            onClick={nextStep}
            disabled={!canProceed()}
            aria-label='Go to next step'
            className='rounded-full border border-border bg-card p-3 text-foreground transition-colors hover:border-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-30'
          >
            <span className='sr-only'>Next step</span>
            <IconArrowRight className='h-4 w-4' />
          </button>
        </div>
      )}
    </div>
  );
};

export default ConceptFlux;
