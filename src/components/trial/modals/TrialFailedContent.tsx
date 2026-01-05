/**
 * Trial Failed Content Component
 *
 * PLACEHOLDER - NOT CURRENTLY USED
 *
 * This component is reserved for future use but is not part of the current implementation.
 *
 * Current Behavior:
 * When a job fails, the TrialGenerationContainer handles it by:
 * 1. Clearing guestUserId from localStorage
 * 2. Showing an error toast: "Generation failed. Please try again."
 * 3. Reloading the page to show template selection
 *
 * This approach provides a better UX by allowing users to immediately retry
 * with a different template rather than showing a failed modal.
 *
 * Future Use:
 * If requirements change to show a dedicated failed modal instead of
 * redirecting to template selection, this component can be implemented
 * following the same pattern as other trial modal content components.
 *
 * Expected Features (if implemented):
 * - Desktop: Error badge, error message, "Try Again" button
 * - Mobile: Full-screen error state with retry button
 * - No close button (consistent with other trial modals)
 * - User-friendly error messages (no technical details)
 * - "Reserved credits released" message
 */

import React from 'react';

interface TrialFailedContentProps {
  jobData: any;
  onRetry?: () => void;
}

/**
 * Placeholder component for failed state content
 * Not currently used - failed state redirects to template page
 */
export const TrialFailedContent: React.FC<TrialFailedContentProps> = (
  {
    // jobData, onRetry - Not used - placeholder component
  }
) => {
  return (
    <div className='flex h-full w-full items-center justify-center p-12'>
      <div className='text-center'>
        <div className='mb-4 text-6xl'>⚠️</div>
        <h2 className='mb-2 text-2xl font-black uppercase text-white'>
          Component Reserved
        </h2>
        <p className='text-sm text-white/60'>
          This component is reserved for future use.
        </p>
        <p className='mt-4 text-xs text-white/40'>
          Failed state currently redirects to template selection.
        </p>
      </div>
    </div>
  );
};

/**
 * Placeholder component for failed state left section
 * Not currently used - failed state redirects to template page
 */
interface TrialFailedLeftSectionProps {
  jobData: any;
}

export const TrialFailedLeftSection: React.FC<TrialFailedLeftSectionProps> = (
  {
    // jobData, // Not used - placeholder component
  }
) => {
  return (
    <div className='flex h-full w-full items-center justify-center bg-black'>
      <div className='text-center'>
        <div className='mb-4 inline-flex h-24 w-24 items-center justify-center rounded-full border-4 border-red-500/20 bg-red-500/10'>
          <svg
            className='h-12 w-12 text-red-500'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth='2'
              d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
            />
          </svg>
        </div>
        <p className='text-sm text-white/60'>
          This component is reserved for future use.
        </p>
      </div>
    </div>
  );
};

/**
 * IMPLEMENTATION NOTES FOR FUTURE USE:
 *
 * If this component needs to be activated, implement the following:
 *
 * Desktop Layout (Right Section):
 * - Header: "Generation Failed"
 * - Status section: Shows "Failed" with error icon
 * - Error message: User-friendly text (not technical error)
 * - Info: "Reserved credits have been released"
 * - Retry button: Redirects to template selection
 *
 * Mobile Layout:
 * - Full-screen error state
 * - Large error icon
 * - Error message
 * - Credits released info
 * - Large retry button
 *
 * Desktop Layout (Left Section):
 * - Blank/dark background
 * - Error badge/icon
 * - Subtle error indication
 *
 * Integration:
 * 1. Import in TrialGenerationContainer.tsx
 * 2. Add conditional rendering for 'failed' status
 * 3. Remove or modify the existing useEffect that redirects
 * 4. Add retry handler that clears localStorage and shows template selection
 *
 * Example Integration:
 * ```typescript
 * if (jobStatus === 'failed') {
 *   leftSection = <TrialFailedLeftSection jobData={jobData} />;
 *   rightSection = <TrialFailedContent jobData={jobData} onRetry={handleRetry} />;
 * }
 * ```
 */
