import { renderHook, act } from '@testing-library/react';
import { RecoilRoot, useRecoilState, useRecoilValue } from 'recoil';
import {
  authState,
  businessProfilesState,
  selectedProfileState,
  creditBalanceState,
  creditTransactionsState,
  subscriptionState,
  generationJobsState,
} from '../atoms';
import type {
  AuthState,
  BusinessProfile,
  CreditTransaction,
  Subscription,
  GenerationJob,
} from '../atoms';
import { describe, it, expect } from 'vitest';

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <RecoilRoot>{children}</RecoilRoot>
);

describe('State Atoms', () => {
  describe('authState', () => {
    it('should initialize with default auth state', () => {
      const { result } = renderHook(
        () => useRecoilValue(authState),
        { wrapper: TestWrapper }
      );

      expect(result.current).toEqual({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
      });
    });

    it('should update auth state correctly', () => {
      const { result } = renderHook(
        () => useRecoilState(authState),
        { wrapper: TestWrapper }
      );

      const newAuthState: AuthState = {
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
        result.current[1](newAuthState);
      });

      expect(result.current[0]).toEqual(newAuthState);
    });
  });

  describe('businessProfilesState', () => {
    it('should initialize with empty array', () => {
      const { result } = renderHook(
        () => useRecoilValue(businessProfilesState),
        { wrapper: TestWrapper }
      );

      expect(result.current).toEqual([]);
    });

    it('should store business profiles correctly', () => {
      const { result } = renderHook(
        () => useRecoilState(businessProfilesState),
        { wrapper: TestWrapper }
      );

      const mockProfile: BusinessProfile = {
        id: '1',
        userId: 'user1',
        name: 'Test Business',
        tagline: 'Test Tagline',
        description: 'Test Description',
        colorPalette: {
          primary: '#000000',
          secondary: '#ffffff',
          accent: '#ff0000',
        },
        typography: {
          primary: 'Arial',
          secondary: 'Helvetica',
        },
        products: ['Product 1', 'Product 2'],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      act(() => {
        result.current[1]([mockProfile]);
      });

      expect(result.current[0]).toEqual([mockProfile]);
    });
  });

  describe('selectedProfileState', () => {
    it('should initialize with null', () => {
      const { result } = renderHook(
        () => useRecoilValue(selectedProfileState),
        { wrapper: TestWrapper }
      );

      expect(result.current).toBeNull();
    });

    it('should store selected profile correctly', () => {
      const { result } = renderHook(
        () => useRecoilState(selectedProfileState),
        { wrapper: TestWrapper }
      );

      const mockProfile: BusinessProfile = {
        id: '1',
        userId: 'user1',
        name: 'Selected Business',
        tagline: 'Selected Tagline',
        description: 'Selected Description',
        colorPalette: {
          primary: '#000000',
          secondary: '#ffffff',
          accent: '#ff0000',
        },
        typography: {
          primary: 'Arial',
          secondary: 'Helvetica',
        },
        products: ['Product 1'],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      act(() => {
        result.current[1](mockProfile);
      });

      expect(result.current[0]).toEqual(mockProfile);
    });
  });

  describe('creditBalanceState', () => {
    it('should initialize with 0 credits', () => {
      const { result } = renderHook(
        () => useRecoilValue(creditBalanceState),
        { wrapper: TestWrapper }
      );

      expect(result.current).toBe(0);
    });

    it('should update credit balance correctly', () => {
      const { result } = renderHook(
        () => useRecoilState(creditBalanceState),
        { wrapper: TestWrapper }
      );

      act(() => {
        result.current[1](100);
      });

      expect(result.current[0]).toBe(100);
    });
  });

  describe('creditTransactionsState', () => {
    it('should initialize with empty array', () => {
      const { result } = renderHook(
        () => useRecoilValue(creditTransactionsState),
        { wrapper: TestWrapper }
      );

      expect(result.current).toEqual([]);
    });

    it('should store credit transactions correctly', () => {
      const { result } = renderHook(
        () => useRecoilState(creditTransactionsState),
        { wrapper: TestWrapper }
      );

      const mockTransaction: CreditTransaction = {
        id: '1',
        userId: 'user1',
        type: 'earned',
        amount: 50,
        description: 'Monthly credits',
        createdAt: new Date(),
      };

      act(() => {
        result.current[1]([mockTransaction]);
      });

      expect(result.current[0]).toEqual([mockTransaction]);
    });
  });

  describe('subscriptionState', () => {
    it('should initialize with null', () => {
      const { result } = renderHook(
        () => useRecoilValue(subscriptionState),
        { wrapper: TestWrapper }
      );

      expect(result.current).toBeNull();
    });

    it('should store subscription correctly', () => {
      const { result } = renderHook(
        () => useRecoilState(subscriptionState),
        { wrapper: TestWrapper }
      );

      const mockSubscription: Subscription = {
        id: '1',
        userId: 'user1',
        plan: 'pro',
        status: 'active',
        creditsPerMonth: 500,
        maxProfiles: 10,
        features: ['feature1', 'feature2'],
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(),
      };

      act(() => {
        result.current[1](mockSubscription);
      });

      expect(result.current[0]).toEqual(mockSubscription);
    });
  });

  describe('generationJobsState', () => {
    it('should initialize with empty array', () => {
      const { result } = renderHook(
        () => useRecoilValue(generationJobsState),
        { wrapper: TestWrapper }
      );

      expect(result.current).toEqual([]);
    });

    it('should store generation jobs correctly', () => {
      const { result } = renderHook(
        () => useRecoilState(generationJobsState),
        { wrapper: TestWrapper }
      );

      const mockJob: GenerationJob = {
        id: '1',
        userId: 'user1',
        profileId: 'profile1',
        templateId: 'template1',
        status: 'completed',
        progress: 100,
        creditsUsed: 10,
        result: {
          imageUrl: 'https://example.com/image.jpg',
          downloadUrls: {
            'high': 'https://example.com/high.jpg',
            'medium': 'https://example.com/medium.jpg',
          },
        },
        createdAt: new Date(),
        completedAt: new Date(),
      };

      act(() => {
        result.current[1]([mockJob]);
      });

      expect(result.current[0]).toEqual([mockJob]);
    });
  });
});