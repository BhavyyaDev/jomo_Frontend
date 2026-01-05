import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth0 } from '@auth0/auth0-react';
import { TrialModalLayout } from './TrialModalLayout';
import { TrialQueuedModal } from './TrialQueuedModal';
import {
  TrialProcessingContent,
  TrialProcessingLeftSection,
} from './TrialProcessingContent';
import {
  TrialPendingContent,
  TrialPendingLeftSection,
} from './TrialPendingContent';
import {
  TrialCompletedContent,
  TrialCompletedLeftSection,
} from './TrialCompletedContent';
import { SignUpPromptModal } from './SignUpPromptModal';

interface TrialGenerationContainerProps {
  userId: string;
  jobId: string;
  templateId: string;
  profileId: string;
}

type JobStatus = 'queued' | 'processing' | 'pending' | 'completed' | 'failed';

interface JobData {
  _id: string;
  status: JobStatus;
  progress: number;
  templateId: string;
  profileId: string;
  createdAt: string;
  updatedAt: string;
  result?: {
    metadata?: {
      baseImages?: string[];
    };
    imageUrl?: string;
  };
  error?: string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const POLLING_INTERVAL_MS = 30000; // 30 seconds

export const TrialGenerationContainer: React.FC<
  TrialGenerationContainerProps
> = ({ userId, jobId /* templateId, profileId - not used */ }) => {
  const [jobStatus, setJobStatus] = useState<JobStatus>('queued');
  const [jobData, setJobData] = useState<JobData | null>(null);
  const [isPolling, setIsPolling] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [isImmersiveMode, setIsImmersiveMode] = useState(false);

  const { loginWithRedirect } = useAuth0();

  // Store guestUserId and jobId in localStorage on mount
  useEffect(() => {
    localStorage.setItem('guestUserId', userId);
    localStorage.setItem('guestJobId', jobId);
    console.log(
      '[TrialGenerationContainer] Stored guestUserId and jobId in localStorage:',
      { userId, jobId }
    );
  }, [userId, jobId]);

  // Polling logic
  useEffect(() => {
    if (!isPolling) return;

    const pollJobStatus = async () => {
      try {
        console.log('[TrialGenerationContainer] Polling job status:', jobId);

        const response = await fetch(`${API_BASE_URL}/api/trial/jobs/${jobId}`);
        const data = await response.json();

        if (!response.ok) {
          console.error(
            '[TrialGenerationContainer] Failed to fetch job status:',
            data
          );
          return;
        }

        if (data.success && data.job) {
          console.log(
            '[TrialGenerationContainer] Job status updated:',
            data.job.status
          );

          setJobData(data.job);
          setJobStatus(data.job.status);

          // Stop polling on terminal states
          if (
            data.job.status === 'pending' ||
            data.job.status === 'completed' ||
            data.job.status === 'failed'
          ) {
            console.log(
              '[TrialGenerationContainer] Terminal state reached, stopping polling'
            );
            setIsPolling(false);
          }
        }
      } catch (error) {
        console.error('[TrialGenerationContainer] Polling error:', error);
      }
    };

    // Poll immediately
    pollJobStatus();

    // Then poll every 30 seconds
    const intervalId = setInterval(pollJobStatus, POLLING_INTERVAL_MS);

    return () => {
      console.log('[TrialGenerationContainer] Cleaning up polling interval');
      clearInterval(intervalId);
    };
  }, [jobId, isPolling]);

  // Handle failed status - redirect to template page
  useEffect(() => {
    if (jobStatus === 'failed') {
      console.log(
        '[TrialGenerationContainer] Job failed, clearing localStorage and redirecting'
      );

      // Clear guestUserId and jobId from localStorage
      localStorage.removeItem('guestUserId');
      localStorage.removeItem('guestJobId');

      // Show error toast
      toast.error('Generation failed. Please try again.');

      // Reload page to show template selection
      // Parent component (TrialPage) will detect no guestUserId and show template selection
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  }, [jobStatus]);

  // Handle signup click
  const handleSignupClick = () => {
    console.log('[TrialGenerationContainer] Signup button clicked');
    setShowSignupPrompt(true);
  };

  // Handle signup confirmation (trigger Auth0)
  const handleSignupConfirm = async () => {
    console.log(
      '[TrialGenerationContainer] Signup confirmed, triggering Auth0'
    );

    try {
      // Close modal first
      setShowSignupPrompt(false);

      // Trigger Auth0 signup with same params as SignupButton component
      await loginWithRedirect({
        appState: {
          returnTo: window.location.pathname,
        },
        authorizationParams: {
          prompt: 'login',
          screen_hint: 'signup',
        },
      });
    } catch (error) {
      console.error('[TrialGenerationContainer] Auth0 signup error:', error);
      toast.error('Failed to open signup. Please try again.');
      setShowSignupPrompt(true); // Reopen modal on error
    }
  };

  // Handle signup modal close
  const handleSignupClose = () => {
    console.log('[TrialGenerationContainer] Signup modal closed');
    setShowSignupPrompt(false);
  };

  // Render appropriate modal based on status
  if (jobStatus === 'queued') {
    return <TrialQueuedModal jobId={jobId} />;
  }

  // For processing, pending, and completed states, use the shared layout
  let leftSection: React.ReactNode;
  let rightSection: React.ReactNode;

  if (jobStatus === 'processing') {
    leftSection = <TrialProcessingLeftSection />;
    rightSection = <TrialProcessingContent jobData={jobData} />;
  } else if (jobStatus === 'pending') {
    leftSection = (
      <TrialPendingLeftSection
        jobData={jobData}
        selectedImageIndex={selectedImageIndex}
        onImageSelect={setSelectedImageIndex}
        isImmersiveMode={isImmersiveMode}
        setIsImmersiveMode={setIsImmersiveMode}
      />
    );
    rightSection = (
      <TrialPendingContent
        jobData={jobData}
        onSignupClick={handleSignupClick}
        selectedImageIndex={selectedImageIndex}
        onImageSelect={setSelectedImageIndex}
        isImmersiveMode={isImmersiveMode}
        setIsImmersiveMode={setIsImmersiveMode}
      />
    );
  } else if (jobStatus === 'completed') {
    leftSection = <TrialCompletedLeftSection jobData={jobData} />;
    rightSection = <TrialCompletedContent jobData={jobData} />;
  } else {
    // Fallback for any unexpected state
    leftSection = (
      <div className='flex h-full w-full items-center justify-center'>
        <div className='text-center text-white'>
          <h2 className='mb-4 text-2xl font-bold'>Processing...</h2>
          <p className='text-white/60'>Status: {jobStatus}</p>
        </div>
      </div>
    );

    rightSection = (
      <div className='p-12'>
        <div className='text-white'>
          <h3 className='mb-4 text-xl font-bold'>Job Details</h3>
          <p className='mb-2 text-white/60'>
            Progress: {jobData?.progress || 0}%
          </p>
          <p className='mt-4 text-xs text-white/40'>Job ID: {jobId}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <TrialModalLayout
        jobStatus={jobStatus}
        jobData={jobData}
        leftSection={leftSection}
        rightSection={rightSection}
      />

      {/* Immersive Mode Overlay - Rendered at container level to escape stacking context */}
      {isImmersiveMode && jobData?.result?.metadata?.baseImages && (
        <div className='fixed inset-0 z-[9999] flex items-center justify-center bg-black'>
          {/* Full Screen Image */}
          <img
            src={jobData.result.metadata.baseImages[selectedImageIndex]}
            alt='Immersive view'
            className='h-full w-full object-contain'
          />

          {/* Close Button */}
          <button
            onClick={() => setIsImmersiveMode(false)}
            className='absolute right-6 top-6 z-[10000] flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white/80 backdrop-blur-md transition-transform hover:bg-black/80 hover:text-white active:scale-90 md:right-8 md:top-8'
            aria-label='Exit immersive mode'
          >
            <svg
              className='h-6 w-6'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='2'
                d='M6 18L18 6M6 6l12 12'
              />
            </svg>
          </button>
        </div>
      )}

      {/* Signup Prompt Modal */}
      {showSignupPrompt && (
        <SignUpPromptModal
          onClose={handleSignupClose}
          onSignup={handleSignupConfirm}
        />
      )}
    </>
  );
};
