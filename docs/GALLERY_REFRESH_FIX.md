# Gallery Page Multiple Requests Fix

## Problem

The Gallery Page was making multiple unnecessary API requests when the refresh button was clicked or when auto-refresh was active. This was causing performance issues and excessive server load.

## Root Cause

The issue was caused by circular dependency problems in React's `useEffect` hooks:

1. **`loadGalleryItems` function was in dependency arrays**: The function was created with `useCallback` and depended on `filters` and other state variables. When included in `useEffect` dependency arrays, it caused the effects to re-run whenever the function reference changed.

2. **Cascading re-renders**:
   - Initial load `useEffect` depended on `[filters, loadGalleryItems]`
   - Auto-refresh `useEffect` depended on `[hasRecentProcessingItems, loadGalleryItems]`
   - Every time `loadGalleryItems` changed (due to state updates), both effects would re-run
   - This created a loop of unnecessary API calls

## Solution

Implemented a **ref-based approach** to break the circular dependency:

### Changes Made

1. **Created a ref to store the latest `loadGalleryItems` function**:

   ```typescript
   const loadGalleryItemsRef = useRef(loadGalleryItems);
   useEffect(() => {
     loadGalleryItemsRef.current = loadGalleryItems;
   }, [loadGalleryItems]);
   ```

2. **Updated initial load effect** to only depend on `filters`:

   ```typescript
   useEffect(() => {
     loadGalleryItems(1, true);
     // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [filters]); // Only depend on filters, not loadGalleryItems
   ```

3. **Updated auto-refresh effect** to use the ref and only depend on `hasRecentProcessingItems`:
   ```typescript
   useEffect(() => {
     if (hasRecentProcessingItems) {
       autoRefreshInterval.current = setInterval(() => {
         // Use the ref to avoid dependency issues
         loadGalleryItemsRef.current(1, true, false);
       }, 30000);
     }
     // ...cleanup
     // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [hasRecentProcessingItems]); // Only depend on the boolean flag
   ```

## Benefits

1. **Reduced API calls**: Effects only run when their actual dependencies change (filters or processing status)
2. **Better performance**: No more cascading re-renders
3. **Predictable behavior**: Refresh button and auto-refresh work as intended without side effects
4. **Maintained functionality**: All features continue to work correctly

## Testing Recommendations

1. Click the refresh button multiple times - should only make one request per click
2. Let auto-refresh run - should only refresh every 30 seconds when there are recent processing items
3. Change filters - should trigger a single refresh
4. Delete/retry items - should trigger appropriate refreshes without loops

## Technical Notes

- Used `eslint-disable-next-line react-hooks/exhaustive-deps` comments to explicitly acknowledge the intentional dependency omissions
- The ref pattern ensures we always call the latest version of `loadGalleryItems` without triggering effect re-runs
- This is a common React pattern for breaking circular dependencies in hooks
