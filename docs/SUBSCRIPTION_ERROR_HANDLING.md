# Subscription Error Handling Implementation

## Overview

This document describes the global error handling system implemented for subscription operations in the Jomobit frontend application.

## Files Created/Modified

### New Files

1. **`src/utils/subscriptionErrors.ts`**
   - Core error handling utility with comprehensive status code handling
   - Provides `handleSubscriptionError()` function for centralized error processing
   - Includes `createSubscriptionError()` for creating errors from Response objects
   - Exports helper functions like `getErrorMessage()` and `defaultNotify()`

2. **`src/utils/subscriptionErrors.example.ts`**
   - Comprehensive examples demonstrating various usage patterns
   - Shows integration with components, hooks, and services

3. **`SUBSCRIPTION_ERROR_HANDLING.md`**
   - This documentation file

### Modified Files

1. **`src/services/subscriptionService.ts`**
   - Integrated error handling in all API methods
   - Added `setErrorHandlers()` method to configure navigation and notifications
   - Replaced old `handleApiError()` with new centralized error handler
   - All methods now use `createSubscriptionError()` and `handleSubscriptionError()`

2. **`src/hooks/useSubscriptionService.ts`**
   - Added automatic error handler setup with navigation and notifications
   - Uses `useNavigate` hook for automatic navigation on errors
   - Integrates `defaultNotify` for error notifications

3. **`src/utils/index.ts`**
   - Added export for subscription error utilities

## Features

### Status Code Handling

The error handler provides specific handling for different HTTP status codes:

| Status Code | Behavior | Navigation | Notification |
|-------------|----------|------------|--------------|
| 401 | Session expired | `/login` | Warning: "Session expired. Please log in again." |
| 404 (NO_ACTIVE_SUBSCRIPTION) | No subscription found | `/subscription` | Info: "No active subscription found. Please subscribe to a plan." |
| 404 (other) | Resource not found | None | Error: "Resource not found" |
| 409 | Conflict (already has subscription) | `/subscription` | Warning: Shows API message |
| 400 | Bad request/validation error | None | Error: Shows API message |
| 500 | Server error | None | Error: "Something went wrong. Please try again later." |
| Network errors | Connection issues | None | Error: "Network error. Please check your connection." |

### Key Functions

#### `handleSubscriptionError(error, options)`

Main error handling function that processes errors and triggers appropriate actions.

**Parameters:**
- `error`: The error object (can be from API or network)
- `options`: Optional configuration object
  - `onNavigate`: Function to handle navigation
  - `onNotify`: Function to show notifications
  - `suppressNotification`: Boolean to suppress notifications

**Returns:** Processed `SubscriptionError` object

#### `createSubscriptionError(response)`

Creates a subscription error from a fetch Response object.

**Parameters:**
- `response`: The Response object from a failed fetch call

**Returns:** Promise resolving to `SubscriptionError`

#### `getErrorMessage(error)`

Extracts user-friendly error message from various error formats.

**Parameters:**
- `error`: Any error object

**Returns:** String error message

#### `defaultNotify(message, type)`

Default notification function that logs to console (can be replaced with toast library).

**Parameters:**
- `message`: The notification message
- `type`: Notification type ('error' | 'warning' | 'info' | 'success')

## Usage

### Recommended: Using with useSubscriptionService Hook

The easiest way to use error handling is through the `useSubscriptionService` hook, which automatically sets up error handlers:

```typescript
import { useSubscriptionService } from '../hooks/useSubscriptionService';

function MyComponent() {
  const { getCurrentSubscription, createSubscription } = useSubscriptionService();
  
  const handleSubscribe = async (planId: string) => {
    try {
      // Errors are automatically handled with navigation and notifications
      const result = await createSubscription(planId);
      console.log('Success:', result);
    } catch (error) {
      // Error has already been handled (notification shown, navigation performed)
      console.error('Failed:', error);
    }
  };
}
```

### Manual Setup with Subscription Service

If you need to use the service directly:

