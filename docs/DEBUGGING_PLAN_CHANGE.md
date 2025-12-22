# Debugging Plan Change Issue

## What I Fixed

### Issue
When clicking "Change Plan" from PricingPlans, the `onPlanSelect` callback was being called but the modal wasn't opening properly because of a data format mismatch.

### Root Cause
The API returns plans in this format:
```javascript
{
  _id: "68e9927e4577fc85bd4258da",
  name: "Pro Monthly",
  planId: "pro_monthly",
  pricing: {
    amount: 2600,  // in paise
    currency: "INR",
    interval: "monthly"
  },
  features: { ... }
}
```

But the `PlanChangeModal` expects plans in this format:
```javascript
{
  id: "68e9927e4577fc85bd4258da",
  name: "Pro Monthly",
  price: 26,  // in rupees
  currency: "INR",
  interval: "month",
  razorpayPlanId: "pro_monthly"
}
```

### Solution
Added a `transformApiPlan` function in `SubscriptionPage.tsx` that converts API plans to the expected `SubscriptionPlan` format.

## What to Check Now

### 1. Open Browser Console
When you click "Change Plan", you should now see these logs:
```
handlePlanChange called with planId: 68e9927e4577fc85bd4258da
Available plans: [Array of transformed plans]
Current subscription: {subscription object}
getTargetPlan - selectedPlanId: 68e9927e4577fc85bd4258da
getTargetPlan - found plan: {transformed plan object}
```

### 2. Expected Behavior
1. Click "Change Plan" on any plan
2. Console logs appear
3. `PlanChangeModal` should open
4. Modal shows current plan vs new plan comparison
5. You can select immediate/scheduled
6. Click confirm
7. `upgradeSubscription()` API is called
8. Success toast appears
9. Data refreshes

### 3. If Modal Still Doesn't Open

Check these in console:
```javascript
// Should be true
showPlanChangeModal === true

// Should not be undefined
getTargetPlan() !== undefined

// Should have the plan
currentSubscription !== null
```

### 4. If Modal Opens But Shows Wrong Data

The transformed plan should have:
- `id`: The plan's _id from API
- `price`: Amount in rupees (divided by 100)
- `interval`: 'month' or 'year' (not 'monthly' or 'yearly')
- `razorpayPlanId`: The planId from API

## Testing Steps

### Step 1: Check Console Logs
```bash
# Open browser console
# Click "Change Plan" on any plan
# Look for the console.log messages
```

### Step 2: Verify Modal Opens
```bash
# Modal should appear with:
# - Current plan name
# - Target plan name
# - Price difference
# - Immediate/Scheduled options (for upgrades)
```

### Step 3: Test API Call
```bash
# Click confirm in modal
# Check Network tab for:
# POST /api/subscriptions/upgrade
# With body: { newPlanId: "...", immediate: true/false }
```

### Step 4: Verify Success
```bash
# Should see success toast
# Data should refresh
# If immediate: new plan active
# If scheduled: scheduled change notice appears
```

## Common Issues

### Issue 1: Modal doesn't open
**Symptom:** Click button, nothing happens
**Check:** Console logs - is `handlePlanChange` being called?
**Fix:** Verify `onPlanSelect` prop is passed to PricingPlans

### Issue 2: Modal opens but crashes
**Symptom:** Modal appears then disappears with error
**Check:** Console for errors about undefined properties
**Fix:** Verify `transformApiPlan` is working correctly

### Issue 3: API call fails
**Symptom:** Modal works but API returns error
**Check:** Network tab for error response
**Possible causes:**
- Invalid plan ID
- User not authenticated
- Backend validation error

### Issue 4: Wrong plan ID sent
**Symptom:** API called with wrong plan ID
**Check:** Console log for `selectedPlanId`
**Fix:** Verify `plan._id` is being passed correctly

## Debug Commands

Run these in browser console:

```javascript
// Check if plans are loaded
console.log('Plans:', availablePlans);

// Check current subscription
console.log('Current sub:', currentSubscription);

// Check selected plan ID
console.log('Selected:', selectedPlanId);

// Check if modal should be open
console.log('Modal open:', showPlanChangeModal);

// Check target plan
console.log('Target plan:', getTargetPlan());
```

## What Changed in Code

### SubscriptionPage.tsx
1. Added `transformApiPlan()` function
2. Transform plans after fetching: `transformedPlans = plansData.map(transformApiPlan)`
3. Added console.log in `handlePlanChange()`
4. Added console.log in `getTargetPlan()`

### Expected Flow
```
User clicks "Change Plan"
  ↓
handlePlanChange(plan._id) called
  ↓
setSelectedPlanId(plan._id)
  ↓
setShowPlanChangeModal(true)
  ↓
Modal renders
  ↓
getTargetPlan() finds plan by id
  ↓
Modal shows plan comparison
  ↓
User confirms
  ↓
upgradeSubscription() API called
  ↓
Success!
```

## Next Steps

1. **Test the flow** - Click "Change Plan" and check console
2. **Share console output** - If it still doesn't work, share what you see
3. **Check Network tab** - See if API calls are being made
4. **Verify backend** - Make sure upgrade endpoint works

The transformation should fix the data format mismatch. The console logs will help us see exactly where the flow breaks if there are still issues.
