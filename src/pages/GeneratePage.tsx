import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';
import {
  businessProfilesState,
  activeProfileIdState,
  userProfileDataState,
} from '../state/atoms';
import {
  activeGenerationJobsSelector,
  completedGenerationJobsSelector,
} from '../state/selectors';
import { Layout } from '../components/layout';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmbeddedGenerationFlow } from '../components/EmbeddedGenerationFlow';
import { GenerationProgress } from '../components/GenerationProgress';
import { toast } from 'sonner';

export const GeneratePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [showGenerationFlow, setShowGenerationFlow] = useState(false);
  const navigate = useNavigate();

  const profiles = useRecoilValue(businessProfilesState);
  const activeJobs = useRecoilValue(activeGenerationJobsSelector);
  const completedJobs = useRecoilValue(completedGenerationJobsSelector);
  const activeProfileId = useRecoilValue(activeProfileIdState);
  const userProfileData = useRecoilValue(userProfileDataState);

  // Get initial values from URL params
  const initialTemplateId = searchParams.get('template');
  const initialProfileId = searchParams.get('profile');

  // Auto-show generation flow if template is provided
  useEffect(() => {
    if (initialTemplateId) {
      setShowGenerationFlow(true);
    }
  }, [initialTemplateId]);

  const handleStartGeneration = () => {
    // Pre-generation checks

    // Check 1: Is there an active brand?
    if (!activeProfileId) {
      toast.error('Please select an active brand first');
      navigate('/brands');
      return;
    }

    // Check 2: Does user have credits?
    if (userProfileData && userProfileData.credits.availableCredits === 0) {
      toast.error('You have no credits available. Please upgrade your plan.');
      navigate('/subscription?tab=plans');
      return;
    }

    // All checks passed, proceed with generation
    setShowGenerationFlow(true);
  };

  const handleCompleteGeneration = () => {
    setShowGenerationFlow(false);
    // Clear URL params
    window.history.replaceState({}, '', '/generate');
  };

  return (
    <Layout>
      <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8'>
        {!showGenerationFlow ? (
          <>
            <div className='mb-8'>
              <h1 className='text-3xl font-bold text-foreground'>
                Generate Poster
              </h1>
              <p className='mt-2 text-muted-foreground'>
                Create AI-powered posters using your business profiles and
                templates
              </p>
            </div>

            {/* Quick Start */}
            <div className='mb-8'>
              <Card>
                <div className='p-6'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h2 className='mb-2 text-xl font-semibold text-foreground'>
                        Start New Generation
                      </h2>
                      <p className='text-muted-foreground'>
                        Create a new poster by selecting a business profile and
                        template
                      </p>
                    </div>
                    <Button
                      onClick={handleStartGeneration}
                      size='lg'
                      disabled={profiles.length === 0}
                    >
                      Generate Poster
                    </Button>
                  </div>

                  {profiles.length === 0 && (
                    <div className='mt-4 rounded-lg bg-muted p-4'>
                      <p className='text-sm text-muted-foreground'>
                        You need to create at least one business profile before
                        generating posters.{' '}
                        <a
                          href='/profiles'
                          className='text-accent-medium hover:underline'
                        >
                          Create a profile
                        </a>
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Active Generations */}
            {activeJobs.length > 0 && (
              <div className='mb-8'>
                <h2 className='mb-4 text-xl font-semibold text-foreground'>
                  Active Generations
                </h2>
                <div className='space-y-4'>
                  {activeJobs.map(job => (
                    <Card key={job.id}>
                      <div className='p-4'>
                        <GenerationProgress
                          job={job}
                          onRetry={() => {
                            // Handle retry logic
                            console.log('Retry job:', job.id);
                          }}
                          error={null}
                        />
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Generations */}
            {completedJobs.length > 0 && (
              <div className='mb-8'>
                <div className='mb-4 flex items-center justify-between'>
                  <h2 className='text-xl font-semibold text-foreground'>
                    Recent Generations
                  </h2>
                  <Button
                    variant='outline'
                    onClick={() => (window.location.href = '/gallery')}
                  >
                    View All
                  </Button>
                </div>

                <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                  {completedJobs.slice(0, 6).map(job => (
                    <Card key={job.id} className='overflow-hidden'>
                      <div className='aspect-square bg-muted'>
                        {job.result?.imageUrl ? (
                          <img
                            src={job.result.imageUrl}
                            alt='Generated poster'
                            className='h-full w-full object-cover'
                          />
                        ) : (
                          <div className='flex h-full w-full items-center justify-center'>
                            <span className='text-muted-foreground'>
                              No preview
                            </span>
                          </div>
                        )}
                      </div>
                      <div className='p-3'>
                        <div className='flex items-center justify-between'>
                          <span className='text-sm text-muted-foreground'>
                            {job.createdAt.toLocaleDateString()}
                          </span>
                          <span className='text-sm font-medium text-foreground'>
                            {job.creditsUsed} credits
                          </span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {activeJobs.length === 0 &&
              completedJobs.length === 0 &&
              profiles.length > 0 && (
                <div className='py-12 text-center'>
                  <div className='mb-4'>
                    <svg
                      className='mx-auto h-12 w-12 text-muted-foreground'
                      fill='none'
                      viewBox='0 0 24 24'
                      stroke='currentColor'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                      />
                    </svg>
                  </div>
                  <h3 className='mb-2 text-lg font-medium text-foreground'>
                    No Generations Yet
                  </h3>
                  <p className='mb-4 text-muted-foreground'>
                    Start creating your first AI-powered poster
                  </p>
                  <Button onClick={handleStartGeneration}>
                    Generate Your First Poster
                  </Button>
                </div>
              )}
          </>
        ) : (
          /* Embedded Generation Flow */
          <EmbeddedGenerationFlow
            initialTemplateId={initialTemplateId || undefined}
            initialProfileId={initialProfileId || undefined}
            onComplete={handleCompleteGeneration}
          />
        )}
      </div>
    </Layout>
  );
};
