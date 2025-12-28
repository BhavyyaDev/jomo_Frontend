import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { useRecoilState } from 'recoil';
import { getCachedToken } from '../services/tokenService';
import { useApiService } from '../services/apiService';
import {
  creditBalanceState,
  authState,
  userProfileDataState,
} from '../state/atoms';
import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/ui/Logo';

interface UserProfile {
  user: {
    id: string;
    auth0Id: string;
    email: string;
    status: string;
    emailVerified: boolean;
    roles: string[];
    permissions: string[];
    createdAt: string;
    metadata: {
      updated_at: string;
    };
  };
  credits: {
    userId: string;
    defaultCredits: number;
    subscriptionCredits: number;
    reservedCredits: number;
    totalCredits: number;
    availableCredits: number;
    walletExists: boolean;
    lastUpdated: string;
  };
  brands: {
    count: number;
  };
  plan: {
    name: string;
    brands_limit: number;
    tier: string;
  };
}

interface ProfileResponse {
  success: boolean;
  profile: UserProfile;
}

/**
 * AuthRedirectPage - Handles post-authentication routing
 * 
 * This page serves as an intermediate loading screen after authentication.
 * It fetches the user profile and redirects based on brand count:
 * - If user has no brands → redirect to /brands with create modal open
 * - If user has brands → redirect to /home
 */
export const AuthRedirectPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { callApi } = useApiService();
  const [auth, setAuth] = useRecoilState(authState);
  const [, setCreditBalance] = useRecoilState(creditBalanceState);
  const [, setUserProfileData] = useRecoilState(userProfileDataState);
  const [loadingMessage, setLoadingMessage] = useState('Setting up your workspace...');

  useEffect(() => {
    const fetchProfileAndRedirect = async () => {
      if (!isAuthenticated) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        // Update loading message
        setLoadingMessage('Loading your profile...');

        let token = getCachedToken();
        if (!token) {
          token = await getAccessTokenSilently();
        }

        const data: ProfileResponse = await callApi<ProfileResponse>(
          `${import.meta.env.VITE_API_BASE_URL}/api/auth/profile`
        );

        if (data.success) {
          const user = data.profile.user;
          const credits = data.profile.credits;

          // Update auth state
          setAuth({
            ...auth,
            user: {
              id: user.id,
              email: user.email,
              name: user.email.split('@')[0],
              avatar: undefined,
              role: user.roles.includes('admin') ? 'admin' : 'user',
              createdAt: new Date(user.createdAt),
              lastLoginAt: new Date(user.metadata.updated_at),
            },
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          // Update credit balance
          setCreditBalance(credits.availableCredits);

          // Store full profile data
          setUserProfileData(data.profile);

          // Update loading message before redirect
          setLoadingMessage('Almost there...');

          // Small delay for smooth transition
          await new Promise(resolve => setTimeout(resolve, 300));

          // Redirect based on brand count
          if (data.profile.brands.count === 0) {
            console.log('[AuthRedirect] No brands found, redirecting to brand creation');
            navigate('/brands', { replace: true, state: { openCreateBrand: true, skipDraftCheck: true } });
          } else {
            console.log('[AuthRedirect] Brands found, redirecting to home');
            navigate('/home', { replace: true });
          }
        } else {
          console.warn('[AuthRedirect] Failed to fetch profile, redirecting to home');
          navigate('/home', { replace: true });
        }
      } catch (error) {
        console.error('[AuthRedirect] Error fetching profile:', error);
        // Fallback to home on error
        navigate('/home', { replace: true });
      }
    };

    fetchProfileAndRedirect();
  }, [isAuthenticated]);

  return (
    <div className='bg-gradient-theme relative flex min-h-screen items-center justify-center overflow-hidden p-4'>
      {/* Gradient decorative elements */}
      <div className='absolute inset-0 overflow-hidden'>
        <div className='dark:to-teal-900/8 absolute -right-40 -top-40 h-80 w-80 rounded-full bg-gradient-to-bl from-teal-200/25 to-teal-300/15 blur-3xl dark:from-teal-800/15'></div>
        <div className='absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-tr from-white/30 to-teal-100/20 blur-3xl dark:from-gray-800/30 dark:to-teal-900/15'></div>
        <div
          className='dark:from-teal-900/8 absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 transform animate-pulse rounded-full bg-gradient-to-r from-teal-50/25 to-white/15 blur-3xl dark:to-gray-800/15'
          style={{ animationDuration: '4s' }}
        ></div>
        <div
          className='absolute right-1/4 top-1/4 h-32 w-32 animate-pulse rounded-full bg-gradient-to-br from-teal-100/20 to-white/10 blur-2xl dark:from-teal-800/10 dark:to-gray-700/15'
          style={{ animationDelay: '1s', animationDuration: '3s' }}
        ></div>
      </div>

      {/* Theme toggle */}
      <div className='absolute right-6 top-6 z-10'>
        <ThemeToggle />
      </div>

      {/* Loading content */}
      <div className='relative z-10 text-center'>
        <div className='mb-6 inline-flex items-center justify-center'>
          <Logo variant='icon' className='h-24 w-24 animate-pulse md:h-32 md:w-32' />
        </div>

        <div className='animate-fade-in rounded-3xl border border-border bg-card/80 p-8 shadow-2xl backdrop-blur-xl'>
          {/* Spinner */}
          <div className='mb-6 flex justify-center'>
            <div className='h-12 w-12 animate-spin rounded-full border-4 border-primary/30 border-t-primary'></div>
          </div>
          
          <div>
            <h2 className='mb-2 font-heading text-xl font-semibold text-card-foreground'>
              Welcome Back!
            </h2>
            <p className='text-muted-foreground'>
              {loadingMessage}
            </p>
          </div>

          {/* Progress dots */}
          <div className='mt-6 flex justify-center gap-2'>
            <div className='h-2 w-2 animate-bounce rounded-full bg-primary' style={{ animationDelay: '0ms' }}></div>
            <div className='h-2 w-2 animate-bounce rounded-full bg-primary' style={{ animationDelay: '150ms' }}></div>
            <div className='h-2 w-2 animate-bounce rounded-full bg-primary' style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthRedirectPage;
