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
    <div className="min-h-screen bg-background pb-32 lg:pb-8">
      <ProgressIndicator
        current={currentStep}
        total={totalSteps}
        allowJump={allowJump}
        onStepClick={onStepClick}
      />

      <div className="max-w-4xl mx-auto px-4 py-6 lg:px-8 lg:py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          data-step-content
          tabIndex={-1}
        >
          {/* Step Header */}
          <div className="text-center mb-6 lg:mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 lg:w-16 lg:h-16 bg-primary/10 rounded-full mb-4">
              {icon}
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-2">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
              {description}
            </p>
          </div>

          {/* Step Content */}
          <div className="mb-6 lg:mb-8">{children}</div>
        </motion.div>
      </div>

      {/* Step Navigation - Sticky on mobile with safe area padding */}
      {!hideNavigation && (
        <div className="fixed bottom-0 left-0 right-0 p-4 pb-20 sm:pb-6 bg-background/95 backdrop-blur-sm border-t border-border z-50 lg:relative lg:border-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:z-auto safe-area-inset-bottom">
          <div className="flex justify-between items-center max-w-4xl mx-auto gap-3">
            <Button
              variant="outline"
              onClick={onBack}
              disabled={currentStep === 0}
              icon={<ArrowLeft className="w-4 h-4" />}
              className="h-11 sm:h-10 flex-shrink-0"
            >
              Back
            </Button>

            <div className="flex gap-2 sm:gap-3">
              {showSkip && (
                <Button
                  variant="ghost"
                  onClick={onSkip}
                  className="h-11 sm:h-10"
                >
                  Skip
                </Button>
              )}
              <Button
                onClick={onNext}
                disabled={!canProceed || isLoading}
                loading={isLoading}
                icon={<ArrowRight className="w-4 h-4" />}
                className="h-11 sm:h-10 min-w-[100px] sm:min-w-[120px]"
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
