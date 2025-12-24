import React, { useState, useEffect, useRef } from 'react';
import type { BrandCreationForm } from '../../utils/brandTransformers';
import {
  NICHES,
  DESCRIPTION_GUIDELINES,
  getGuidelineTitles,
} from './constants';
import { IconQuote, IconBulb } from './Icons';
import { saveFormDraft } from '../../utils/brandStorage';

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
 * Steps 0-3 are implemented (Niche, Name, Tagline, Description).
 */
const ConceptFlux: React.FC<ConceptFluxProps> = ({
  formData,
  setFormData,
  currentStep,
  setCurrentStep,
  onSubmit,
  isSubmitting,
}) => {
  // Local state for UI interactions
  const [isCustomNiche, setIsCustomNiche] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);

  // Refs for auto-focus
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const customNicheRef = useRef<HTMLInputElement>(null);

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

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      // Prevent auto-skip on multi-line textareas
      if (currentStep === 3) return;

      // Validation check before enter works
      if (!canProceed()) return;

      nextStep();
    }
  };

  return (
    <div className='mx-auto flex min-h-[500px] w-full max-w-5xl flex-col justify-center px-0 md:min-h-[600px] md:px-0'>
      {/* Step 0: Niche Selection */}
      {currentStep === 0 && (
        <div className='mx-auto w-full max-w-3xl space-y-6 duration-500 animate-in fade-in md:space-y-8'>
          <h2 className='font-display text-3xl font-bold leading-tight text-foreground md:text-5xl'>
            First, what <span className='text-primary'>world</span> does your
            brand inhabit?
          </h2>

          {!isCustomNiche ? (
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
                      // Auto-advance after selection
                      setTimeout(() => nextStep(), 300);
                    }
                  }}
                  className={`rounded-full border px-4 py-2 text-xs transition-all duration-300 md:px-5 md:py-2.5 md:text-base ${
                    formData.niche === niche
                      ? 'border-primary bg-primary font-bold text-primary-foreground'
                      : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'
                  } `}
                >
                  {niche}
                </button>
              ))}
            </div>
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
                className='w-full border-b-2 border-border bg-transparent py-3 text-2xl text-foreground placeholder-muted transition-colors focus:border-primary focus:outline-none md:py-4 md:text-4xl'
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
            What should we <span className='text-primary'>call</span> it?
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
            className='w-full border-b-2 border-border bg-transparent py-3 text-2xl text-foreground placeholder-muted transition-colors focus:border-primary focus:outline-none md:py-4 md:text-4xl'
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
              Does it have a <span className='text-primary'>motto</span>?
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
            className='w-full border-b-2 border-border bg-transparent py-3 text-2xl text-foreground placeholder-muted transition-colors focus:border-primary focus:outline-none md:py-4 md:text-4xl'
          />
          <div className='mt-6 flex items-center gap-4'>
            <button
              onClick={nextStep}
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

      {/* Step 3: Description Input with Guidelines */}
      {currentStep === 3 && (
        <div
          className={`mx-auto w-full transition-all duration-500 ease-in-out animate-in fade-in ${
            showGuidelines ? 'max-w-6xl' : 'max-w-3xl'
          }`}
        >
          <div
            className={`grid gap-8 ${
              showGuidelines
                ? 'grid-cols-1 items-start lg:grid-cols-2'
                : 'grid-cols-1'
            }`}
          >
            {/* Left: Input Area */}
            <div
              className={`flex flex-col space-y-6 ${
                showGuidelines ? 'justify-start pt-2' : 'justify-center'
              }`}
            >
              <h2 className='font-display text-3xl font-bold leading-tight text-foreground md:text-5xl'>
                Describe its <span className='text-primary'>essence</span>.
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
                  placeholder={`A futuristic tech brand that focuses on...\n\nConsider including:\n${getGuidelineTitles()}`}
                  rows={6}
                  className='w-full resize-none border-b-2 border-border bg-transparent py-3 text-lg leading-relaxed text-foreground placeholder-muted transition-colors focus:border-primary focus:outline-none md:py-4 md:text-2xl'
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

                <button
                  onClick={() => setShowGuidelines(!showGuidelines)}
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

            {/* Right: Guidelines Panel */}
            {showGuidelines && (
              <div className='border-border pt-4 duration-300 animate-in fade-in lg:border-l lg:pl-8 lg:pt-0'>
                <div className='mb-4'>
                  <h3 className='font-display text-lg font-bold text-foreground'>
                    Rebranding Guide
                  </h3>
                  <p className='text-xs uppercase tracking-wider text-muted-foreground'>
                    8 Key Signals to Include
                  </p>
                </div>

                <div className='space-y-3'>
                  {DESCRIPTION_GUIDELINES.map((item, idx) => (
                    <div
                      key={idx}
                      className='rounded-xl border border-border bg-muted/50 p-4 transition-all hover:border-primary/30 hover:bg-muted'
                    >
                      <h4 className='mb-2 text-sm font-bold text-primary'>
                        {item.title}
                      </h4>
                      <ul className='space-y-1'>
                        {item.points.map((point, pIdx) => (
                          <li
                            key={pIdx}
                            className='flex items-start gap-2 text-xs leading-relaxed text-muted-foreground'
                          >
                            <span className='mt-1 text-muted'>•</span> {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Placeholder for steps 4+ */}
      {currentStep >= 4 && (
        <div className='flex min-h-[60vh] flex-col items-center justify-center'>
          <div className='space-y-4 text-center'>
            <h2 className='text-2xl font-bold text-foreground'>
              Steps 5-8 Coming Soon
            </h2>
            <p className='text-muted-foreground'>
              Logo, Products, and Review steps will be implemented in tasks 8-9.
            </p>
            <p className='text-sm text-muted-foreground'>
              Current Step: {currentStep + 1}
            </p>

            {/* Temporary test button */}
            <div className='mt-8'>
              <button
                onClick={onSubmit}
                disabled={isSubmitting}
                className='rounded-lg bg-primary px-6 py-3 text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {isSubmitting ? 'Submitting...' : 'Test Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConceptFlux;
