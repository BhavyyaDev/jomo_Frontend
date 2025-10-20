/**
 * Example Usage of Subscription Error Handling
 * 
 * This file demonstrates how to use the subscription error handling utilities
 * in different scenarios throughout the application.
 */

import { useNavigate } from 'react-router-dom';
import { subscriptionService } from '../services/subscriptionService';
import { handleSubscriptionError, getErrorMessage } from './subscriptionErrors';

/**
 * Example 1: Using error handler in a component
 */
export function ExampleComponent() {
  const navigate = useNavigate();

  const handleSubscribe = async (planId: string) => {
    try {
      // Set up error handlers before making API calls
      subscriptionService.setErrorHandlers({
        onNavigate: (path) => navigate(path),
        onNotify: (message, type) => {
          // Replace with your toast library
          console.log(`[${type.toUpperCase()}] ${message}`);
        },
      });

      // Make the API call - errors are automatically handled
      const result = await subscriptionService.createSubscription('token', planId);
      
      // Handle success
      console.log('Subscription created:', result);
    } catch (error) {
      // Error has already been handled (notification shown, navigation performed)
      // You can add additional error handling here if needed
      console.error('Subscription failed:', getErrorMessage(error));
    }
  };

  return null; // Component JSX
}

/**
 * Example 2: Using error handler with custom notification
 */
export function ExampleWithCustomNotification() {
  const navigate = useNavigate();

  const fetchSubscription = async () => {
    try {
      subscriptionService.setErrorHandlers({
        onNavigate: (path) => navigate(path),
        onNotify: (message, type) => {
          // Custom notification logic
          if (type === 'error') {
            // Show error modal or toast
            alert(`Error: ${message}`);
          } else if (type === 'warning') {
            // Show warning notification
            console.warn(message);
          } else {
            // Show info notification
            console.info(message);
          }
        },
      });

      const subscription = await subscriptionService.getCurrentSubscription('token');
      return subscription;
    } catch (error) {
      // Error already handled
      return null;
    }
  };

  return null; // Component JSX
}

/**
 * Example 3: Using error handler without automatic navigation
 */
export function ExampleWithoutAutoNavigation() {
  const handleError = async () => {
    try {
      subscriptionService.setErrorHandlers({
        // Don't provide onNavigate to prevent automatic navigation
        onNotify: (message, type) => {
          console.log(`[${type}] ${message}`);
        },
      });

      await subscriptionService.cancelSubscription('token', {
        immediately: true,
        reason: 'User requested',
      });
    } catch (error: any) {
      // Check if error suggests navigation
      if (error.shouldRedirect) {
        console.log(`Error suggests navigating to: ${error.shouldRedirect}`);
        // Handle navigation manually
      }
    }
  };

  return null; // Component JSX
}

/**
 * Example 4: Using error handler with the useSubscriptionService hook
 * This is the recommended approach as it automatically sets up error handlers
 */
export function ExampleWithHook() {
  // The hook automatically sets up error handlers with navigation and notifications
  // No need to manually configure error handlers
  
  // Just use the hook methods directly
  // const { getCurrentSubscription, createSubscription } = useSubscriptionService();
  
  // Errors are automatically handled with proper navigation and notifications
  
  return null; // Component JSX
}

/**
 * Example 5: Extracting error messages for display
 */
export function ExampleErrorMessageExtraction() {
  const displayError = (error: any) => {
    const message = getErrorMessage(error);
    console.log('User-friendly error message:', message);
    
    // Display in UI
    // setErrorMessage(message);
  };

  return null; // Component JSX
}

/**
 * Example 6: Handling specific error types
 */
export function ExampleSpecificErrorHandling() {
  const handleUpgrade = async (newPlanId: string) => {
    try {
      subscriptionService.setErrorHandlers({
        onNavigate: (path) => {
          console.log(`Navigating to: ${path}`);
        },
        onNotify: (message, type) => {
          console.log(`[${type}] ${message}`);
        },
      });

      await subscriptionService.upgradeSubscription('token', {
        newPlanId,
        immediate: true,
      });
    } catch (error: any) {
      // Check specific error status codes
      if (error.status === 401) {
        console.log('User needs to log in again');
      } else if (error.status === 409) {
        console.log('Conflict with existing subscription');
      } else if (error.status === 400) {
        console.log('Invalid request:', error.message);
      }
    }
  };

  return null; // Component JSX
}
