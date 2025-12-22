# Subscription Cancellation Update

## Summary
Updated the subscription cancellation flow to match the new API behavior where subscriptions can **only be cancelled at the end of the billing cycle** (cancel_at_cycle_end: true).

## Changes Made

### 1. API Integration (`src/types/subscription.ts`)
- **Updated `CancelRequest` interface**: Removed `immediately` parameter
  ```typescript
  export interface CancelRequest {
    reason?: string;  // Only reason is optional now
  }
  ```

- **Updated `CancelResponse` interface**: Simplified response structure
  ```typescript
  export interface CancelResponse {
    success: boolean;
    message: string;
    subscription: {
      _id: string;
      status: string;
      cancelAtPeriodEnd: boolean;
      accessUntil: string;
      cancellationReason?: string;
    };
  }
  ```

### 2. Service Hook (`src/hooks/useSubscriptionService.ts`)
- **Updated `cancelSubscription` function**: Removed `immediately` parameter
  ```typescript
  cancelSubscription: (reason?: string) => Promise<CancelResponse>
  ```
- Added comment noting that cancellation always happens at cycle end

### 3. UI Components

#### ManageSubscription (`src/components/ManageSubscription.tsx`)
- Updated button text from "Cancel Subscription" to "Cancel at Period End"
- Added tooltip explaining the cancellation behavior
- Button remains disabled if already scheduled for cancellation

#### SubscriptionManagement (`src/components/SubscriptionManagement.tsx`)
- Updated button text from "Cancel Subscription" to "Cancel at Period End"
- Added tooltip for better UX
- Maintains the same visual styling

#### CancelSubscriptionModal (`src/components/CancelSubscriptionModal.tsx`)
- **Removed**: Cancellation type selection (immediate vs period end)
- **Simplified UI**: Now shows only one clear message about period-end cancellation
- **Updated messaging**: 
  - Clear information box explaining cancellation happens at period end
  - "What happens next" section listing post-cancellation effects
  - Removed confusing immediate cancellation option
- **Updated function signature**: `onConfirm: (reason?: string) => Promise<CancelResponse>`

### 4. Page Integration (`src/pages/SubscriptionPage.tsx`)
- Updated `handleCancelConfirm` to match new signature
- Removed `immediately` parameter from function call

## API Behavior

The backend API now:
- Always sets `cancel_at_cycle_end: true` when cancelling
- Returns `cancelAtPeriodEnd: true` in the subscription object
- Provides `accessUntil` date (same as `currentPeriodEnd`)
- Allows optional `reason` for cancellation tracking

## User Experience

Users will now:
1. Click "Cancel at Period End" button
2. See a clear modal explaining:
   - Cancellation will happen on the period end date
   - They retain full access until then
   - No refund will be issued
   - What happens after the period ends
3. Optionally provide a reason for cancellation
4. Confirm the cancellation
5. See a success message with the exact date their subscription ends

## Benefits

- **Clearer UX**: No confusion about immediate vs period-end cancellation
- **Better retention**: Users keep access until period end, reducing churn
- **Consistent behavior**: Matches Razorpay's recommended cancellation flow
- **Simpler code**: Removed unnecessary branching logic for cancellation types