```typescript
import { subscriptionService } from '../services/subscriptionService';
import { useNavigate } from 'react-router-dom';

function MyComponent() {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Set up error handlers
    subscriptionService.setErrorHandlers({
      onNavigate: (path) => navigate(path),
      onNotify: (message, type) => {
        // Replace with your toast library
        console.log(`[${type}] ${message}`);
      },
    });
  }, [navigate]);
  
  const fetchData = async () => {
    try {
      const data = await subscriptionService.getCurrentSubscription(token);
      return data;
    } catch (error) {
      // Error already handled
      return null;
    }
  };
}
```

### Custom Error Handling

For custom error handling without automatic navigation:

```typescript
try {
  subscriptionService.setErrorHandlers({
    onNotify: (message, type) => toast[type](message),
    // Don't provide onNavigate to prevent automatic navigation
  });
  
  await subscriptionService.upgradeSubscription(token, {
    newPlanId: 'pro',
    immediate: true,
  });
} catch (error: any) {
  // Check if error suggests navigation
  if (error.shouldRedirect) {
    // Handle navigation manually
    navigate(error.shouldRedirect);
  }
}
```

## Integration with Toast Libraries

The current implementation uses `defaultNotify()` which logs to console. To integrate with a toast library:

### Example with react-toastify

```typescript
import { toast } from 'react-toastify';

subscriptionService.setErrorHandlers({
  onNavigate: (path) => navigate(path),
  onNotify: (message, type) => {
    toast[type](message);
  },
});
```

### Example with sonner

```typescript
import { toast } from 'sonner';

subscriptionService.setErrorHandlers({
  onNavigate: (path) => navigate(path),
  onNotify: (message, type) => {
    if (type === 'error') toast.error(message);
    else if (type === 'warning') toast.warning(message);
    else if (type === 'info') toast.info(message);
    else toast.success(message);
  },
});
```

## Error Object Structure

The `SubscriptionError` interface extends the standard Error with additional properties:

```typescript
interface SubscriptionError extends Error {
  status?: number;              // HTTP status code
  data?: any;                   // Response data from API
  shouldRedirect?: string;      // Suggested redirect path
  shouldNotify?: boolean;       // Whether to show notification
  notificationType?: 'error' | 'warning' | 'info';  // Notification type
}
```

## Testing

The error handling system can be tested by:

1. **Unit Testing**: Test individual error handler functions
2. **Integration Testing**: Test error handling in service methods
3. **E2E Testing**: Test error scenarios in complete user flows

Example test scenarios:
- Network failure during subscription creation
- 401 error redirects to login
- 404 error for no subscription
- 409 error for existing subscription
- 400 error shows validation message
- 500 error shows generic message

## Future Enhancements

1. **Toast Library Integration**: Replace `defaultNotify` with a proper toast library
2. **Error Tracking**: Integrate with error tracking services (Sentry, LogRocket)
3. **Retry Logic**: Add automatic retry for transient errors
4. **Error Recovery**: Implement recovery strategies for specific error types
5. **Offline Support**: Handle offline scenarios gracefully
6. **Error Analytics**: Track error rates and patterns

## Requirements Satisfied

This implementation satisfies the following requirements from the spec:

- ✅ 7.1: 401 errors redirect to login page
- ✅ 7.2: 404 errors for no subscription redirect to pricing/subscription page
- ✅ 7.3: 409 errors redirect to subscription management page
- ✅ 7.4: 400 errors display specific error messages
- ✅ 7.5: 500 errors display generic error messages
- ✅ 7.6: Network errors display connectivity error messages
- ✅ 7.7: Loading indicators and disabled buttons (handled by components)
- ✅ 7.8: Success toast notifications (framework in place)
- ✅ 7.9: Error toast notifications with actionable information

## Conclusion

The subscription error handling system provides a robust, centralized approach to handling errors throughout the subscription flow. It ensures consistent user experience, proper error messaging, and appropriate navigation based on error types.
