import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';
import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthProvider';
import { toast } from 'sonner';

interface Auth0ProviderWithNavigateProps {
  children: React.ReactNode;
}

/**
 * Guest Job Sync Handler Component
 * Handles syncing guest user jobs after Auth0 authentication
 */
const GuestJobSyncHandler: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated, getAccessTokenSilently, isLoading } = useAuth0();
  const navigate = useNavigate();
  const syncedRef = useRef(false); // Track if sync already happened

  useEffect(() => {
    const syncGuestJob = async () => {
      // Only run after authentication is complete
      if (isLoading || !isAuthenticated) {
        return;
      }

      // Prevent duplicate sync calls
      if (syncedRef.current) {
        console.log('[GuestJobSync] Already synced, skipping duplicate call');
        return;
      }

      // Check for guestUserId in localStorage
      const guestUserId = localStorage.getItem('guestUserId');

      if (!guestUserId) {
        console.log('[GuestJobSync] No guestUserId found in localStorage');
        return;
      }

      // Mark as syncing to prevent duplicate calls
      syncedRef.current = true;

      console.log(
        '[GuestJobSync] Found guestUserId, starting sync:',
        guestUserId
      );

      try {
        // Get access token
        const token = await getAccessTokenSilently();

        // Call sync endpoint
        const apiBaseUrl =
          import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
        const response = await fetch(`${apiBaseUrl}/api/auth/sync-guest-job`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ guestUserId }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          console.log('[GuestJobSync] Sync successful:', data);

          // Clear only guestUserId from localStorage
          // Keep guestJobId for profile sync after user creates first brand
          localStorage.removeItem('guestUserId');

          // Show success toast
          toast.success('Your trial poster has been saved to your account!');

          // Redirect to first job if available
          if (data.data?.jobs && data.data.jobs.length > 0) {
            const firstJob = data.data.jobs[0];
            console.log('[GuestJobSync] Redirecting to job:', firstJob.jobId);
            navigate(`/generation/${firstJob.jobId}`);
            return;
          }

          // Otherwise redirect to dashboard
          console.log('[GuestJobSync] No jobs found, redirecting to dashboard');
          navigate('/home');
        } else {
          // Sync failed but don't block user
          console.error('[GuestJobSync] Sync failed:', data);
          localStorage.removeItem('guestUserId'); // Clear guestUserId only
          // Keep guestJobId for profile sync
          toast.error(
            'Could not sync your trial poster. Please contact support.'
          );
        }
      } catch (error) {
        console.error('[GuestJobSync] Error syncing guest job:', error);
        // Clear only guestUserId, keep guestJobId for profile sync
        localStorage.removeItem('guestUserId');
        toast.error(
          'Could not sync your trial poster. Please contact support.'
        );
        // Reset flag on error so it can retry if needed
        syncedRef.current = false;
      }
    };

    syncGuestJob();
  }, [isAuthenticated, isLoading, getAccessTokenSilently, navigate]);

  return <>{children}</>;
};

export const Auth0ProviderWithNavigate: React.FC<
  Auth0ProviderWithNavigateProps
> = ({ children }) => {
  const navigate = useNavigate();

  const domain = import.meta.env.VITE_AUTH0_DOMAIN;
  const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
  const redirectUri =
    import.meta.env.VITE_AUTH0_REDIRECT_URI || window.location.origin;
  const audience = import.meta.env.VITE_AUTH0_AUDIENCE;

  const onRedirectCallback = (appState?: any) => {
    navigate(appState?.returnTo || window.location.pathname);
  };

  if (!(domain && clientId && redirectUri)) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-red-50'>
        <div className='rounded-lg bg-white p-6 shadow-lg'>
          <h2 className='mb-2 text-xl font-semibold text-red-600'>
            Configuration Error
          </h2>
          <p className='text-gray-600'>
            Auth0 configuration is missing. Please check your environment
            variables.
          </p>
          <div className='mt-4 text-sm text-gray-500'>
            <p>Required variables:</p>
            <ul className='mt-2 list-inside list-disc'>
              <li>VITE_AUTH0_DOMAIN</li>
              <li>VITE_AUTH0_CLIENT_ID</li>
              <li>VITE_AUTH0_REDIRECT_URI (optional)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        audience: audience,
        redirect_uri: redirectUri,
      }}
      onRedirectCallback={onRedirectCallback}
    >
      <AuthProvider>
        <GuestJobSyncHandler>{children}</GuestJobSyncHandler>
      </AuthProvider>
    </Auth0Provider>
  );
};
