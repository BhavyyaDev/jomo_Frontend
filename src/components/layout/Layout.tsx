import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { useAuth0 } from '@auth0/auth0-react';
import { getCachedToken } from '../../services/tokenService';
import { creditBalanceState, authState } from '../../state/atoms';
import { useRecoilState } from 'recoil';
import { useApiService } from '../../services/apiService';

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

interface LayoutProps {
  children: React.ReactNode;
  showBreadcrumbs?: boolean;
  noPadding?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  showBreadcrumbs = true,
  noPadding = false,
}) => {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [auth, setAuth] = useRecoilState(authState);
  const [, setCreditBalance] = useRecoilState(creditBalanceState);
  const { callApi } = useApiService(); // Use your custom API service

  // Close sidebar on window resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (isSidebarOpen && window.innerWidth < 1024) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isSidebarOpen]);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // Fetch profile from API with token on mount
  useEffect(() => {
    const fetchProfile = async () => {
      if (!isAuthenticated) return;

      try {
        let token = getCachedToken();
        if (!token) {
          // get fresh token if not cached
          token = await getAccessTokenSilently();
          // cache token if you have cache logic here
          // map your caching: cacheToken(token, expiresIn);
        }

        console.log('Using token for API call:', token);

        const data: ProfileResponse = await callApi<ProfileResponse>(
          `${import.meta.env.VITE_API_BASE_URL}/api/auth/profile`
        );

        // if (!response.ok) {
        //   throw new Error(`API error: ${response.statusText}`);
        // }

        // const data: ProfileResponse = await response.json();

        if (data.success) {
          setProfile(data.profile);

          const user = data.profile.user;
          const credits = data.profile.credits;

          setAuth({
            ...auth,
            user: {
              id: user.id,
              email: user.email,
              name: user.email.split('@')[0], // or map real name if available
              avatar: undefined, // set if you have
              role: user.roles.includes('admin') ? 'admin' : 'user',
              createdAt: new Date(user.createdAt),
              lastLoginAt: new Date(user.metadata.updated_at),
            },
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          // Update credit balance atom
          console.log(
            '[LAYOUT] Setting creditBalance:',
            credits.availableCredits
          );
          setCreditBalance(credits.availableCredits);

          // Store full profile data in Recoil (includes brands, plan, credits)
          // console.log('[LAYOUT] Setting userProfileData:', data.profile);
          // console.log('[LAYOUT] Credits in profile:', data.profile.credits);
          // console.log('[LAYOUT] Available credits:', data.profile.credits.availableCredits);
          // setUserProfileData(data.profile);

          // console.log('[LAYOUT] Profile data fetched and stored in Recoil');
          // console.log('[LAYOUT] Updated Recoil auth and credits', user, credits);
        } else {
          console.warn('Failed to fetch profile data', data);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };

    fetchProfile();
  }, [isAuthenticated, getAccessTokenSilently]);

  return (
    <div className='min-h-screen bg-gradient-to-br from-dark from-0% via-background via-75% to-muted/50 to-100% md:via-55%'>
      {/* Enhanced gradient decorative elements */}
      <div className='pointer-events-none absolute inset-0 overflow-hidden'>
        <div className='absolute -right-40 -top-40 h-80 w-80 rounded-full bg-gradient-to-bl from-primary/10 to-primary/5 blur-3xl'></div>
        <div className='absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-tr from-primary/5 to-primary/10 blur-3xl'></div>
        <div
          className='from-primary/8 to-primary/3 absolute right-1/4 top-1/3 h-64 w-64 animate-pulse rounded-full bg-gradient-to-br blur-3xl'
          style={{ animationDuration: '4s' }}
        ></div>
        <div
          className='from-primary/6 to-primary/8 absolute bottom-1/3 left-1/4 h-48 w-48 animate-pulse rounded-full bg-gradient-to-tl blur-2xl'
          style={{ animationDelay: '2s', animationDuration: '6s' }}
        ></div>
      </div>

      <div className='relative z-10 flex h-screen'>
        {/* Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          profile={profile}
        />

        {/* Main content area */}
        <div className='flex min-w-0 flex-1 flex-col'>
          {/* Header */}
          {/* <Header onMenuToggle={toggleSidebar} isSidebarOpen={isSidebarOpen} profile={profile} /> */}

          {/* Breadcrumbs */}
          {showBreadcrumbs && (
            <div className='px-4 py-2 lg:px-6'>{/* <Breadcrumbs /> */}</div>
          )}

          {/* Main content */}
          <main className='flex-1 overflow-auto'>
            {noPadding ? (
              children
            ) : (
              <div className='mx-auto max-w-[1600px] px-4 py-6 lg:px-8'>
                {children}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <MobileBottomNav />
    </div>
  );
};
