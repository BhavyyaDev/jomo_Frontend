import React, { useState, useEffect } from 'react';
import { useRecoilValue, useRecoilState } from 'recoil';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  businessProfilesState,
  generationJobsState,
  userProfileDataState,
} from '../state/atoms';
import { availableCreditsSelector } from '../state/selectors';
import { toast } from 'sonner';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { EmbeddedProfileSelector } from './EmbeddedProfileSelector';
import { EmbeddedTemplateSelector } from './EmbeddedTemplateSelector';
import { EmbeddedCostCalculator } from './EmbeddedCostCalculator';
import { EmbeddedGenerationProgress } from './EmbeddedGenerationProgress';
import { EmbeddedGenerationResult } from './EmbeddedGenerationResult';
import { generationService } from '../services/generationService';
import type { GenerationWizardData } from '../types/generation';
import type { GenerationJob } from '../state/atoms';

interface EmbeddedGenerationFlowProps {
  initialTemplateId?: string;
  initialProfileId?: string;
  onComplete?: () => void;
}

interface Step {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const steps: Step[] = [
  {
    id: 'profile',
    title: 'Select Profile',
    description: 'Choose your business profile',
    icon: (
      <svg
        className='h-6 w-6'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
        />
      </svg>
    ),
  },
  {
    id: 'template',
    title: 'Choose Template',
    description: 'Pick your design template',
    icon: (
      <svg
        className='h-6 w-6'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
        />
      </svg>
    ),
  },
  {
    id: 'confirm',
    title: 'Confirm & Generate',
    description: 'Review and start generation',
    icon: (
      <svg
        className='h-6 w-6'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M13 10V3L4 14h7v7l9-11h-7z'
        />
      </svg>
    ),
  },
  {
    id: 'generating',
    title: 'Generating',
    description: 'Creating your poster',
    icon: (
      <svg
        className='h-6 w-6'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
        />
      </svg>
    ),
  },
  {
    id: 'result',
    title: 'Complete',
    description: 'Your poster is ready',
    icon: (
      <svg
        className='h-6 w-6'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
        />
      </svg>
    ),
  },
];

export const EmbeddedGenerationFlow: React.FC<EmbeddedGenerationFlowProps> = ({
  initialTemplateId,
  initialProfileId,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [wizardData, setWizardData] = useState<GenerationWizardData>({
    profileId: initialProfileId || null,
    templateId: initialTemplateId || null,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentJob, setCurrentJob] = useState<GenerationJob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const profiles = useRecoilValue(businessProfilesState);
  const availableCredits = useRecoilValue(availableCreditsSelector);
  const userProfileData = useRecoilValue(userProfileDataState);
  const [, setGenerationJobs] = useRecoilState(generationJobsState);
  const navigate = useNavigate();

  // Debug: Log userProfileData changes
  useEffect(() => {
    console.log('[GENERATION FLOW] userProfileData updated:', userProfileData);
    console.log(
      '[GENERATION FLOW] availableCredits:',
      userProfileData?.credits?.availableCredits
    );
  }, [userProfileData]);

  // Initialize wizard data from props
  useEffect(() => {
    if (initialTemplateId || initialProfileId) {
      setWizardData(prev => ({
        ...prev,
        templateId: initialTemplateId || prev.templateId,
        profileId: initialProfileId || prev.profileId,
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
    // Auto-advance to next step
    setTimeout(() => setCurrentStep(1), 300);
  };

  const handleTemplateSelect = (templateId: string) => {
    setWizardData(prev => ({ ...prev, templateId }));
    setError(null);
    // Auto-advance to next step
    setTimeout(() => setCurrentStep(2), 300);
  };

  const handleGenerate = async () => {
    console.log('[GENERATION] handleGenerate called');
    console.log('[GENERATION] wizardData:', wizardData);
    console.log('[GENERATION] userProfileData:', userProfileData);

    if (!wizardData.profileId || !wizardData.templateId) {
      console.log('[GENERATION] Missing profile or template');
      setError('Please select both a profile and template');
      return;
    }

    // Check credits before generation
    console.log('[GENERATION] Checking credits...');
    console.log('[GENERATION] userProfileData exists:', !!userProfileData);
    console.log(
      '[GENERATION] availableCredits:',
      userProfileData?.credits?.availableCredits
    );

    if (userProfileData && userProfileData.credits.availableCredits === 0) {
      console.log(
        '[GENERATION] No credits available, redirecting to subscription'
      );
      toast.error('You have no credits available. Please upgrade your plan.');
      navigate('/subscription?tab=plans');
      return;
    }

    console.log(
      '[GENERATION] Credits check passed, proceeding with generation'
    );

    try {
      setIsGenerating(true);
      setError(null);
      setCurrentStep(3); // Move to generating step

      console.log('[GENERATION] Calling generationService.createGenerationJob');
      const job = await generationService.createGenerationJob({
        profileId: wizardData.profileId,
        templateId: wizardData.templateId,
        customizations: wizardData.customizations,
      });

      console.log('[GENERATION] Job created:', job);
      setCurrentJob(job);
      setGenerationJobs(prev => [...prev, job]);

      // Start polling for progress
      pollGenerationProgress(job.id);
    } catch (err) {
      console.error('[GENERATION] Error:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to start generation'
      );
      setIsGenerating(false);
      setCurrentStep(2); // Go back to confirm step
    }
  };

  const pollGenerationProgress = async (jobId: string) => {
    try {
      // Mock successful generation with realistic progress
      const mockProgressSteps = [
        { progress: 10, stage: 'Initializing AI engine...' },
        { progress: 25, stage: 'Analyzing your brand colors...' },
        { progress: 40, stage: 'Processing template design...' },
        { progress: 60, stage: 'Applying your business profile...' },
        { progress: 80, stage: 'Optimizing visual elements...' },
        { progress: 95, stage: 'Finalizing your poster...' },
        { progress: 100, stage: 'Complete!' },
      ];

      let currentProgressIndex = 0;

      const simulateProgress = () => {
        if (currentProgressIndex < mockProgressSteps.length) {
          const currentProgress = mockProgressSteps[currentProgressIndex];

          // Update job in state
          setGenerationJobs(prev =>
            prev.map(job =>
              job.id === jobId
                ? {
                    ...job,
                    status:
                      currentProgress.progress === 100
                        ? 'completed'
                        : 'processing',
                    progress: currentProgress.progress,
                  }
                : job
            )
          );

          if (currentProgress.progress === 100) {
            setIsGenerating(false);
            setTimeout(() => setCurrentStep(4), 500); // Move to result step with delay
          } else {
            currentProgressIndex++;
            // Realistic timing - faster at start, slower near end
            const delay = currentProgress.progress < 50 ? 800 : 1200;
            setTimeout(simulateProgress, delay);
          }
        }
      };

      // Start the simulation
      simulateProgress();
    } catch (err) {
      setError('Failed to get generation progress');
      setIsGenerating(false);
      setCurrentStep(2);
    }
  };

  const handleRetry = async () => {
    if (!currentJob) return;

    try {
      setError(null);
      setIsGenerating(true);
      setCurrentStep(3);

      const retryJob = await generationService.retryGeneration(currentJob.id);
      setCurrentJob(retryJob);

      // Update job in state
      setGenerationJobs(prev =>
        prev.map(job => (job.id === retryJob.id ? retryJob : job))
      );

      pollGenerationProgress(retryJob.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to retry generation'
      );
      setIsGenerating(false);
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    if (currentStep > 0 && currentStep < 3) {
      setCurrentStep(prev => prev - 1);
    }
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
          <EmbeddedProfileSelector
            profiles={profiles}
            selectedProfileId={wizardData.profileId}
            onSelect={handleProfileSelect}
          />
        );

      case 1:
        return (
          <EmbeddedTemplateSelector
            selectedTemplateId={wizardData.templateId}
            onSelect={handleTemplateSelect}
            profileId={wizardData.profileId}
          />
        );

      case 2:
        console.log('[GENERATION FLOW] Rendering EmbeddedCostCalculator');
        console.log(
          '[GENERATION FLOW] Passing availableCredits:',
          availableCredits
        );
        console.log(
          '[GENERATION FLOW] userProfileData credits:',
          userProfileData?.credits?.availableCredits
        );
        return (
          <EmbeddedCostCalculator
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
          <EmbeddedGenerationProgress
            job={currentJob}
            onRetry={handleRetry}
            error={error}
          />
        ) : null;

      case 4:
        return currentJob ? (
          <EmbeddedGenerationResult
            job={currentJob}
            onComplete={onComplete}
            onRetry={handleRetry}
          />
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div className='mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'>
      {/* Enhanced Progress Steps with Glowing Effects */}
      <div className='mb-12'>
        <div className='relative'>
          {/* Background Glow */}
          <div className='from-accent-medium/10 via-accent-dark/5 to-accent-medium/10 absolute inset-0 rounded-3xl bg-gradient-to-r blur-xl' />

          {/* Progress Container */}
          <div className='relative rounded-2xl border border-border/50 bg-card/80 p-6 backdrop-blur-sm sm:p-8'>
            {/* Mobile Progress Bar */}
            <div className='mb-6 block sm:hidden'>
              <div className='mb-2 flex items-center justify-between'>
                <span className='text-sm font-medium text-foreground'>
                  Step {currentStep + 1} of {steps.length - 2}
                </span>
                <span className='text-sm text-muted-foreground'>
                  {Math.round((currentStep / (steps.length - 3)) * 100)}%
                </span>
              </div>
              <div className='h-2 w-full rounded-full bg-muted'>
                <motion.div
                  className='from-accent-medium to-accent-dark h-2 rounded-full bg-gradient-to-r shadow-lg'
                  initial={{ width: '0%' }}
                  animate={{
                    width: `${(currentStep / (steps.length - 3)) * 100}%`,
                  }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                  style={{
                    boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)',
                  }}
                />
              </div>
            </div>

            {/* Desktop Progress Steps */}
            <div className='relative hidden items-center justify-between sm:flex'>
              {/* Animated Progress Line */}
              <div className='absolute left-0 right-0 top-8 h-1 rounded-full bg-gradient-to-r from-muted via-muted to-muted'>
                <motion.div
                  className='from-accent-medium via-accent-dark to-accent-medium h-full rounded-full bg-gradient-to-r shadow-lg'
                  initial={{ width: '0%' }}
                  animate={{
                    width: `${(currentStep / (steps.length - 1)) * 100}%`,
                  }}
                  transition={{ duration: 0.8, ease: 'easeInOut' }}
                  style={{
                    boxShadow: '0 0 20px rgba(59, 130, 246, 0.6)',
                  }}
                />
              </div>

              {steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  className='relative z-10 flex flex-col items-center'
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {/* Enhanced Step Circle with Glow */}
                  <motion.div
                    className={`relative flex h-16 w-16 items-center justify-center rounded-full border-2 font-medium transition-all duration-500 ${
                      index < currentStep
                        ? 'border-green-500 bg-gradient-to-br from-green-400 to-green-600 text-white shadow-2xl'
                        : index === currentStep
                          ? 'from-accent-light to-accent-medium border-accent-medium bg-gradient-to-br text-white shadow-2xl'
                          : 'hover:border-accent-light border-border bg-background text-muted-foreground'
                    }`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      boxShadow:
                        index <= currentStep
                          ? index < currentStep
                            ? '0 0 30px rgba(34, 197, 94, 0.6), 0 0 60px rgba(34, 197, 94, 0.3)'
                            : '0 0 30px rgba(59, 130, 246, 0.6), 0 0 60px rgba(59, 130, 246, 0.3)'
                          : 'none',
                    }}
                  >
                    {/* Pulsing Ring for Active Step */}
                    {index === currentStep && (
                      <motion.div
                        className='border-accent-medium absolute inset-0 rounded-full border-2'
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 0, 0.5],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                    )}

                    {/* Success Checkmark with Animation */}
                    {index < currentStep ? (
                      <motion.svg
                        className='h-7 w-7'
                        fill='currentColor'
                        viewBox='0 0 20 20'
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 500,
                          damping: 30,
                        }}
                      >
                        <path
                          fillRule='evenodd'
                          d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
                          clipRule='evenodd'
                        />
                      </motion.svg>
                    ) : (
                      <motion.div
                        animate={
                          index === currentStep ? { rotate: [0, 360] } : {}
                        }
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      >
                        {step.icon}
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Enhanced Step Info */}
                  <motion.div
                    className='mt-4 max-w-[120px] text-center'
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 + 0.3 }}
                  >
                    <p
                      className={`text-sm font-semibold transition-colors duration-300 ${
                        index <= currentStep
                          ? 'text-foreground'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className='mt-1 text-xs leading-tight text-muted-foreground'>
                      {step.description}
                    </p>
                  </motion.div>
                </motion.div>
              ))}
            </div>

            {/* Mobile Current Step Display */}
            <div className='block text-center sm:hidden'>
              <motion.div
                className={`inline-flex h-20 w-20 items-center justify-center rounded-full border-4 transition-all duration-500 ${
                  currentStep < steps.length - 2
                    ? 'from-accent-light to-accent-medium border-accent-medium bg-gradient-to-br text-white shadow-2xl'
                    : 'border-green-500 bg-gradient-to-br from-green-400 to-green-600 text-white shadow-2xl'
                }`}
                whileHover={{ scale: 1.05 }}
                style={{
                  boxShadow:
                    currentStep < steps.length - 2
                      ? '0 0 30px rgba(59, 130, 246, 0.6)'
                      : '0 0 30px rgba(34, 197, 94, 0.6)',
                }}
              >
                {currentStep < steps.length - 2 ? (
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  >
                    {steps[currentStep]?.icon}
                  </motion.div>
                ) : (
                  <motion.svg
                    className='h-8 w-8'
                    fill='currentColor'
                    viewBox='0 0 20 20'
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  >
                    <path
                      fillRule='evenodd'
                      d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
                      clipRule='evenodd'
                    />
                  </motion.svg>
                )}
              </motion.div>

              <div className='mt-4'>
                <h3 className='text-lg font-bold text-foreground'>
                  {steps[currentStep]?.title}
                </h3>
                <p className='mt-1 text-sm text-muted-foreground'>
                  {steps[currentStep]?.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className='mb-6'
          >
            <Card className='border-destructive bg-destructive/10'>
              <div className='p-4'>
                <div className='flex items-start space-x-3'>
                  <svg
                    className='mt-0.5 h-5 w-5 text-destructive'
                    fill='currentColor'
                    viewBox='0 0 20 20'
                  >
                    <path
                      fillRule='evenodd'
                      d='M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z'
                      clipRule='evenodd'
                    />
                  </svg>
                  <div>
                    <p className='text-sm font-medium text-destructive'>
                      Error
                    </p>
                    <p className='mt-1 text-sm text-destructive/80'>{error}</p>
                  </div>
                  <button
                    onClick={() => setError(null)}
                    className='ml-auto text-destructive hover:text-destructive/80'
                  >
                    <svg
                      className='h-4 w-4'
                      fill='currentColor'
                      viewBox='0 0 20 20'
                    >
                      <path
                        fillRule='evenodd'
                        d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
                        clipRule='evenodd'
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Step Content with Glass Effect */}
      <div className='relative'>
        {/* Background Glow */}
        <div className='from-accent-medium/5 to-accent-dark/5 absolute inset-0 rounded-3xl bg-gradient-to-br via-transparent blur-2xl' />

        <Card className='relative min-h-[600px] border-border/50 bg-card/90 shadow-2xl backdrop-blur-sm'>
          <div className='p-4 sm:p-6 lg:p-8'>
            <AnimatePresence mode='wait'>
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 50, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -50, scale: 0.95 }}
                transition={{
                  duration: 0.4,
                  ease: [0.4, 0, 0.2, 1],
                  scale: { duration: 0.3 },
                }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Enhanced Navigation */}
          {currentStep < 3 && (
            <motion.div
              className='border-t border-border/50 bg-gradient-to-r from-muted/30 via-muted/20 to-muted/30 px-4 py-6 backdrop-blur-sm sm:px-6 lg:px-8'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className='flex flex-col items-center justify-between space-y-4 sm:flex-row sm:space-y-0'>
                {/* Back Button */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    variant='ghost'
                    onClick={handleBack}
                    disabled={currentStep === 0}
                    className='flex items-center space-x-2 rounded-xl px-6 py-3 transition-all duration-300 hover:bg-muted/50'
                  >
                    <motion.svg
                      className='h-4 w-4'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                      whileHover={{ x: -2 }}
                      transition={{ duration: 0.2 }}
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M15 19l-7-7 7-7'
                      />
                    </motion.svg>
                    <span className='font-medium'>Back</span>
                  </Button>
                </motion.div>

                {/* Progress Indicator - Mobile Only */}
                <div className='block sm:hidden'>
                  <div className='flex items-center space-x-2 rounded-full bg-muted/50 px-4 py-2'>
                    <div className='bg-accent-medium h-2 w-2 rounded-full'></div>
                    <span className='text-sm font-medium text-muted-foreground'>
                      {currentStep + 1} / {steps.length - 2}
                    </span>
                  </div>
                </div>

                {/* Next/Generate Button */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {currentStep < 2 ? (
                    <Button
                      onClick={() => setCurrentStep(prev => prev + 1)}
                      disabled={!canProceed()}
                      className='from-accent-medium to-accent-dark hover:from-accent-dark hover:to-accent-medium flex items-center space-x-2 rounded-xl bg-gradient-to-r px-8 py-3 shadow-lg transition-all duration-300 hover:shadow-xl'
                      style={{
                        boxShadow: canProceed()
                          ? '0 0 20px rgba(59, 130, 246, 0.4)'
                          : 'none',
                      }}
                    >
                      <span className='font-semibold'>Next Step</span>
                      <motion.svg
                        className='h-4 w-4'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                        whileHover={{ x: 2 }}
                        transition={{ duration: 0.2 }}
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M9 5l7 7-7 7'
                        />
                      </motion.svg>
                    </Button>
                  ) : (
                    <Button
                      onClick={handleGenerate}
                      disabled={!canProceed() || isGenerating}
                      loading={isGenerating}
                      className='flex items-center space-x-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-8 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:from-green-600 hover:to-green-700 hover:shadow-xl'
                      style={{
                        boxShadow:
                          canProceed() && !isGenerating
                            ? '0 0 25px rgba(34, 197, 94, 0.5)'
                            : 'none',
                      }}
                    >
                      {isGenerating ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
                              ease: 'linear',
                            }}
                          >
                            <svg
                              className='h-5 w-5'
                              fill='none'
                              stroke='currentColor'
                              viewBox='0 0 24 24'
                            >
                              <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={2}
                                d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
                              />
                            </svg>
                          </motion.div>
                          <span>Generating Magic...</span>
                        </>
                      ) : (
                        <>
                          <motion.svg
                            className='h-5 w-5'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                            whileHover={{ scale: 1.1, rotate: 15 }}
                            transition={{ duration: 0.2 }}
                          >
                            <path
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                              d='M13 10V3L4 14h7v7l9-11h-7z'
                            />
                          </motion.svg>
                          <span>Generate Poster</span>
                        </>
                      )}
                    </Button>
                  )}
                </motion.div>
              </div>
            </motion.div>
          )}
        </Card>
      </div>
    </div>
  );
};
