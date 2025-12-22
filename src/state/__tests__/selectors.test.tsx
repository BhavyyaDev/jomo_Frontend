import { renderHook, act } from '@testing-library/react';
import { RecoilRoot, useRecoilValue, useSetRecoilState } from 'recoil';
import {
  availableCreditsSelector,
  userPlanSelector,
  profileCountSelector,
  canCreateProfileSelector,
  isAuthenticatedSelector,
  isAdminSelector,
  daysUntilRenewalSelector,
} from '../selectors';
import {
  creditBalanceState,
  generationJobsState,
  subscriptionState,
  authState,
  businessProfilesState,
} from '../atoms';
import type {
  AuthState,
  BusinessProfile,
  Subscription,
  GenerationJob,
} from '../atoms';
import { describe, it, expect } from 'vitest';

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <RecoilRoot>{children}</RecoilRoot>
);

describe('State Selectors', () => {
  describe('availableCreditsSelector', () => {
    it('should return full balance when no active jobs', () => {
      const { result } = renderHook(
        () => {
          const setCreditBalance = useSetRecoilState(creditBalanceState);
          const setGenerationJobs = useSetRecoilState(generationJobsState);
          const availableCredits = useRecoilValue(availableCreditsSelector);

          return { setCreditBalance, setGenerationJobs, availableCredits };
        },
        { wrapper: TestWrapper }
      );

      act(() => {
        result.current.setCreditBalance(100);
        result.current.setGenerationJobs([]);
      });

      expect(result.current.availableCredits).toBe(100);
    });

    it('should subtract credits from active jobs', () => {
      const { result } = renderHook(
        () => {
          const setCreditBalance = useSetRecoilState(creditBalanceState);
          const setGenerationJobs = useSetRecoilState(generationJobsState);
          const availableCredits = useRecoilValue(availableCreditsSelector);

          return { setCreditBalance, setGenerationJobs, availableCredits };
        },
        { wrapper: TestWrapper }
      );

      const activeJobs: GenerationJob[] = [
        {
          id: '1',
          userId: 'user1',
          profileId: 'profile1',
          templateId: 'template1',
          status: 'processing',
          progress: 50,
          creditsUsed: 10,
          createdAt: new Date(),
        },
        {
          id: '2',
          userId: 'user1',
          profileId: 'profile1',
          templateId: 'template2',
          status: 'pending',
          progress: 0,
          creditsUsed: 15,
          createdAt: new Date(),
        },
      ];

      act(() => {
        result.current.setCreditBalance(100);
        result.current.setGenerationJobs(activeJobs);
      });

      expect(result.current.availableCredits).toBe(75); // 100 - 10 - 15
    });

    it('should not go below 0', () => {
      const { result } = renderHook(
        () => {
          const setCreditBalance = useSetRecoilState(creditBalanceState);
          const setGenerationJobs = useSetRecoilState(generationJobsState);
          const availableCredits = useRecoilValue(availableCreditsSelector);

          return { setCreditBalance, setGenerationJobs, availableCredits };
        },
        { wrapper: TestWrapper }
      );

      const activeJobs: GenerationJob[] = [
        {
          id: '1',
          userId: 'user1',
          profileId: 'profile1',
          templateId: 'template1',
          status: 'processing',
          progress: 50,
          creditsUsed: 150,
          createdAt: new Date(),
        },
      ];

      act(() => {
        result.current.setCreditBalance(100);
        result.current.setGenerationJobs(activeJobs);
      });

      expect(result.current.availableCredits).toBe(0);
    });
  });

  describe('userPlanSelector', () => {
    it('should return free when no subscription', () => {
      const { result } = renderHook(
        () => {
          const setSubscription = useSetRecoilState(subscriptionState);
          const userPlan = useRecoilValue(userPlanSelector);

          return { setSubscription, userPlan };
        },
        { wrapper: TestWrapper }
      );

      act(() => {
        result.current.setSubscription(null);
      });

      expect(result.current.userPlan).toBe('free');
    });

    it('should return subscription plan when available', () => {
      const { result } = renderHook(
        () => {
          const setSubscription = useSetRecoilState(subscriptionState);
          const userPlan = useRecoilValue(userPlanSelector);

          return { setSubscription, userPlan };
        },
        { wrapper: TestWrapper }
      );

      const mockSubscription: Subscription = {
        id: '1',
        userId: 'user1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 500,
        maxProfiles: 10,
        features: ['feature1'],
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(),
      };

      act(() => {
        result.current.setSubscription(mockSubscription);
      });

      expect(result.current.userPlan).toBe('pro');
    });
  });

  describe('profileCountSelector', () => {
    it('should return 0 when no profiles', () => {
      const { result } = renderHook(
        () => {
          const setProfiles = useSetRecoilState(businessProfilesState);
          const profileCount = useRecoilValue(profileCountSelector);

          return { setProfiles, profileCount };
        },
        { wrapper: TestWrapper }
      );

      act(() => {
        result.current.setProfiles([]);
      });

      expect(result.current.profileCount).toBe(0);
    });

    it('should return correct profile count', () => {
      const { result } = renderHook(
        () => {
          const setProfiles = useSetRecoilState(businessProfilesState);
          const profileCount = useRecoilValue(profileCountSelector);

          return { setProfiles, profileCount };
        },
        { wrapper: TestWrapper }
      );

      const mockProfiles: BusinessProfile[] = [
        {
          id: '1',
          userId: 'user1',
          name: 'Business 1',
          tagline: 'Tagline 1',
          description: 'Description 1',
          colorPalette: { primary: '#000', secondary: '#fff', accent: '#f00' },
          typography: { primary: 'Arial', secondary: 'Helvetica' },
          products: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          userId: 'user1',
          name: 'Business 2',
          tagline: 'Tagline 2',
          description: 'Description 2',
          colorPalette: { primary: '#000', secondary: '#fff', accent: '#f00' },
          typography: { primary: 'Arial', secondary: 'Helvetica' },
          products: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      act(() => {
        result.current.setProfiles(mockProfiles);
      });

      expect(result.current.profileCount).toBe(2);
    });
  });

  describe('canCreateProfileSelector', () => {
    it('should allow 1 profile for free plan', () => {
      const { result } = renderHook(
        () => {
          const setSubscription = useSetRecoilState(subscriptionState);
          const setProfiles = useSetRecoilState(businessProfilesState);
          const canCreateProfile = useRecoilValue(canCreateProfileSelector);

          return { setSubscription, setProfiles, canCreateProfile };
        },
        { wrapper: TestWrapper }
      );

      act(() => {
        result.current.setSubscription(null); // Free plan
        result.current.setProfiles([]);
      });

      expect(result.current.canCreateProfile).toBe(true);

      // Add one profile
      const mockProfile: BusinessProfile = {
        id: '1',
        userId: 'user1',
        name: 'Business 1',
        tagline: 'Tagline 1',
        description: 'Description 1',
        colorPalette: { primary: '#000', secondary: '#fff', accent: '#f00' },
        typography: { primary: 'Arial', secondary: 'Helvetica' },
        products: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      act(() => {
        result.current.setProfiles([mockProfile]);
      });

      expect(result.current.canCreateProfile).toBe(false);
    });

    it('should respect subscription profile limits', () => {
      const { result } = renderHook(
        () => {
          const setSubscription = useSetRecoilState(subscriptionState);
          const setProfiles = useSetRecoilState(businessProfilesState);
          const canCreateProfile = useRecoilValue(canCreateProfileSelector);

          return { setSubscription, setProfiles, canCreateProfile };
        },
        { wrapper: TestWrapper }
      );

      const mockSubscription: Subscription = {
        id: '1',
        userId: 'user1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 500,
        maxProfiles: 5,
        features: ['feature1'],
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(),
      };

      act(() => {
        result.current.setSubscription(mockSubscription);
        result.current.setProfiles([]);
      });

      expect(result.current.canCreateProfile).toBe(true);
    });
  });

  describe('isAuthenticatedSelector', () => {
    it('should return false when not authenticated', () => {
      const { result } = renderHook(
        () => {
          const setAuth = useSetRecoilState(authState);
          const isAuthenticated = useRecoilValue(isAuthenticatedSelector);

          return { setAuth, isAuthenticated };
        },
        { wrapper: TestWrapper }
      );

      const mockAuthState: AuthState = {
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
      };

      act(() => {
        result.current.setAuth(mockAuthState);
      });

      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should return true when authenticated with user', () => {
      const { result } = renderHook(
        () => {
          const setAuth = useSetRecoilState(authState);
          const isAuthenticated = useRecoilValue(isAuthenticatedSelector);

          return { setAuth, isAuthenticated };
        },
        { wrapper: TestWrapper }
      );

      const mockAuthState: AuthState = {
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
          createdAt: new Date(),
          lastLoginAt: new Date(),
        },
        isLoading: false,
        isAuthenticated: true,
        error: null,
      };

      act(() => {
        result.current.setAuth(mockAuthState);
      });

      expect(result.current.isAuthenticated).toBe(true);
    });
  });

  describe('isAdminSelector', () => {
    it('should return false for regular user', () => {
      const { result } = renderHook(
        () => {
          const setAuth = useSetRecoilState(authState);
          const isAdmin = useRecoilValue(isAdminSelector);

          return { setAuth, isAdmin };
        },
        { wrapper: TestWrapper }
      );

      const mockAuthState: AuthState = {
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
          createdAt: new Date(),
          lastLoginAt: new Date(),
        },
        isLoading: false,
        isAuthenticated: true,
        error: null,
      };

      act(() => {
        result.current.setAuth(mockAuthState);
      });

      expect(result.current.isAdmin).toBe(false);
    });

    it('should return true for admin user', () => {
      const { result } = renderHook(
        () => {
          const setAuth = useSetRecoilState(authState);
          const isAdmin = useRecoilValue(isAdminSelector);

          return { setAuth, isAdmin };
        },
        { wrapper: TestWrapper }
      );

      const mockAuthState: AuthState = {
        user: {
          id: '1',
          email: 'admin@example.com',
          name: 'Admin User',
          role: 'admin',
          createdAt: new Date(),
          lastLoginAt: new Date(),
        },
        isLoading: false,
        isAuthenticated: true,
        error: null,
      };

      act(() => {
        result.current.setAuth(mockAuthState);
      });

      expect(result.current.isAdmin).toBe(true);
    });
  });

  describe('daysUntilRenewalSelector', () => {
    it('should return null when no subscription', () => {
      const { result } = renderHook(
        () => {
          const setSubscription = useSetRecoilState(subscriptionState);
          const daysUntilRenewal = useRecoilValue(daysUntilRenewalSelector);

          return { setSubscription, daysUntilRenewal };
        },
        { wrapper: TestWrapper }
      );

      act(() => {
        result.current.setSubscription(null);
      });

      expect(result.current.daysUntilRenewal).toBeNull();
    });

    it('should calculate days until renewal correctly', () => {
      const { result } = renderHook(
        () => {
          const setSubscription = useSetRecoilState(subscriptionState);
          const daysUntilRenewal = useRecoilValue(daysUntilRenewalSelector);

          return { setSubscription, daysUntilRenewal };
        },
        { wrapper: TestWrapper }
      );

      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30); // 30 days from now

      const mockSubscription: Subscription = {
        id: '1',
        userId: 'user1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 500,
        maxProfiles: 10,
        features: ['feature1'],
        currentPeriodStart: new Date(),
        currentPeriodEnd: futureDate,
      };

      act(() => {
        result.current.setSubscription(mockSubscription);
      });

      expect(result.current.daysUntilRenewal).toBe(30);
    });
  });
});
