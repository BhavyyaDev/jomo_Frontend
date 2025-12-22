# AI Suggestions Cache Optimization

## Problem

The brand creation flow was making 20+ duplicate API requests to the AI suggestions backend, causing:

- Excessive API credit consumption
- Poor user experience (slow loading)
- Unnecessary server load

## Solution

Implemented a multi-layer optimization strategy:

### 1. **Memory Cache** (Fastest)

- In-memory Map for instant access during current session
- No I/O overhead
- Cleared on page refresh

### 2. **LocalStorage Cache** (Persistent)

- Survives page refreshes and browser restarts
- 24-hour cache duration
- Automatic cleanup of expired entries

### 3. **Request Deduplication**

- Prevents multiple simultaneous requests for the same data
- If a request is in-flight, subsequent calls wait for the same promise
- Eliminates race conditions

### 4. **React Re-render Protection**

- `useRef` to track fetched data and prevent duplicate fetches
- Component unmount cleanup to prevent state updates on unmounted components
- Removed unstable dependencies from `useEffect` (callApi)
- Each component fetches data only once per unique parameter combination

## Cache Duration

- **24 hours** for all suggestions
- Rationale: AI suggestions don't change frequently, and users typically complete brand creation in one session

## Cached Endpoints

- ✅ Business name suggestions
- ✅ Tagline suggestions
- ✅ Color palette suggestions
- ✅ Font pair suggestions
- ✅ Product/service suggestions

## Benefits

- **Before**: 20+ API calls per brand creation (due to re-renders)
- **After**: 5-6 API calls total (one per unique suggestion type)
- **Savings**: ~70-80% reduction in API calls
- **User Experience**: Instant loading on revisits
- **No Re-render Issues**: Components won't refetch on every render

## Technical Implementation

### Component-Level Protection

Each step component now uses:

```typescript
const fetchedRef = useRef<string | null>(null);
const isMountedRef = useRef(true);

useEffect(() => {
  // Prevent duplicate fetches
  if (fetchedRef.current === cacheKey) return;

  fetchedRef.current = cacheKey;
  // ... fetch logic

  return () => {
    isMountedRef.current = false; // Cleanup
  };
}, [dependencies]); // callApi removed from deps
```

This ensures:

- ✅ Only one fetch per unique parameter combination
- ✅ No refetch on component re-renders
- ✅ Proper cleanup on unmount
- ✅ No memory leaks

## Development Tools

Clear cache during development:

```javascript
// In browser console:
window.devTools.clearSuggestionCache(); // Clear all cached suggestions
window.devTools.clearExpiredCache(); // Clear only expired entries
```

## Cache Keys

Cache keys are generated from:

- Endpoint name (e.g., 'business-names')
- Request parameters (e.g., niche, businessName)

Example: `business-names|niche:tech`

## Automatic Cleanup

- Expired entries are cleared on app load
- Memory cache is cleared on page refresh
- LocalStorage persists across sessions

## Monitoring

Check console for cache activity:

- `[Cache HIT - Memory]` - Served from memory
- `[Cache HIT - Storage]` - Served from localStorage
- `[Cache MISS]` - New API request made
- `[Dedupe]` - Reusing in-flight request
