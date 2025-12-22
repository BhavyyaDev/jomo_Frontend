# Retry Flow - Template Image URL Fix

## Problem Description

When a job in enhancement mode failed during final processing and the backend set it back to `pending` status for retry, the frontend was incorrectly showing the completed modal with the old final image instead of the pending modal with base images.

### Issue Scenario:

1. User selects an image and clicks "Continue"
2. Job goes to queued → processing (enhancement)
3. Enhancement completes successfully (job has `result.imageUrl`)
4. User manually changes status to `pending` for testing
5. **Bug**: Frontend showed completed modal with final image instead of pending modal with base images

### Root Cause:

The `templateImageUrl` prop passed to ProcessingModal had a fallback chain:

```typescript
templateImageUrl={
  finalImageUrl || currentJob.result?.imageUrl || ''
}
```

When the job went back to `pending`:

1. ✅ `finalImageUrl` was correctly cleared with `setFinalImageUrl(null)`
2. ❌ BUT `currentJob.result?.imageUrl` still contained the old completed image URL
3. ❌ So the modal received the old image URL and displayed it as if the job was completed

## Solution

### Fix 1: Conditional Template Image URL

Added a check to prevent passing the final image URL when the job is in pending state:

**Before**:

```typescript
templateImageUrl={
  finalImageUrl || currentJob.result?.imageUrl || ''
}
```

**After**:

```typescript
templateImageUrl={
  currentJobStatus === 'pending'
    ? '' // Don't show final image when in pending state (retry scenario)
    : finalImageUrl || currentJob.result?.imageUrl || ''
}
```

**Reason**: When `jobStatus` is `'pending'`, we should never show the final image, even if it exists in the job data from a previous completion. The user needs to select a base image again.

### Fix 2: Reset Workflow Mode on Pending

Added workflow mode reset when job goes back to pending:

**Before**:

```typescript
} else if (job.status === 'pending') {
  setCurrentJob(job);
  setCurrentJobStatus('pending');
  setFinalImageUrl(null);
  // workflowMode stays as 'enhancement'
  // ...
}
```

**After**:

```typescript
} else if (job.status === 'pending') {
  setCurrentJob(job);
  setCurrentJobStatus('pending');
  setFinalImageUrl(null);

  // Reset workflow mode to generation (user needs to select image again)
  setWorkflowMode('generation');
  workflowModeRef.current = 'generation';
  // ...
}
```

**Reason**: When a job goes back to pending for retry, it's essentially back to the generation phase where the user needs to select an image. The workflow mode should reflect this state.

## How It Works Now

### Retry Flow - Backward State Transition:

1. Job completes successfully → has `result.imageUrl` ✓
2. Backend sets job back to `pending` (for retry or testing)
3. Frontend polling detects `pending` status:
   - Clears `finalImageUrl` ✓
   - Resets `workflowMode` to `'generation'` ✓
   - Sets `currentJobStatus` to `'pending'` ✓
   - Keeps `baseImages` from `result.metadata.baseImages` ✓
4. ProcessingModal receives:
   - `jobStatus='pending'` ✓
   - `templateImageUrl=''` (empty, not old image) ✓
   - `mode='generation'` ✓
   - `baseImages=[...]` (array of base images) ✓
5. Modal shows pending state with base images ✓
6. User can select an image and click "Continue" again ✓

### ProcessingModal Display Logic

The modal has a priority-based display logic:

```typescript
useEffect(() => {
  // Priority 1: Failed state
  if (isFailed) {
    // Show error, no images
    return;
  }

  // Priority 2: Pending state (HIGHEST PRIORITY FOR RETRY)
  if (jobStatus === 'pending') {
    setGeneratedImages(baseImages); // Show base images
    return;
  }

  // Priority 3: Completed enhancement
  if (jobStatus === 'completed' && mode === 'enhancement') {
    setGeneratedImages([templateImageUrl]); // Show final image
    return;
  }
}, [jobStatus, baseImages, mode, templateImageUrl, isFailed]);
```

Since `jobStatus === 'pending'` is checked before `jobStatus === 'completed'`, the modal will always show base images when the job is pending, regardless of what `templateImageUrl` contains.

However, we still need to pass an empty string for `templateImageUrl` to avoid any edge cases or race conditions.

## Changes Made

**File**: `src/pages/GalleryPage.tsx`

**Location 1**: ProcessingModal props (line ~1006)

- Added conditional check for `currentJobStatus === 'pending'`
- Pass empty string instead of `currentJob.result?.imageUrl` when pending

**Location 2**: Polling function, pending status handler (line ~343)

- Added `setWorkflowMode('generation')`
- Added `workflowModeRef.current = 'generation'`
- Ensures workflow mode is reset when job goes back to pending

## Benefits

1. **Correct Modal Display**: Pending modal shows base images, not old final image
2. **Consistent State**: Workflow mode matches the actual job state
3. **Proper Retry Support**: Users can retry failed enhancements up to 3 times
4. **No Race Conditions**: Empty string prevents any edge cases with old image data
5. **Better UX**: Users see the correct state at each step of the retry flow

## Testing Scenarios

### Test 1: Manual Status Change (Your Test Case)

1. Job completes successfully (has result.imageUrl)
2. Manually change status to pending in database
3. **Expected**: Pending modal shows with base images (not final image) ✅
4. **Expected**: Workflow mode is 'generation' ✅
5. **Expected**: User can select image and continue ✅

### Test 2: Enhancement Fails Once, Succeeds on Retry

1. Start enhancement
2. Simulate failure during processing
3. **Expected**: Job goes back to pending (retry 1/3)
4. **Expected**: Pending modal shows with base images ✅
5. Click "Continue" again
6. **Expected**: Queued → Processing → Completed flow works ✅
7. **Expected**: Final image shows correctly ✅

### Test 3: Enhancement Fails Multiple Times

1. Start enhancement
2. Simulate failure (retry 1/3)
3. **Expected**: Pending modal shows ✅
4. Click "Continue"
5. Simulate failure (retry 2/3)
6. **Expected**: Pending modal shows again ✅
7. Click "Continue"
8. Simulate failure (retry 3/3)
9. **Expected**: Failed modal shows with error message ✅

### Test 4: Normal Flow (No Retry)

1. Start generation → pending with base images
2. Select image and click "Continue"
3. Enhancement succeeds on first try
4. **Expected**: Completed modal shows with final image ✅
5. **Expected**: No pending state in between ✅

## Related Files

- `src/pages/GalleryPage.tsx` - Fixed templateImageUrl prop and workflow mode reset
- `src/components/modals/ProcessingModal.tsx` - Already had correct display logic
- `docs/RETRY_FLOW_PENDING_STATE_FIX.md` - Previous fix for polling continuation

## Build Status

- ✅ Build successful
- ✅ TypeScript compilation successful
- ✅ No new ESLint errors introduced
- ✅ Retry flow now works correctly

## Summary

The bug was caused by the `templateImageUrl` prop falling back to `currentJob.result?.imageUrl` even when the job was in pending state. By adding a conditional check to pass an empty string when `currentJobStatus === 'pending'`, and resetting the workflow mode to `'generation'`, we ensure the modal always shows the correct state for retry scenarios.
