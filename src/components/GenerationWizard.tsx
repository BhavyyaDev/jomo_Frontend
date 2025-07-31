import React, { useState, useEffect } from 'react';
import { useRecoilValue, useRecoilState } from 'recoil';
import { 
  businessProfilesState, 
  selectedProfileState,
  selectedTemplateState,
  creditBalanceState,
  generationJobsState
} from '../state/atoms';
import { availableCreditsSelector } from '../state/selectors';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Modal } from './ui/Modal';
import { Spinner } from './ui/Spinner';
import { ProfileSelector } from './ProfileSelector';
import { TemplateSelector } from './TemplateSelector';
import { CostCalculator } from './CostCalculator';
import { GenerationProgress } from './GenerationProgress';
import { GenerationResult } from './GenerationResult';
import { generationService } from '../services/generationService';
import type { GenerationStep, GenerationWizardData } from '../types/generation';
import type { GenerationJob } from '../state/atoms';

interface GenerationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  initialTemplateId?: string;
  initialProfileId?: string;
}

export const GenerationWizard: React.FC<GenerationWizardProps> = ({
  isOpen,
  onClose,
  initialTemplateId,
  initialProfileId
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [wizardData, setWizardData] = useState<GenerationWizardData>({
    profileId: initialProfileId || null,
    templateId: initialTemplateId || null
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentJob, setCurrentJob] = useState<GenerationJob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const profiles = useRecoilValue(businessProfilesState);
  const selectedProfile = useRecoilValue(selectedProfileState);
  const selectedTemplate = useRecoilValue(selectedTemplateState);
  const availableCredits = useRecoilValue(availableCreditsSelector);
  const [generationJobs, setGenerationJobs] = useRecoilState(generationJobsState);

  const steps: GenerationStep[] = [
    {
      id: 'profile',
      title: 'Select Profile',
      description: 'Choose the business profile for your poster',
      isCompleted: !!wizardData.profileId,
      isActive: currentStep === 0
    },
    {
      id: 'template',
      title: 'Choose Template',
      description: 'Pick a template design for your poster',
      isCompleted: !!wizardData.templateId,
      isActive: currentStep === 1
    },
    {
      id: 'confirm',
      title: 'Confirm & Generate',
      description: 'Review your selection and confirm generation',
      isCompleted: false,
      isActive: currentStep === 2
    }
  ];

  // Initialize wizard data from props
  useEffect(() => {
    if (initialTemplateId || initialProfileId) {
      setWizardData(prev => ({
        ...prev,
        templateId: initialTemplateId || prev.templateId,
        profileId: initialProfileId || prev.profileId
      }));
    }
  }, [initialTemplateId, initialProfileId]);

  // Auto-advance if profile is pre-selected
  useEffect(() => {
    if (wizardData.profileId && currentStep === 0) {
      setCurrentStep(1);
    }
  }, [wizardData.profileId, currentStep]);

  const handleProfileSelect = (profileId: string) => {
    setWizardData(prev => ({ ...prev, profileId }));
    setError(null);
  };

  const handleTemplateSelect = (templateId: string) => {
    setWizardData(prev => ({ ...prev, templateId }));
    setError(null);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleGenerate = async () => {
    if (!wizardData.profileId || !wizardData.templateId) {
      setError('Please select both a profile and template');
      return;
    }

    try {
      setIsGenerating(true);
      setError(null);

      const job = await generationService.createGenerationJob({
        profileId: wizardData.profileId,
        templateId: wizardData.templateId,
        customizations: wizardData.customizations
      });

      setCurrentJob(job);
      setGenerationJobs(prev => [...prev, job]);

      // Start polling for progress
      pollGenerationProgress(job.id);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start generation');
      setIsGenerating(false);
    }
  };

  const pollGenerationProgress = async (jobId: string) => {
    try {
      const progress = await generationService.getGenerationProgress(jobId);
      
      // Update job in state
      setGenerationJobs(prev => 
        prev.map(job => 
          job.id === jobId 
            ? { ...job, status: progress.status, progress: progress.progress }
            : job
        )
      );

      if (progress.status === 'completed') {
        setIsGenerating(false);
        // Move to result step
        setCurrentStep(3);
      } else if (progress.status === 'failed') {
        setError(progress.error || 'Generation failed');
        setIsGenerating(false);
      } else {
        // Continue polling
        setTimeout(() => pollGenerationProgress(jobId), 2000);
      }
    } catch (err) {
      setError('Failed to get generation progress');
      setIsGenerating(false);
    }
  };

  const handleRetry = async () => {
    if (!currentJob) return;

    try {
      setError(null);
      setIsGenerating(true);
      
      const retryJob = await generationService.retryGeneration(currentJob.id);
      setCurrentJob(retryJob);
      
      // Update job in state
      setGenerationJobs(prev => 
        prev.map(job => 
          job.id === retryJob.id ? retryJob : job
        )
      );

      pollGenerationProgress(retryJob.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retry generation');
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    // Reset wizard state
    setCurrentStep(0);
    setWizardData({ profileId: null, templateId: null });
    setIsGenerating(false);
    setCurrentJob(null);
    setError(null);
    onClose();
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return !!wizardData.profileId;
      case 1:
        return !!wizardData.templateId;
      case 2:
        return !!wizardData.profileId && !!wizardData.templateId;
      default:
        return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <ProfileSelector
            profiles={profiles}
            selectedProfileId={wizardData.profileId}
            onSelect={handleProfileSelect}
          />
        );
      
      case 1:
        return (
          <TemplateSelector
            selectedTemplateId={wizardData.templateId}
            onSelect={handleTemplateSelect}
            profileId={wizardData.profileId}
          />
        );
      
      case 2:
        return (
          <CostCalculator
            profileId={wizardData.profileId!}
            templateId={wizardData.templateId!}
            customizations={wizardData.customizations}
            availableCredits={availableCredits}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
          />
        );
      
      case 3:
        return currentJob ? (
          isGenerating ? (
            <GenerationProgress
              job={currentJob}
              onRetry={handleRetry}
              error={error}
            />
          ) : (
            <GenerationResult
              job={currentJob}
              onClose={handleClose}
              onRetry={handleRetry}
            />
          )
        ) : null;
      
      default:
        return null;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Generate Poster"
      size="xl"
    >
      <div className="space-y-6">
        {/* Progress Steps */}
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`flex items-center ${
                index < steps.length - 1 ? 'flex-1' : ''
              }`}
            >
              <div className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step.isCompleted
                      ? 'bg-accent-medium text-white'
                      : step.isActive
                      ? 'bg-accent-light text-accent-dark border-2 border-accent-medium'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {step.isCompleted ? '✓' : index + 1}
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    step.isActive ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {step.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-px mx-4 ${
                  step.isCompleted ? 'bg-accent-medium' : 'bg-border'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Error Display */}
        {error && (
          <Card className="border-destructive bg-destructive/10">
            <div className="p-4">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          </Card>
        )}

        {/* Step Content */}
        <div className="min-h-[400px]">
          {renderStepContent()}
        </div>

        {/* Navigation Buttons */}
        {currentStep < 3 && (
          <div className="flex justify-between pt-4 border-t border-border">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
            >
              Previous
            </Button>
            
            {currentStep < 2 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleGenerate}
                disabled={!canProceed() || isGenerating}
                loading={isGenerating}
              >
                {isGenerating ? 'Generating...' : 'Generate Poster'}
              </Button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};