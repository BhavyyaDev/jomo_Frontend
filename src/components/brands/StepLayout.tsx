import React, { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { ProgressIndicator } from './ProgressIndicator';

export interface StepLayoutProps {
  icon: ReactNode;
  title: string;
  description: string;
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  onNext: () => void;
  canProceed: boolean;
  showSkip?: boolean;
  onSkip?: () => void;
  isLoading?: boolean;
  children: ReactNode;
  allowJump?: boolean;
  onStepClick?: (step: number) => void;
  hideNavigation?: boolean;
}

const StepLayout: React.FC<StepLayoutProps> = ({
  icon,
  title,
  description,
  currentStep,
  totalSteps,
  onBack,
  onNext,
  canProceed,
  showSkip = false,
  onSkip,
  isLoading = false,
  children,
  allowJump = false,
  onStepClick,
  hideNavigation = false,
}) => {
  return (
    <div className='min-h-screen bg-background pb-32 lg:pb-8'>
      <ProgressIndicator
        current={currentStep}
        total={totalSteps}
        allowJump={allowJump}
        onStepClick={onStepClick}
      />

      <div className='mx-auto max-w-5xl px-4 py-6 lg:px-3 lg:py-2'>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          data-step-content
          tabIndex={-1}
        >
          {/* Step Header */}
          <div className='mb-6 text-center lg:mb-8'>
            <div className='mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 lg:h-16 lg:w-16'>
              {icon}
            </div>
            <h1 className='mb-2 text-2xl font-bold text-foreground sm:text-3xl lg:text-4xl'>
              {title}
            </h1>
            <p className='mx-auto max-w-2xl text-sm text-muted-foreground sm:text-base'>
              {description}
            </p>
          </div>

          {/* Step Content */}
          <div className='mb-6 lg:mb-8'>{children}</div>
        </motion.div>
      </div>

      {/* Step Navigation - Sticky on mobile with safe area padding */}
      {!hideNavigation && (
        <div className='safe-area-inset-bottom fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 p-4 pb-20 backdrop-blur-sm sm:pb-6 lg:relative lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none'>
          <div className='mx-auto flex max-w-4xl items-center justify-between gap-3'>
            <Button
              variant='outline'
              onClick={onBack}
              disabled={currentStep === 0}
              icon={<ArrowLeft className='h-4 w-4' />}
              className='h-11 flex-shrink-0 sm:h-10'
            >
              Back
            </Button>

            <div className='flex gap-2 sm:gap-3'>
              {showSkip && (
                <Button
                  variant='ghost'
                  onClick={onSkip}
                  className='h-11 sm:h-10'
                >
                  Skip
                </Button>
              )}
              <Button
                onClick={onNext}
                disabled={!canProceed || isLoading}
                loading={isLoading}
                icon={<ArrowRight className='h-4 w-4' />}
                className='h-11 min-w-[100px] sm:h-10 sm:min-w-[120px]'
              >
                {currentStep === totalSteps - 1 ? 'Preview' : 'Next'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { StepLayout };
