import { selector } from 'recoil';
import { 
  creditBalanceState, 
  generationJobsState, 
  subscriptionState,
  authState,
  businessProfilesState,
  enhancedTemplateFiltersState,
  templateResultsCountState,
  masonryLayoutState,
  stickyHeaderState,
  userProfileDataState
} from './atoms';

// Available credits selector (balance minus reserved credits for active jobs)
export const availableCreditsSelector = selector({
  key: 'availableCreditsSelector',
  get: ({ get }) => {
    // Try to get from userProfileDataState first (more reliable)
    const userProfileData = get(userProfileDataState);
    const balance = userProfileData?.credits?.availableCredits ?? get(creditBalanceState);
    
    const activeJobs = get(generationJobsState).filter(job =>
      ['pending', 'processing'].includes(job.status)
    );
    const reserved = activeJobs.reduce((sum, job) => sum + job.creditsUsed, 0);
    
    console.log('[SELECTOR] availableCreditsSelector:', {
      userProfileData: !!userProfileData,
      availableCredits: userProfileData?.credits?.availableCredits,
      creditBalanceState: get(creditBalanceState),
      balance,
      reserved,
      final: Math.max(0, balance - reserved)
    });
    
    return Math.max(0, balance - reserved);
  },
});

// User plan selector
export const userPlanSelector = selector({
  key: 'userPlanSelector',
  get: ({ get }) => {
    const subscription = get(subscriptionState);
    return subscription?.plan || 'free';
  },
});

// User profile count selector
export const profileCountSelector = selector({
  key: 'profileCountSelector',
  get: ({ get }) => {
    const profiles = get(businessProfilesState);
    return profiles.length;
  },
});

// Can create profile selector (checks if user can create more profiles based on plan)
export const canCreateProfileSelector = selector({
  key: 'canCreateProfileSelector',
  get: ({ get }) => {
    const subscription = get(subscriptionState);
    const profileCount = get(profileCountSelector);
    
    if (!subscription) {
      // Free plan - typically 1 profile
      return profileCount < 1;
    }
    
    return profileCount < subscription.maxProfiles;
  },
});

// Active generation jobs selector
export const activeGenerationJobsSelector = selector({
  key: 'activeGenerationJobsSelector',
  get: ({ get }) => {
    const jobs = get(generationJobsState);
    return jobs.filter(job => ['pending', 'processing'].includes(job.status));
  },
});

// Completed generation jobs selector
export const completedGenerationJobsSelector = selector({
  key: 'completedGenerationJobsSelector',
  get: ({ get }) => {
    const jobs = get(generationJobsState);
    return jobs.filter(job => job.status === 'completed');
  },
});

// User authentication status selector
export const isAuthenticatedSelector = selector({
  key: 'isAuthenticatedSelector',
  get: ({ get }) => {
    const auth = get(authState);
    return auth.isAuthenticated && auth.user !== null;
  },
});

// User role selector
export const userRoleSelector = selector({
  key: 'userRoleSelector',
  get: ({ get }) => {
    const auth = get(authState);
    return auth.user?.role || null;
  },
});

// Is admin selector
export const isAdminSelector = selector({
  key: 'isAdminSelector',
  get: ({ get }) => {
    const role = get(userRoleSelector);
    return role === 'admin';
  },
});

// Subscription status selector
export const subscriptionStatusSelector = selector({
  key: 'subscriptionStatusSelector',
  get: ({ get }) => {
    const subscription = get(subscriptionState);
    if (!subscription) return 'none';
    return subscription.status;
  },
});

// Days until subscription renewal selector
export const daysUntilRenewalSelector = selector({
  key: 'daysUntilRenewalSelector',
  get: ({ get }) => {
    const subscription = get(subscriptionState);
    if (!subscription) return null;
    
    const now = new Date();
    const endDate = new Date(subscription.currentPeriodEnd);
    const diffTime = endDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  },
});

// Enhanced filter selectors
export const activeFilterTagsSelector = selector({
  key: 'activeFilterTagsSelector',
  get: ({ get }) => {
    const filters = get(enhancedTemplateFiltersState);
    const activeTags: string[] = [];
    
    if (filters.festivals) activeTags.push(...filters.festivals);
    if (filters.businessTypes) activeTags.push(...filters.businessTypes);
    if (filters.colors) activeTags.push(...filters.colors);
    if (filters.selectedTags) activeTags.push(...filters.selectedTags);
    
    return activeTags;
  },
});

export const hasActiveFiltersSelector = selector({
  key: 'hasActiveFiltersSelector',
  get: ({ get }) => {
    const filters = get(enhancedTemplateFiltersState);
    const activeTags = get(activeFilterTagsSelector);
    
    return !!(
      filters.search ||
      filters.category ||
      filters.complexity ||
      filters.aspectRatio ||
      activeTags.length > 0
    );
  },
});

export const filteredTemplatesCountSelector = selector({
  key: 'filteredTemplatesCountSelector',
  get: ({ get }) => {
    return get(templateResultsCountState);
  },
});

export const masonryColumnCountSelector = selector({
  key: 'masonryColumnCountSelector',
  get: ({ get }) => {
    const masonryState = get(masonryLayoutState);
    return masonryState.columnCount;
  },
});

export const isStickyHeaderActiveSelector = selector({
  key: 'isStickyHeaderActiveSelector',
  get: ({ get }) => {
    return get(stickyHeaderState);
  },
});