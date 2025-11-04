# 🧪 Testing Checklist - API Optimization

## Before Testing

1. Open browser DevTools (F12)
2. Go to Network tab
3. Filter by "suggestions" or your API domain
4. Open Console tab to see cache logs

## Test Scenarios

### ✅ Scenario 1: First Time Brand Creation

**Expected Behavior:**

- 5-6 API requests total (one per suggestion type)
- Console shows `[Cache MISS]` for each
- Console shows `[Cache SET]` after each request
- No duplicate requests

**Steps:**

1. Navigate to `/brands/new`
2. Select a niche (e.g., "tech")
3. Go through each step
4. Check Network tab - should see ~5-6 requests total

### ✅ Scenario 2: Navigate Back and Forward

**Expected Behavior:**

- Zero new API requests
- Console shows `[Cache HIT - Memory]`
- Instant loading (no skeleton)

**Steps:**

1. Complete Scenario 1
2. Click "Back" button
3. Click "Next" button
4. Check Network tab - should see 0 new requests

### ✅ Scenario 3: Page Refresh

**Expected Behavior:**

- Zero new API requests
- Console shows `[Cache HIT - Storage]`
- Data loads from localStorage

**Steps:**

1. Complete Scenario 1
2. Refresh the page (F5)
3. Navigate to same step
4. Check Network tab - should see 0 new requests

### ✅ Scenario 4: Different Niche

**Expected Behavior:**

- New API requests only for niche-dependent suggestions
- Font pairs still cached (not niche-dependent)

**Steps:**

1. Complete Scenario 1 with "tech" niche
2. Start new brand with "food" niche
3. Check Network tab - should see requests for business-names, taglines, colors, products
4. Font pairs should be cached (no request)

### ✅ Scenario 5: Multiple Simultaneous Renders

**Expected Behavior:**

- Only one API request per suggestion type
- Console shows `[Dedupe]` messages
- No duplicate requests even with fast navigation

**Steps:**

1. Clear cache: `window.devTools.clearSuggestionCache()`
2. Navigate quickly through steps (click Next rapidly)
3. Check Network tab - should see only 1 request per type

### ✅ Scenario 6: Cache Expiration (24 hours later)

**Expected Behavior:**

- New API requests after 24 hours
- Old cache entries cleared

**Steps:**

1. Complete Scenario 1
2. Wait 24 hours (or manually adjust localStorage timestamp)
3. Refresh page
4. Check Network tab - should see new requests

### ✅ Scenario 7: Clear Cache

**Expected Behavior:**

- Cache cleared successfully
- Next navigation fetches fresh data

**Steps:**

1. Complete Scenario 1
2. Run: `window.devTools.clearSuggestionCache()`
3. Navigate to any step
4. Check Network tab - should see new requests

## Console Logs to Watch For

### Good Signs ✅

```
[Cache HIT - Memory] business-names {niche: "tech"}
[Cache HIT - Storage] taglines {niche: "tech", businessName: "TechCo"}
[Cache SET] color-palettes {niche: "tech"}
[Dedupe] Reusing in-flight request for font-pairs
```

### Bad Signs ❌

```
Multiple requests to same endpoint with same params
No cache logs appearing
[Cache MISS] for same data repeatedly
```

## Network Tab Verification

### Before Optimization ❌

```
business-names (tech) - 200 OK
business-names (tech) - 200 OK
business-names (tech) - 200 OK
business-names (tech) - 200 OK
... (20+ total requests)
```

### After Optimization ✅

```
business-names (tech) - 200 OK
taglines (tech, TechCo) - 200 OK
color-palettes (tech) - 200 OK
font-pairs - 200 OK
products (tech) - 200 OK
(5-6 total requests)
```

## Performance Metrics

### Measure These:

1. **Total API Requests**: Should be 5-6 per brand creation
2. **Cache Hit Rate**: Should be >90% on revisits
3. **Loading Time**: Should be <100ms on cache hits
4. **Network Transfer**: Should be minimal on cached data

### How to Measure:

```javascript
// In console after testing
performance
  .getEntriesByType('resource')
  .filter(r => r.name.includes('suggestions')).length;
// Should be 5-6 for first visit, 0 for revisits
```

## Edge Cases to Test

### ✅ Offline Mode

1. Complete brand creation
2. Go offline (DevTools > Network > Offline)
3. Navigate through steps
4. Should work with cached data

### ✅ LocalStorage Full

1. Fill localStorage to capacity
2. Create brand
3. Should still work (memory cache fallback)

### ✅ Rapid Component Mount/Unmount

1. Quickly navigate between steps
2. Should not cause memory leaks
3. Check for console errors

## Success Criteria

✅ **API Calls**: 5-6 per brand creation (down from 20+)
✅ **Cache Hits**: >90% on revisits
✅ **No Duplicates**: Zero duplicate requests
✅ **No Errors**: No console errors
✅ **Fast Loading**: <100ms on cache hits
✅ **Persistent**: Works after page refresh

## Troubleshooting

### If seeing duplicate requests:

1. Check console for cache logs
2. Verify `fetchedRef` is working
3. Check useEffect dependencies
4. Look for component re-mounting

### If cache not working:

1. Check localStorage permissions
2. Verify cache keys are consistent
3. Check for cache expiration
4. Run `window.devTools.clearSuggestionCache()` and retry

### If seeing errors:

1. Check network connectivity
2. Verify API endpoints are correct
3. Check authentication tokens
4. Look for CORS issues

## Final Verification

Run this in console after testing:

```javascript
// Should show cached entries
Object.keys(localStorage).filter(k => k.startsWith('jomobit_suggestions_'))
  .length;
// Should be 5-6 entries

// Should show dev tools available
window.devTools;
// Should be an object with clearSuggestionCache method
```

---

## 🎯 Expected Results Summary

| Metric                  | Before | After  | Target |
| ----------------------- | ------ | ------ | ------ |
| API Calls (first visit) | 20+    | 5-6    | ✅     |
| API Calls (revisit)     | 20+    | 0      | ✅     |
| Cache Hit Rate          | 0%     | >90%   | ✅     |
| Loading Time (cached)   | 500ms+ | <100ms | ✅     |
| Duplicate Requests      | Yes    | No     | ✅     |

**If all tests pass, optimization is successful!** 🎉
