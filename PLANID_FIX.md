# Fixed: Using planId Instead of _id

## The Issue

APIs were being called with MongoDB `_id` (e.g., `"68e9927e4577fc85bd4258da"`) instead of the `planId` (e.g., `"pro_monthly"`).

### API Plan Structure:
```javascript
{
  "_id": "68e9927e4577fc85bd4258da",      // MongoDB ID ❌ Don't use this
  "name": "Pro Monthly",
  "planId": "pro_monthly",                 // Razorpay Plan ID ✅ Use this!
  "pricing": { ... },
  "features": { ... }
}
```

## What Changed

### 1. PricingPlans.tsx

**For Plan Change (existing subscription):**
```typescript
// OLD: Passed MongoDB _id
onPlanSelect(plan._id);  // ❌ "68e9927e4577fc85bd4258da"

// NEW: Pass planId
onPlanSelect(plan.planId);  // ✅ "pro_monthly"
```

**For New Subscription:**
```typescript
// OLD: Created with _id
await createSubscription(plan._id, { ... });  // ❌

// NEW: Create with planId
await createSubscription(plan.planId, { ... });  // ✅
console.log('Creating subscription with planId:', plan.planId);
```

### 2. SubscriptionPage.tsx

**Transform API Plan:**
```typescript
// OLD: Used _id as primary ID
id: apiPlan._id || apiPlan.id,  // ❌

// NEW: Use planId as primary ID
id: apiPlan.planId || apiPlan.id,  // ✅
```

This ensures that when we search for plans by ID, we're using the planId.

## API Calls Now Use Correct IDs

### Create Subscription
```javascript
// Request
POST /api/subscriptions/create
{
  "planId": "pro_monthly",  // ✅ Correct!
  "customerNotify": true,
  "notes": {
    "plan_name": "Pro Monthly",
    "tier": "basic",
    "plan_id": "pro_monthly"
  }
}
```

### Upgrade Subscription
```javascript
// Request
POST /api/subscriptions/upgrade
{
  "newPlanId": "max_monthly",  // ✅ Correct!
  "immediate": true
}
```

### Cancel Subscription
```javascript
// Request
POST /api/subscriptions/cancel
{
  "immediately": false,
  "reason": "Too expensive"
}
// No planId needed for cancel
```

## Console Output Now Shows

### When Creating Subscription:
```
Creating subscription with planId: pro_monthly
Creating subscription...
[API call to /api/subscriptions/create with planId: "pro_monthly"]
```

### When Changing Plan:
```
handlePlanChange called with planId: max_monthly
Available plans: [...]
Current subscription: {...}
[API call to /api/subscriptions/upgrade with newPlanId: "max_monthly"]
```

## Plan ID Mapping

| Plan Name | planId | MongoDB _id |
|-----------|--------|-------------|
| Free | `free` | `68e9922a4577fc85bd4258d7` |
| Pro Monthly | `pro_monthly` | `68e9927e4577fc85bd4258da` |
| Pro Annual | `pro_annual` | `68e9967d4577fc85bd4258de` |
| Max Monthly | `max_monthly` | `68e997b04577fc85bd4258e1` |
| Max Annual | `max_annual` | `68e998a24577fc85bd4258e4` |

**Always use the `planId` column for API calls!**

## Why This Matters

1. **Backend expects planId** - Your backend API is designed to work with Razorpay plan IDs like "pro_monthly"
2. **Razorpay uses planId** - When creating subscriptions in Razorpay, you need the plan ID, not MongoDB ID
3. **Consistency** - Using planId everywhere keeps the code consistent and predictable

## Testing

### Test 1: Create New Subscription
```bash
1. Click "Subscribe Now" on Pro Monthly
2. Check console: Should see "Creating subscription with planId: pro_monthly"
3. Check Network tab: POST /api/subscriptions/create
4. Request body should have: { "planId": "pro_monthly", ... }
5. Backend should accept it ✅
```

### Test 2: Change Plan
```bash
1. Have active subscription
2. Click "Change Plan" on Max Monthly
3. Check console: Should see "handlePlanChange called with planId: max_monthly"
4. Modal opens
5. Confirm change
6. Check Network tab: POST /api/subscriptions/upgrade
7. Request body should have: { "newPlanId": "max_monthly", ... }
8. Backend should accept it ✅
```

## Summary

**Fixed everywhere:**
- ✅ PricingPlans: Uses `plan.planId` for create and change
- ✅ SubscriptionPage: Transforms plans with `planId` as ID
- ✅ Modal: Receives and uses correct planId
- ✅ API calls: All use planId format

**Now all API calls will use the correct plan identifiers like "pro_monthly" instead of MongoDB IDs!** 🎉
