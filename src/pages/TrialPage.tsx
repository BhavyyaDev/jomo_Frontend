import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/trial/Header';
import TemplatePreview from '../components/trial/TemplatePreview';
import Carousel from '../components/trial/Carousel';
import ActionArea from '../components/trial/ActionArea';
import BusinessSelection from '../components/trial/BusinessSelection';
import { TrialGenerationContainer } from '../components/trial/modals/TrialGenerationContainer';
import type { Template } from '../types/trial';

interface ExistingJobData {
  userId: string;
  jobId: string;
  templateId: string;
  profileId: string;
}

export const TrialPage: React.FC = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [existingJob, setExistingJob] = useState<ExistingJobData | null>(null);
  const [checkingExistingJob, setCheckingExistingJob] = useState(true);

  const { isAuthenticated, isLoading: authLoading } = useAuth0();
  const navigate = useNavigate();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      console.log(
        '[TrialPage] User is authenticated, redirecting to dashboard'
      );
      navigate('/home');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Check for existing guest user job on mount
  useEffect(() => {
    // Don't check for guest job if user is authenticated
    if (isAuthenticated) {
      return;
    }

    const checkExistingGuestJob = async () => {
      const guestUserId = localStorage.getItem('guestUserId');

      if (!guestUserId) {
        console.log(
          '[TrialPage] No guestUserId found, showing template selection'
        );
        setCheckingExistingJob(false);
        return;
      }

      console.log(
        '[TrialPage] Found guestUserId, checking for existing job:',
        guestUserId
      );

      try {
        const apiBaseUrl =
          import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

        // Fetch user's jobs to find the most recent one
        // Note: We need to get the jobId somehow. For now, we'll need to store it in localStorage too
        const storedJobId = localStorage.getItem('guestJobId');

        if (!storedJobId) {
          console.log('[TrialPage] No stored jobId found');
          setCheckingExistingJob(false);
          return;
        }

        // Fetch job status
        const response = await fetch(
          `${apiBaseUrl}/api/trial/jobs/${storedJobId}`
        );
        const data = await response.json();

        if (response.ok && data.success && data.job) {
          const job = data.job;

          // Check if job is in a valid state (not failed)
          if (job.status === 'failed') {
            console.log('[TrialPage] Job failed, clearing localStorage');
            localStorage.removeItem('guestUserId');
            localStorage.removeItem('guestJobId');
            toast.error('Your previous generation failed. Please try again.');
            setCheckingExistingJob(false);
            return;
          }

          // Job exists and is valid - show container
          console.log(
            '[TrialPage] Found existing job, showing container:',
            job
          );
          setExistingJob({
            userId: guestUserId,
            jobId: storedJobId,
            templateId: job.templateId,
            profileId: job.profileId,
          });
        } else {
          // Job not found or error - clear localStorage
          console.log('[TrialPage] Job not found, clearing localStorage');
          localStorage.removeItem('guestUserId');
          localStorage.removeItem('guestJobId');
        }
      } catch (error) {
        console.error('[TrialPage] Error checking existing job:', error);
        // On error, clear localStorage and continue
        localStorage.removeItem('guestUserId');
        localStorage.removeItem('guestJobId');
      } finally {
        setCheckingExistingJob(false);
      }
    };

    checkExistingGuestJob();
  }, [isAuthenticated]);

  // Fetch templates from API on initial load only
  useEffect(() => {
    // Don't fetch templates if we have an existing job or user is authenticated
    if (existingJob || isAuthenticated) {
      return;
    }

    const fetchTemplates = async () => {
      try {
        setLoading(true);
        setError(false);

        const apiBaseUrl =
          import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
        const response = await fetch(
          `${apiBaseUrl}/api/trial/templates?limit=15`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch templates');
        }

        const data = await response.json();

        if (data.success && data.templates && data.templates.length > 0) {
          // Normalize template IDs to handle both formats: string or { $oid: string }
          const normalizedTemplates = data.templates.map((template: any) => ({
            ...template,
            _id:
              typeof template._id === 'string'
                ? { $oid: template._id }
                : template._id,
          }));

          setTemplates(normalizedTemplates);
          setSelectedTemplateId(normalizedTemplates[0]._id.$oid);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching trial templates:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [existingJob, isAuthenticated]); // Re-run if existingJob or isAuthenticated changes

  const selectedTemplate =
    templates.find(t => t._id.$oid === selectedTemplateId) || templates[0];

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className='flex h-screen w-screen items-center justify-center overflow-hidden bg-[#050505] bg-[radial-gradient(ellipse_at_top,_#0b322e_0%,_#050505_60%,_#050505_100%)]'>
        <div className='flex flex-col items-center gap-4'>
          <div className='h-10 w-10 animate-spin rounded-full border-4 border-[hsl(var(--accent)/0.3)] border-t-[hsl(var(--accent))]'></div>
          <p className='animate-pulse text-sm font-medium tracking-wide text-[hsl(var(--accent))]'>
            Loading...
          </p>
        </div>
      </div>
    );
  }

  // If we have an existing job, show the container directly
  if (existingJob) {
    return (
      <div className='flex h-screen w-full flex-col overflow-hidden bg-[#050505] bg-[radial-gradient(ellipse_at_top,_#0b322e_0%,_#050505_60%,_#050505_100%)] text-white'>
        <TrialGenerationContainer
          userId={existingJob.userId}
          jobId={existingJob.jobId}
          templateId={existingJob.templateId}
          profileId={existingJob.profileId}
        />
      </div>
    );
  }

  // Checking for existing job
  if (checkingExistingJob) {
    return (
      <div className='flex h-screen w-screen items-center justify-center overflow-hidden bg-[#050505] bg-[radial-gradient(ellipse_at_top,_#0b322e_0%,_#050505_60%,_#050505_100%)]'>
        <div className='flex flex-col items-center gap-4'>
          <div className='h-10 w-10 animate-spin rounded-full border-4 border-[hsl(var(--accent)/0.3)] border-t-[hsl(var(--accent))]'></div>
          <p className='animate-pulse text-sm font-medium tracking-wide text-[hsl(var(--accent))]'>
            Checking for existing generation...
          </p>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className='flex h-screen w-screen items-center justify-center overflow-hidden bg-[#050505] bg-[radial-gradient(ellipse_at_top,_#0b322e_0%,_#050505_60%,_#050505_100%)]'>
        <div className='flex flex-col items-center gap-4'>
          <div className='h-10 w-10 animate-spin rounded-full border-4 border-[hsl(var(--accent)/0.3)] border-t-[hsl(var(--accent))]'></div>
          <p className='animate-pulse text-sm font-medium tracking-wide text-[hsl(var(--accent))]'>
            Loading Templates...
          </p>
        </div>
      </div>
    );
  }

  // Error state - No templates available
  if (error || templates.length === 0) {
    return (
      <div className='flex h-screen w-screen items-center justify-center overflow-hidden bg-[#050505] bg-[radial-gradient(ellipse_at_top,_#0b322e_0%,_#050505_60%,_#050505_100%)]'>
        <div className='flex flex-col items-center gap-4 px-6 text-center'>
          <div className='rounded-full bg-white/5 p-4'>
            <svg
              className='h-12 w-12 text-white/40'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
              />
            </svg>
          </div>
          <div>
            <h2 className='mb-2 text-xl font-semibold text-white'>
              No Templates Available
            </h2>
            <p className='text-sm text-white/60'>
              We couldn't load the templates at this time. Please try again
              later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='flex h-screen w-full flex-col overflow-hidden bg-[#050505] bg-[radial-gradient(ellipse_at_top,_#0b322e_0%,_#050505_60%,_#050505_100%)] text-white'>
      {step === 1 ? (
        <div className='relative z-10 flex h-full w-full flex-col duration-500 animate-in fade-in slide-in-from-right-4'>
          <Header />

          <main className='relative flex h-full w-full flex-1 flex-col overflow-hidden'>
            {selectedTemplate && (
              <TemplatePreview
                template={selectedTemplate}
                templates={templates}
                selectedId={selectedTemplateId || ''}
                onSelect={setSelectedTemplateId}
              />
            )}

            <Carousel
              templates={templates}
              selectedId={selectedTemplateId || ''}
              onSelect={setSelectedTemplateId}
            />

            <ActionArea onContinue={() => setStep(2)} />
          </main>
        </div>
      ) : (
        <div className='relative z-10 h-full w-full duration-500 animate-in fade-in slide-in-from-right-8'>
          <BusinessSelection
            selectedTemplateId={selectedTemplateId || ''}
            onBack={() => setStep(1)}
            onGenerate={() => console.log('Generate Posters')}
          />
        </div>
      )}
    </div>
  );
};

export default TrialPage;
