# Retry Flow - Pending State Fix

## Problem Description

When a job in enhancement mode failed during final processing (after base images were already generated), the backend would set the job back to `pending` status to allow retries (up to 3 attempts). However, the frontend was not properly handling this backward state transition.

### Issue Scenario:

1. User selects an image and clicks "Continue"
2. Job goes to queued → processing (enhancement)
3. Enhancement fails (but base images already exist)
4. Backend sets job back to `pending` for retry
5. **Bug**: Frontend showed completed modal with old final image instead of pending modal

### Root Causes:

1. **Polling Stopped on Pending**: When job reached pending state, polling was stopped, preventing detection of further status changes
2. **Old Image Data Persisted**: `finalImageUrl` state retained the old completed image URL, causing ProcessingModal to show the wrong content
3. **Status Check Order**: The modal logic checked statuses in order but didn't properly clear old data when going backwards

## Solution

### 1. Keep Polling Active on Pending State

**Before**:

```typescript
} else if (job.status === 'pending') {
  // ... set states ...
  setShowProcessingModal(true);
  setShowQueuedModal(false);
  stopPolling(); // ❌ Stops polling - can't detect when user clicks continue
}
```

**After**:

```typescript
} else if (job.status === 'pending') {
  // ... set states ...
  setShowProcessingModal(true);
  setShowQueuedModal(false);

  // Don't stop polling - user might click continue again
  // ✅ Keep polling active to detect status changes
}
```

**Reason**: When a job is in pending state (especially for retry), the user can click "Continue" again, which will change the status to queued/processing. Polling must remain active to detect this.

### 2. Clear Final Image URL on Pending

**Before**:

```typescript
} else if (job.status === 'pending') {
  setCurrentJob(job);
  setCurrentJobStatus('pending');
  // ❌ finalImageUrl still contains old completed image

  if (job.result?.metadata?.baseImages) {
    setBaseImages(imageUrls);
  }
  // ...
}
```

**After**:

```typescript
} else if (job.status === 'pending') {
  setCurrentJob(job);
  setCurrentJobStatus('pending');

  // Clear final image URL when going back to pending (for retry scenarios)
  setFinalImageUrl(null); // ✅ Clear old data

  if (job.result?.metadata?.baseImages) {
    setBaseImages(imageUrls);
  }
  // ...
}
```

**Reason**: When a job goes back to pending for retry, it might still have `result.imageUrl` from a previous completion attempt. Clearing `finalImageUrl` ensures the modal shows the pending state (base images) instead of the old final image.

## How It Works Now

### Retry Flow - Success Path:

1. Job fails during enhancement → Backend sets to `pending` (retry 1/3)
2. Frontend detects `pending` status:
   - Clears `finalImageUrl` ✓
   - Shows ProcessingModal with base images ✓
   - Keeps polling active ✓
3. User clicks "Continue" again
4. Job goes to queued → processing
5. Polling detects status change and updates modal ✓
6. If successful → shows completed modal with final image
7. If fails again → goes back to pending (retry 2/3)

### Retry Flow - Max Retries:

1. Job fails 3 times
2. Backend sets status to `failed`
3. Frontend shows failed modal with error message
4. Credits are released

## ProcessingModal Logic

The ProcessingModal already had correct logic to handle different states:

```typescript
useEffect(() => {
  // Priority 1: Failed state
  if (isFailed) {
    setProgress(100);
    setIsComplete(true);
    // Show error, no images
    return;
  }

  // Priority 2: Pending state
  if (jobStatus === 'pending') {
    setProgress(100);
    setIsComplete(true);
    setGeneratedImages(baseImages); // Show base images
    return;
  }

  // Priority 3: Completed enhancement
  if (jobStatus === 'completed' && mode === 'enhancement') {
    setProgress(100);
    setIsComplete(true);
    setGeneratedImages([templateImageUrl]); // Show final image
    return;
  }
}, [jobStatus, baseImages, mode, templateImageUrl, isFailed]);
```

The key is that `jobStatus` must be correctly set to `'pending'` and `templateImageUrl` must be cleared for this logic to work properly.

## Changes Made

**File**: `src/pages/GalleryPage.tsx`

**Location**: `startPolling` function, pending status handler

**Changes**:

1. Removed `stopPolling()` call from pending status handler
2. Added `setFinalImageUrl(null)` to clear old image data
3. Added comments explaining why polling continues

## Benefits

1. **Proper Retry Support**: Users can retry failed enhancements up to 3 times
2. **Correct Modal Display**: Shows pending modal (with base images) instead of completed modal
3. **Continuous Polling**: Detects when user clicks continue again
4. **Clean State**: Old image data doesn't interfere with retry attempts
5. **Better UX**: Users see the correct state at each step of the retry flow

## Testing Scenarios

### Test 1: Enhancement Fails Once, Succeeds on Retry

1. Start enhancement
2. Simulate failure during processing
3. **Expected**: Pending modal shows with base images
4. Click "Continue" again
5. **Expected**: Queued → Processing → Completed flow works
6. **Expected**: Final image shows correctly

### Test 2: Enhancement Fails Multiple Times

1. Start enhancement
2. Simulate failure (retry 1/3)
3. **Expected**: Pending modal shows
4. Click "Continue"
5. Simulate failure (retry 2/3)
6. **Expected**: Pending modal shows again
7. Click "Continue"
8. Simulate failure (retry 3/3)
9. **Expected**: Failed modal shows with error message

### Test 3: Manual Status Change (Your Test Case)

1. Job completes successfully (has result.imageUrl)
2. Manually change status to pending in database
3. **Expected**: Pending modal shows with base images (not final image)
4. **Expected**: Polling continues (doesn't stop)

## Related Files

- `src/pages/GalleryPage.tsx` - Fixed polling logic
- `src/components/modals/ProcessingModal.tsx` - Already had correct display logic
- Backend retry logic - Handles retry count and status updates

## Build Status

- ✅ Build successful
- ✅ ESLint passing
- ✅ TypeScript compilation successful
- ✅ Retry flow now works correctly
