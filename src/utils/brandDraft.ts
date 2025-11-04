import type { BrandFormData, BrandDraft } from '../state/atoms';

const STORAGE_KEY = 'jomo_brand_draft';
const DRAFT_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Save brand draft to localStorage
 */
export const saveDraft = (
  formData: BrandFormData,
  currentStep: number,
  mode: 'create' | 'edit' = 'create',
  brandId?: string
): void => {
  try {
    const draft: BrandDraft = {
      formData,
      currentStep,
      timestamp: Date.now(),
      mode,
      brandId,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch (error) {
    console.error('Failed to save draft:', error);
  }
};

/**
 * Load brand draft from localStorage with expiry check
 */
export const loadDraft = (): (BrandDraft & { expired: boolean }) | null => {
  try {
    const draftStr = localStorage.getItem(STORAGE_KEY);
    if (!draftStr) return null;

    const draft: BrandDraft = JSON.parse(draftStr);
    const age = Date.now() - draft.timestamp;
    const expired = age > DRAFT_EXPIRY_MS;

    return {
      ...draft,
      expired,
    };
  } catch (error) {
    console.error('Failed to load draft:', error);
    return null;
  }
};

/**
 * Clear brand draft from localStorage
 */
export const clearDraft = (): void => {
  try {
    console.log('[Draft Utils] Clearing draft from localStorage');
    const existingDraft = localStorage.getItem(STORAGE_KEY);
    console.log('[Draft Utils] Existing draft before clear:', existingDraft);
    localStorage.removeItem(STORAGE_KEY);
    console.log('[Draft Utils] Draft cleared successfully');
  } catch (error) {
    console.error('Failed to clear draft:', error);
  }
};

/**
 * Check if a draft exists
 */
export const hasDraft = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch (error) {
    return false;
  }
};

/**
 * Get draft age in milliseconds
 */
export const getDraftAge = (): number | null => {
  try {
    const draft = loadDraft();
    if (!draft) return null;
    return Date.now() - draft.timestamp;
  } catch (error) {
    return null;
  }
};

/**
 * Format draft age for display
 */
export const formatDraftAge = (ageMs: number): string => {
  const minutes = Math.floor(ageMs / (60 * 1000));
  const hours = Math.floor(ageMs / (60 * 60 * 1000));
  const days = Math.floor(ageMs / (24 * 60 * 60 * 1000));

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'just now';
};
