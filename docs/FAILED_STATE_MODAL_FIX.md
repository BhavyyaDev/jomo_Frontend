# Failed State Modal Display Fix

## Problem

When a job failed during the enhancement workflow, the frontend showed the **Queued Modal** instead of the **Processing Modal with failed state**. This happened when:

1. User selected an image from pending state
2. Clicked the "Enhance" button
3. The enhancement job failed quickly
4. Frontend showed Queued Modal instead of showing the failed state in Processing Modal

## Root Cause

### Issue 1: Incorrect Status Assignment on Failure

In the polling logic, when a job failed during enhancement mode:

```typescript
// BEFORE - INCORRECT
if (workflowModeRef.current === 'enhancement') {
  setCurrentJobStatus('pending'); // ❌ Wrong! Should indicate failure
  setShowProcessingModal(true);
  setShowQueuedModal(false);
}
```

The code set `currentJobStatus` to `'pending'` instead of properly handling the failed state.

### Issue 2: Job Data Not Updated

The polling logic wasn't updating `currentJob` state with the latest job data from the API. This meant:

- `currentJob.status` remained at its old value
- The `isFailed={currentJob.status === 'failed'}` prop wasn't getting the updated status
- ProcessingModal couldn't detect the failure

### Issue 3: Race Condition

When enhance button was clicked:

1. `setShowQueuedModal(true)` was set immediately
2. Polling started
3. If job failed quickly, polling detected it but the queued modal was already showing
4. The modal state changes from polling might not override the initial queued modal state

## Solution

### 1. Fixed Failed Status Handling

Updated the failed status handler to properly set the job status and update currentJob:

```typescript
// AFTER - CORRECT
} else if (job.status === 'failed') {
  console.log('[GALLERY] Job failed');
  stopPolling();

  if (workflowModeRef.current === 'enhancement') {
    // Set status to completed to show the modal (ProcessingModal handles failed display)
    setCurrentJobStatus('completed');
    setShowProcessingModal(true);
    setShowQueuedModal(false);

    // Update the current job to reflect failed status
    setCurrentJob(job);
  } else {
    setShowQueuedModal(false);
    setShowProcessingModal(false);

    // Update the current job to reflect failed status
    setCurrentJob(job);
  }
}
```

**Key changes**:

- Set `currentJobStatus` to `'completed'` (ProcessingModal uses `isFailed` prop to show error state)
- Added `setCurrentJob(job)` to update the job data with failed status
- This ensures `isFailed={currentJob.status === 'failed'}` prop receives the correct value

### 2. Updated All Polling Status Handlers

Ensured all status handlers update `currentJob` state:

**Completed Status**:

```typescript
if (job.status === 'completed') {
  console.log('[GALLERY] Job completed');

  // Update current job with latest data
  setCurrentJob(job);

  // ... rest of logic
}
```

**Pending Status**:

```typescript
} else if (job.status === 'pending') {
  console.log('[GALLERY] Job status is pending');

  // Update current job with latest data
  setCurrentJob(job);
  setCurrentJobStatus('pending');

  // ... rest of logic
}
```

**Queued/Processing Status**:

```typescript
} else if (job.status === 'queued' || job.status === 'processing') {
  // Update current job with latest data
  setCurrentJob(job);

  if (job.status === 'queued') {
    setShowQueuedModal(true);
    setShowProcessingModal(false);
    setCurrentJobStatus('processing');
  } else {
    setShowQueuedModal(false);
    setShowProcessingModal(true);
    setCurrentJobStatus('processing');
  }
}
```

## How It Works Now

### Enhancement Workflow - Success Path

1. User clicks "Enhance" → Queued Modal shows
2. Polling detects "processing" → Processing Modal shows
3. Job completes → Processing Modal shows final result

### Enhancement Workflow - Failure Path

1. User clicks "Enhance" → Queued Modal shows
2. Polling detects "failed" status
3. `setCurrentJob(job)` updates job with failed status
4. `setShowProcessingModal(true)` switches to Processing Modal
5. `setShowQueuedModal(false)` hides Queued Modal
6. ProcessingModal receives `isFailed={true}` and shows error state

## Benefits

1. **Correct Modal Display**: Failed jobs now show in Processing Modal with error state
2. **Consistent State**: `currentJob` is always synchronized with latest API data
3. **Better UX**: Users see appropriate error messages instead of stuck in queued state
4. **No Race Conditions**: Job state updates are properly propagated to modal props

## Testing Recommendations

### Test Case 1: Enhancement Failure

1. Select a pending job with base images
2. Click "Enhance" button
3. Simulate/trigger a job failure (network error, API error, etc.)
4. **Expected**: Processing Modal should show with failed state and error message
5. **Not Expected**: Queued Modal should not remain visible

### Test Case 2: Quick Failure

1. Click enhance on a job that will fail immediately
2. **Expected**: Brief queued modal, then switches to Processing Modal with error
3. **Not Expected**: Stuck on Queued Modal

### Test Case 3: Generation Failure

1. Start a new generation that fails
2. **Expected**: Modals close, gallery updates to show failed card
3. **Not Expected**: Modal stuck open

### Test Case 4: Success Path Still Works

1. Click enhance on a job that will succeed
2. **Expected**: Queued → Processing → Completed flow works normally
3. Verify no regression in success path

## Technical Notes

- ProcessingModal uses `isFailed` prop to determine if it should show error state
- The `jobStatus` prop controls the modal's internal state (processing/pending/completed)
- Setting `currentJobStatus` to `'completed'` allows ProcessingModal to show, while `isFailed={true}` makes it display the error state
- All polling status handlers now update `currentJob` to ensure props are always current
- The fix maintains backward compatibility with existing generation workflow
