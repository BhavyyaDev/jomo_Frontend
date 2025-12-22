/**
 * Subscription Error Handling Utility
 * Provides centralized error handling for subscription operations
 *
 * This module provides a comprehensive error handling system for subscription-related
 * operations. It handles different HTTP status codes, provides user-friendly error
 * messages, manages navigation for specific error scenarios, and supports notification
 * integration.
 *
 * @example
 * // Basic usage in a service
 * try {
 *   const response = await fetch('/api/subscriptions/current');
 *   if (!response.ok) {
 *     const error = await createSubscriptionError(response);
 *     throw handleSubscriptionError(error, {
 *       onNavigate: (path) => navigate(path),
 *       onNotify: (msg, type) => toast[type](msg)
 *     });
 *   }
 * } catch (error) {
 *   throw handleSubscriptionError(error);
 * }
 *
 * @example
 * // Usage with the subscription service
 * subscriptionService.setErrorHandlers({
 *   onNavigate: (path) => navigate(path),
 *   onNotify: (message, type) => toast[type](message)
 * });
 *
 * // Now all service methods will automatically handle errors
 * await subscriptionService.getCurrentSubscription(token);
 *
 * Status Code Handling:
 * - 401: Session expired → Redirects to /login
 * - 404: No subscription → Redirects to /subscription (for NO_ACTIVE_SUBSCRIPTION)
 * - 409: Conflict → Redirects to /subscription (already has subscription)
 * - 400: Bad request → Shows validation error message
 * - 500: Server error → Shows generic error message
 * - Network errors: Shows connectivity error message
 */

export interface SubscriptionError extends Error {
  status?: number;
  data?: any;
  shouldRedirect?: string;
  shouldNotify?: boolean;
  notificationType?: 'error' | 'warning' | 'info';
}

export interface ErrorHandlerOptions {
  onNavigate?: (path: string) => void;
  onNotify?: (
    message: string,
    type: 'error' | 'warning' | 'info' | 'success'
  ) => void;
  suppressNotification?: boolean;
}

/**
 * Handle subscription-related errors with status code specific logic
 *
 * @param error - The error object from API call
 * @param options - Optional handlers for navigation and notifications
 * @returns The processed error (for re-throwing if needed)
 */
export function handleSubscriptionError(
  error: any,
  options: ErrorHandlerOptions = {}
): SubscriptionError {
  const { onNavigate, onNotify, suppressNotification = false } = options;

  // If it's already a processed error with status code
  if (error.status) {
    return handleStatusCodeError(
      error,
      onNavigate,
      onNotify,
      suppressNotification
    );
  }

  // Handle network errors
  if (error instanceof Error && error.message.includes('fetch')) {
    const networkError: SubscriptionError = new Error(
      'Network error. Please check your connection.'
    );
    networkError.shouldNotify = true;
    networkError.notificationType = 'error';

    if (!suppressNotification && onNotify) {
      onNotify('Network error. Please check your connection.', 'error');
    }

    return networkError;
  }

  // Handle generic errors
  const genericError: SubscriptionError = new Error(
    error.message || 'An unexpected error occurred'
  );
  genericError.shouldNotify = true;
  genericError.notificationType = 'error';

  if (!suppressNotification && onNotify) {
    onNotify(genericError.message, 'error');
  }

  return genericError;
}

/**
 * Handle errors based on HTTP status codes
 */
function handleStatusCodeError(
  error: SubscriptionError,
  onNavigate?: (path: string) => void,
  onNotify?: (
    message: string,
    type: 'error' | 'warning' | 'info' | 'success'
  ) => void,
  suppressNotification: boolean = false
): SubscriptionError {
  const status = error.status;

  switch (status) {
    case 401:
      // Unauthorized - session expired
      error.message = 'Session expired. Please log in again.';
      error.shouldRedirect = '/login';
      error.shouldNotify = true;
      error.notificationType = 'warning';

      if (!suppressNotification && onNotify) {
        onNotify('Session expired. Please log in again.', 'warning');
      }

      if (onNavigate) {
        onNavigate('/login');
      }
      break;

    case 404:
      // Not found - could be no subscription or resource not found
      if (error.data?.error === 'NO_ACTIVE_SUBSCRIPTION') {
        error.message = 'No active subscription found';
        error.shouldRedirect = '/subscription';
        error.shouldNotify = true;
        error.notificationType = 'info';

        if (!suppressNotification && onNotify) {
          onNotify(
            'No active subscription found. Please subscribe to a plan.',
            'info'
          );
        }

        if (onNavigate) {
          onNavigate('/subscription');
        }
      } else {
        error.message = 'Resource not found';
        error.shouldNotify = true;
        error.notificationType = 'error';

        if (!suppressNotification && onNotify) {
          onNotify('Resource not found', 'error');
        }
      }
      break;

    case 409:
      // Conflict - already has subscription or conflicting state
      error.message =
        error.data?.message || 'You already have an active subscription';
      error.shouldRedirect = '/subscription';
      error.shouldNotify = true;
      error.notificationType = 'warning';

      if (!suppressNotification && onNotify) {
        onNotify(error.message, 'warning');
      }

      if (onNavigate) {
        onNavigate('/subscription');
      }
      break;

    case 400:
      // Bad request - validation error
      error.message =
        error.data?.message || 'Invalid request. Please check your input.';
      error.shouldNotify = true;
      error.notificationType = 'error';

      if (!suppressNotification && onNotify) {
        onNotify(error.message, 'error');
      }
      break;

    case 500:
      // Server error
      error.message =
        'Something went wrong on our end. Please try again later.';
      error.shouldNotify = true;
      error.notificationType = 'error';

      if (!suppressNotification && onNotify) {
        onNotify('Something went wrong. Please try again later.', 'error');
      }
      break;

    default:
      // Other errors
      error.message = error.message || 'An error occurred. Please try again.';
      error.shouldNotify = true;
      error.notificationType = 'error';

      if (!suppressNotification && onNotify) {
        onNotify(error.message, 'error');
      }
  }

  return error;
}

/**
 * Create a subscription error from a Response object
 * This is useful for processing fetch responses
 */
export async function createSubscriptionError(
  response: Response
): Promise<SubscriptionError> {
  let errorMessage = 'An error occurred';
  let errorData: any = null;

  try {
    errorData = await response.json();
    errorMessage = errorData.message || errorData.error || errorMessage;
  } catch {
    // If response is not JSON, use status text
    errorMessage = response.statusText || errorMessage;
  }

  const error: SubscriptionError = new Error(errorMessage);
  error.status = response.status;
  error.data = errorData;

  return error;
}

/**
 * Simple notification function that can be used as a fallback
 * Uses toast notifications for user feedback
 */
export function defaultNotify(
  message: string,
  type: 'error' | 'warning' | 'info' | 'success'
) {
  // Import toast dynamically to avoid circular dependencies
  import('./toast').then(({ showToast }) => {
    showToast[type](message);
  });
}

/**
 * Extract error message from various error formats
 */
export function getErrorMessage(error: any): string {
  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (error?.message) {
    return error.message;
  }

  if (error?.data?.message) {
    return error.data.message;
  }

  if (error?.data?.error) {
    return error.data.error;
  }

  return 'An unexpected error occurred';
}
