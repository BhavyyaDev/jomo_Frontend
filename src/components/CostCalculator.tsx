import React, { useState, useEffect } from 'react';
import { useRecoilValue } from 'recoil';
import { businessProfilesState } from '../state/atoms';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { generationService } from '../services/generationService';
import { templateService } from '../services/templateService';
import type { GenerationCostCalculation } from '../types/generation';
import type { Template } from '../types/template';
import type { BusinessProfile } from '../state/atoms';

interface CostCalculatorProps {
  profileId: string;
  templateId: string;
  customizations?: {
    text?: string;
    colors?: string[];
    fonts?: string[];
  };
  availableCredits: number;
  onGenerate: () => void;
  isGenerating: boolean;
}

export const CostCalculator: React.FC<CostCalculatorProps> = ({
  profileId,
  templateId,
  customizations,
  availableCredits,
  onGenerate,
  isGenerating,
}) => {
  const [costCalculation, setCostCalculation] =
    useState<GenerationCostCalculation | null>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const profiles = useRecoilValue(businessProfilesState);

  useEffect(() => {
    loadData();
  }, [profileId, templateId, customizations]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load template and profile data
      const [templateData, profileData] = await Promise.all([
        templateService.getTemplate(templateId),
        Promise.resolve(profiles.find(p => p.id === profileId) || null),
      ]);

      if (!templateData) {
        throw new Error('Template not found');
      }

      if (!profileData) {
        throw new Error('Profile not found');
      }

      setTemplate(templateData);
      setProfile(profileData);

      // Calculate cost
      const cost = await generationService.calculateCost(
        templateData,
        customizations
      );
      setCostCalculation(cost);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate cost');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <Spinner size='lg' />
        <span className='ml-3 text-muted-foreground'>Calculating cost...</span>
      </div>
    );
  }

  if (error || !costCalculation || !template || !profile) {
    return (
      <div className='py-12 text-center'>
        <div className='mb-4'>
          <svg
            className='mx-auto h-12 w-12 text-destructive'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z'
            />
          </svg>
        </div>
        <h3 className='mb-2 text-lg font-medium text-foreground'>
          Error Loading Data
        </h3>
        <p className='mb-4 text-muted-foreground'>
          {error || 'Failed to load template or profile data'}
        </p>
        <Button onClick={loadData} variant='outline'>
          Try Again
        </Button>
      </div>
    );
  }

  const hasInsufficientCredits =
    availableCredits < costCalculation.totalCredits;

  return (
    <div className='space-y-6'>
      <div className='mb-6'>
        <h3 className='mb-2 text-lg font-medium text-foreground'>
          Confirm Generation
        </h3>
        <p className='text-muted-foreground'>
          Review your selection and confirm the poster generation.
        </p>
      </div>

      {/* Selection Summary */}
      <div className='grid gap-6 md:grid-cols-2'>
        {/* Profile Summary */}
        <Card>
          <div className='p-4'>
            <h4 className='mb-3 text-sm font-medium text-foreground'>
              Selected Profile
            </h4>
            <div className='flex items-start space-x-3'>
              {profile.logo ? (
                <img
                  src={profile.logo}
                  alt={`${profile.name} logo`}
                  className='h-10 w-10 rounded-lg object-cover'
                />
              ) : (
                <div
                  className='flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold text-white'
                  style={{ backgroundColor: profile.colorPalette.primary }}
                >
                  {profile.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className='min-w-0 flex-1'>
                <p className='text-sm font-medium text-foreground'>
                  {profile.name}
                </p>
                <p className='mt-1 text-xs text-muted-foreground'>
                  {profile.tagline}
                </p>
                <div className='mt-2 flex items-center space-x-1'>
                  <div
                    className='h-3 w-3 rounded-full border border-border'
                    style={{ backgroundColor: profile.colorPalette.primary }}
                  />
                  <div
                    className='h-3 w-3 rounded-full border border-border'
                    style={{ backgroundColor: profile.colorPalette.secondary }}
                  />
                  <div
                    className='h-3 w-3 rounded-full border border-border'
                    style={{ backgroundColor: profile.colorPalette.accent }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Template Summary */}
        <Card>
          <div className='p-4'>
            <h4 className='mb-3 text-sm font-medium text-foreground'>
              Selected Template
            </h4>
            <div className='flex items-start space-x-3'>
              <div className='h-10 w-10 overflow-hidden rounded-lg'>
                <img
                  src={template.thumbnail}
                  alt={template.name}
                  className='h-full w-full object-cover'
                />
              </div>
              <div className='min-w-0 flex-1'>
                <p className='text-sm font-medium text-foreground'>
                  {template.name}
                </p>
                <p className='mt-1 text-xs text-muted-foreground'>
                  {template.category} • {template.aspectRatio}
                </p>
                <span
                  className={`mt-2 inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${
                    template.complexity === 'simple'
                      ? 'bg-green-100 text-green-800'
                      : template.complexity === 'medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {template.complexity}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Cost Breakdown */}
      <Card>
        <div className='p-4'>
          <h4 className='mb-4 text-sm font-medium text-foreground'>
            Credit Cost Breakdown
          </h4>

          <div className='space-y-3'>
            {costCalculation.breakdown.map((item, index) => (
              <div key={index} className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>
                  {item.label}
                </span>
                <span className='text-sm font-medium text-foreground'>
                  {item.credits} credits
                </span>
              </div>
            ))}

            <div className='border-t border-border pt-3'>
              <div className='flex items-center justify-between'>
                <span className='text-base font-medium text-foreground'>
                  Total Cost
                </span>
                <span className='text-base font-semibold text-foreground'>
                  {costCalculation.totalCredits} credits
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Credit Balance */}
      <Card
        className={
          hasInsufficientCredits ? 'border-destructive bg-destructive/5' : ''
        }
      >
        <div className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <h4 className='text-sm font-medium text-foreground'>
                Available Credits
              </h4>
              <p className='mt-1 text-xs text-muted-foreground'>
                Your current credit balance
              </p>
            </div>
            <div className='text-right'>
              <p
                className={`text-lg font-semibold ${
                  hasInsufficientCredits
                    ? 'text-destructive'
                    : 'text-foreground'
                }`}
              >
                {availableCredits}
              </p>
              <p className='text-xs text-muted-foreground'>credits</p>
            </div>
          </div>

          {hasInsufficientCredits && (
            <div className='mt-4 rounded-lg bg-destructive/10 p-3'>
              <div className='flex items-start space-x-2'>
                <svg
                  className='mt-0.5 h-4 w-4 text-destructive'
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
                    Insufficient Credits
                  </p>
                  <p className='mt-1 text-xs text-destructive/80'>
                    You need {costCalculation.totalCredits - availableCredits}{' '}
                    more credits to generate this poster.
                  </p>
                  <Button
                    variant='outline'
                    size='sm'
                    className='mt-2 border-destructive text-destructive hover:bg-destructive hover:text-white'
                    onClick={() => (window.location.href = '/subscription')}
                  >
                    Buy Credits
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Generate Button */}
      <div className='flex justify-center pt-4'>
        <Button
          onClick={onGenerate}
          disabled={hasInsufficientCredits || isGenerating}
          loading={isGenerating}
          size='lg'
          className='min-w-[200px]'
        >
          {isGenerating
            ? 'Generating...'
            : hasInsufficientCredits
              ? 'Insufficient Credits'
              : `Generate for ${costCalculation.totalCredits} Credits`}
        </Button>
      </div>
    </div>
  );
};
