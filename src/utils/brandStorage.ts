/**
 * Brand LocalStorage Utilities
 * Handles localStorage operations for brand creation drafts and active brand
 */

import type { BrandCreationForm } from './brandTransformers';

/**
 * Form draft storage interface
 */
export interface FormDraftStorage {
  formData: BrandCreationForm;
  currentStep: number;
  timestamp: number;
}

/**
 * Active brand storage interface
 */
export interface ActiveBrandStorage {
  id: string;
  name: string;
}

// Storage keys
const FORM_DRAFT_KEY = 'brand_creation_draft';
const ACTIVE_BRAND_KEY = 'activeProfileID'; // DO NOT CHANGE - used elsewhere in app

// Debounce timer
let saveDebounceTimer: NodeJS.Timeout | null = null;

/**
 * Save form draft to localStorage with debouncing
 * Debounces saves by 500ms to avoid excessive localStorage writes
 *
 * @param formData - The form data to save
 * @param currentStep - The current step in the creation flow
 */
export function saveFormDraft(
  formData: BrandCreationForm,
  currentStep: number
): void {
  // Clear existing timer
  if (saveDebounceTimer) {
    clearTimeout(saveDebounceTimer);
  }

  // Set new timer
  saveDebounceTimer = setTimeout(() => {
    try {
      const draft: FormDraftStorage = {
        formData,
        currentStep,
        timestamp: Date.now(),
      };

      localStorage.setItem(FORM_DRAFT_KEY, JSON.stringify(draft));
      console.log('[Brand Storage] Form draft saved:', {
        step: currentStep,
        timestamp: new Date(draft.timestamp).toISOString(),
      });
    } catch (error) {
      console.error('[Brand Storage] Failed to save form draft:', error);
      // Continue without draft persistence - non-critical error
    }
  }, 500); // 500ms debounce
}

/**
 * Load form draft from localStorage
 * Returns null if no draft exists or if parsing fails
 *
 * @returns The form draft or null
 */
export function loadFormDraft(): FormDraftStorage | null {
  try {
    const draftStr = localStorage.getItem(FORM_DRAFT_KEY);
    if (!draftStr) {
      console.log('[Brand Storage] No form draft found');
      return null;
    }

    const draft: FormDraftStorage = JSON.parse(draftStr);
    console.log('[Brand Storage] Form draft loaded:', {
      step: draft.currentStep,
      timestamp: new Date(draft.timestamp).toISOString(),
      age: Date.now() - draft.timestamp,
    });

    return draft;
  } catch (error) {
    console.error('[Brand Storage] Failed to load form draft:', error);
    return null;
  }
}

/**
 * Clear form draft from localStorage
 * Called after successful brand creation
 */
export function clearFormDraft(): void {
  try {
    // Clear any pending debounced saves
    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = null;
    }

    const existingDraft = localStorage.getItem(FORM_DRAFT_KEY);
    console.log('[Brand Storage] Clearing form draft:', {
      existed: !!existingDraft,
    });

    localStorage.removeItem(FORM_DRAFT_KEY);
    console.log('[Brand Storage] Form draft cleared successfully');
  } catch (error) {
    console.error('[Brand Storage] Failed to clear form draft:', error);
  }
}

/**
 * Save active brand to localStorage
 * Stores brand ID and name as an object
 *
 * @param id - The brand ID
 * @param name - The brand name
 */
export function saveActiveBrand(id: string, name: string): void {
  try {
    const activeBrand: ActiveBrandStorage = { id, name };
    localStorage.setItem(ACTIVE_BRAND_KEY, JSON.stringify(activeBrand));
    console.log('[Brand Storage] Active brand saved:', activeBrand);
  } catch (error) {
    console.error('[Brand Storage] Failed to save active brand:', error);
  }
}

/**
 * Load active brand from localStorage
 * Returns null if no active brand exists or if parsing fails
 *
 * @returns The active brand or null
 */
export function loadActiveBrand(): ActiveBrandStorage | null {
  try {
    const activeBrandStr = localStorage.getItem(ACTIVE_BRAND_KEY);
    if (!activeBrandStr) {
      console.log('[Brand Storage] No active brand found');
      return null;
    }

    // Handle legacy format (just string ID)
    try {
      const parsed = JSON.parse(activeBrandStr);
      if (typeof parsed === 'string') {
        // Legacy format - just ID
        console.log(
          '[Brand Storage] Legacy active brand format detected:',
          parsed
        );
        return { id: parsed, name: '' };
      }
      // New format - object with id and name
      console.log('[Brand Storage] Active brand loaded:', parsed);
      return parsed as ActiveBrandStorage;
    } catch {
      // If JSON parse fails, treat as legacy string format
      console.log(
        '[Brand Storage] Legacy active brand format (raw string):',
        activeBrandStr
      );
      return { id: activeBrandStr, name: '' };
    }
  } catch (error) {
    console.error('[Brand Storage] Failed to load active brand:', error);
    return null;
  }
}

/**
 * Check if a form draft exists
 *
 * @returns true if a draft exists
 */
export function hasFormDraft(): boolean {
  try {
    return localStorage.getItem(FORM_DRAFT_KEY) !== null;
  } catch (error) {
    return false;
  }
}

/**
 * Get form draft age in milliseconds
 *
 * @returns Age in milliseconds or null if no draft exists
 */
export function getFormDraftAge(): number | null {
  try {
    const draft = loadFormDraft();
    if (!draft) return null;
    return Date.now() - draft.timestamp;
  } catch (error) {
    return null;
  }
}

/**
 * Format draft age for display
 *
 * @param ageMs - Age in milliseconds
 * @returns Formatted age string
 */
export function formatDraftAge(ageMs: number): string {
  const minutes = Math.floor(ageMs / (60 * 1000));
  const hours = Math.floor(ageMs / (60 * 60 * 1000));
  const days = Math.floor(ageMs / (24 * 60 * 60 * 1000));

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'just now';
}
