/**
 * Toast Notification Utility
 * Wrapper around sonner for consistent notification styling
 *
 * Configuration:
 * - Position: top-center
 * - Auto-dismiss: 3 seconds
 * - Animations: fade-in and fade-out
 */

import { toast } from 'sonner';

// Default duration for auto-dismiss (3 seconds as per requirements)
const DEFAULT_DURATION = 3000;

/**
 * Show success toast notification
 * @param message - The success message to display
 */
export function showSuccessToast(message: string): void {
  toast.success(message, {
    duration: DEFAULT_DURATION,
  });
}

/**
 * Show error toast notification
 * @param message - The error message to display
 */
export function showErrorToast(message: string): void {
  toast.error(message, {
    duration: DEFAULT_DURATION,
  });
}

/**
 * Legacy showToast object for backward compatibility
 */
export const showToast = {
  success: (message: string) => {
    showSuccessToast(message);
  },

  error: (message: string) => {
    showErrorToast(message);
  },

  warning: (message: string) => {
    toast.warning(message, {
      duration: DEFAULT_DURATION,
    });
  },

  info: (message: string) => {
    toast.info(message, {
      duration: DEFAULT_DURATION,
    });
  },

  loading: (message: string) => {
    return toast.loading(message);
  },

  dismiss: (toastId?: string | number) => {
    if (toastId) {
      toast.dismiss(toastId);
    } else {
      toast.dismiss();
    }
  },

  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    }
  ) => {
    return toast.promise(promise, messages);
  },
};

export default showToast;
