# Subscription Service API Reference

## Overview

The subscription service provides a complete set of APIs for managing Razorpay subscriptions. All APIs require authentication via Bearer token.

## Available APIs

### 1. Get Available Plans
**Endpoint:** `GET /api/plans`  
**Hook Method:** `getAvailablePlans()`  
**Authentication:** Required

Fetches all available subscription plans.

**Response:**
```typescript
{
  success: boolean;
  plans: SubscriptionPlan[];
}
```

**SubscriptionPlan Type:**
```typescript
{
  id: string;                    // Plan ID
  name: string;                  // Internal name
  displayName: string;           // Display name
  price: number;                 // Price in rupees
  currency: 'INR' | 'USD';      // Currency
  interval: 'month' | 'year';   // Billing interval
  creditsPerMonth: number;       // Monthly credits
  maxProfiles: number;           // Max business profiles
  features: string[];            // Feature list
  popular?: boolean;             // Is popular plan
  description: string;           // Plan description
  razorpayPlanId: string;       // Razorpay plan ID
}
```

**Usage:**
```typescript
const { getAvailablePlans } = useSubscriptionService();

const plans = await getAvailablePlans();
```

---

### 2. Get Current Subscription
**Endpoint:** `GET /api/subscriptions/current`  
**Hook Method:** `getCurrentSubscription()`  
**Authentication:** Required

Fetches the current user's active subscription.

**Response:**
```typescript
{
  success: boolean;
  subscription: {
    _id: string;
    userId: string;
    status: string;                    // 'active', 'cancelled', etc.
    currentPeriodStart: string;        // ISO date
    currentPeriodEnd: string;          // ISO date
    cancelAtPeriodEnd: boolean;
    cancelledAt: string | null;
    scheduledChange: {
      newPlan: string;
      effectiveDate: string;
      changeType: string;
    } | null;
    billing: {
      amount: number;                  // Amount in paise
      currency: string;
      interval: string;
      intervalCount: number;
    };
    createdAt: string;
    updatedAt: string;
  };
  plan: {
    _id: string;
    name: string;
    planId: string;
    description: string;
    pricing: {
      amount: number;
      currency: string;
      interval: string;
    };
    features: {
      credits: {
        monthly: number;
      };
      businessProfiles: {
        limit: number;
      };
    };
    tier: string;
  };
}
```

**Special Cases:**
- Returns `null` if user has no active subscription (404)
- Does not throw error for 404

**Usage:**
```typescript
const { getCurrentSubscription } = useSubscriptionService();

const subscription = await getCurrentSubscription();
if (subscription) {
  console.log('Active subscription:', subscription);
} else {
  console.log('No active subscription');
}
```

---

### 3. Create Subscription
**Endpoint:** `POST /api/subscriptions/create`  
**Hook Method:** `createSubscription(planId, options?)`  
**Authentication:** Required

Creates a new subscription for the user.

**Request:**
```typescript
{
  planId: string;                      // Plan ID to subscribe to
  customerNotify?: boolean;            // Send notification to customer
  notes?: Record<string, any>;         // Additional notes
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  subscription: {
    _id: string;
    razorpaySubscriptionId: string;
    short_url: string;                 // Payment link
    status: string;
    billing: {
      amount: number;
      currency: string;
      interval: string;
      intervalCount: number;
    };
    totalCount: number;
    paidCount: number;
    remainingCount: number;
    createdAt: string;
  };
  plan: {
    _id: string;
    name: string;
    planId: string;
    description: string;
    pricing: {
      amount: number;
      currency: string;
      interval: string;
    };
    features: {
      credits: {
        monthly: number;
      };
    };
  };
}
```

**Usage:**
```typescript
const { createSubscription } = useSubscriptionService();

const response = await createSubscription('plan_basic_monthly', {
  customerNotify: true,
  notes: { source: 'web' }
});

// Use response.subscription.razorpaySubscriptionId for Razorpay checkout
```

---

### 4. Verify Payment
**Endpoint:** `POST /api/subscriptions/verify`  
**Hook Method:** `verifyPayment(paymentData)`  
**Authentication:** Required

Verifies payment after Razorpay checkout completion.

**Request:**
```typescript
{
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  verified: boolean;
  message: string;
  data?: {
    razorpay_payment_id: string;
    razorpay_subscription_id: string;
  };
}
```

**Usage:**
```typescript
const { verifyPayment } = useSubscriptionService();

// After Razorpay checkout success
const verification = await verifyPayment({
  razorpay_payment_id: 'pay_xxxxx',
  razorpay_subscription_id: 'sub_xxxxx',
  razorpay_signature: 'signature_xxxxx'
});

if (verification.verified) {
  console.log('Payment verified successfully');
}
```

---

### 5. Upgrade/Downgrade Subscription
**Endpoint:** `POST /api/subscriptions/upgrade`  
**Hook Method:** `upgradeSubscription(newPlanId, immediate, reason?)`  
**Authentication:** Required

Changes the subscription plan (upgrade or downgrade).

**Request:**
```typescript
{
  newPlanId: string;                   // New plan ID
  immediate: boolean;                  // Apply immediately or at period end
  reason?: string;                     // Optional reason for change
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  immediate: boolean;
  scheduled?: boolean;
  subscription: any;                   // Updated subscription
  scheduledChange?: {
    newPlan: string;
    effectiveDate: string;
    changeType: string;
  };
  oldPlan: any;
  newPlan: any;
  changeType: string;                  // 'upgrade' or 'downgrade'
  effectiveDate?: string;
}
```

**Usage:**
```typescript
const { upgradeSubscription } = useSubscriptionService();

// Immediate upgrade
const response = await upgradeSubscription('plan_premium_monthly', true);

// Scheduled upgrade (at period end)
const response = await upgradeSubscription(
  'plan_premium_monthly', 
  false, 
  'Need more features'
);
```

---

### 6. Cancel Subscription
**Endpoint:** `POST /api/subscriptions/cancel`  
**Hook Method:** `cancelSubscription(immediately, reason?)`  
**Authentication:** Required

Cancels the user's subscription.

**Request:**
```typescript
{
  immediately: boolean;                // Cancel now or at period end
  reason?: string;                     // Optional cancellation reason
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  subscription: any;                   // Updated subscription
  cancelledImmediately: boolean;
}
```

**Usage:**
```typescript
const { cancelSubscription } = useSubscriptionService();

// Cancel at period end
const response = await cancelSubscription(false, 'Too expensive');

// Cancel immediately
const response = await cancelSubscription(true, 'Not satisfied');
```

---

### 7. Open Razorpay Checkout
**Hook Method:** `openRazorpayCheckout(subscriptionData, userInfo, onSuccess, onFailure?, onDismiss?)`  
**Authentication:** Not required (client-side only)

Opens the Razorpay payment checkout popup.

**Parameters:**
```typescript
subscriptionData: {
  subscriptionId: string;              // Razorpay subscription ID
  planName: string;                    // Plan name for display
  planDescription: string;             // Plan description
  amount: number;                      // Amount in paise
  currency: string;                    // Currency code
}

userInfo: {
  name?: string;                       // User's name
  email?: string;                      // User's email
  contact?: string;                    // User's phone
}

onSuccess: (response: RazorpayPaymentResponse) => void;
onFailure?: (error: any) => void;
onDismiss?: () => void;
```

**RazorpayPaymentResponse:**
```typescript
{
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}
```

**Usage:**
```typescript
const { openRazorpayCheckout, razorpayLoaded } = useSubscriptionService();

if (!razorpayLoaded) {
  console.log('Razorpay SDK loading...');
  return;
}

openRazorpayCheckout(
  {
    subscriptionId: 'sub_xxxxx',
    planName: 'Basic Plan',
    planDescription: 'Perfect for small teams',
    amount: 99900,  // ₹999 in paise
    currency: 'INR'
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    contact: '+919876543210'
  },
  (response) => {
    // Payment successful
    console.log('Payment ID:', response.razorpay_payment_id);
    // Verify payment
    verifyPayment(response);
  },
  (error) => {
    // Payment failed
    console.error('Payment failed:', error);
  },
  () => {
    // User dismissed popup
    console.log('Payment cancelled by user');
  }
);
```

---

## Complete Flow Examples

### Flow 1: New Subscription
```typescript
const {
  getAvailablePlans,
  createSubscription,
  openRazorpayCheckout,
  verifyPayment,
  razorpayLoaded
} = useSubscriptionService();

// 1. Get available plans
const plans = await getAvailablePlans();
const selectedPlan = plans[1]; // User selects a plan

// 2. Create subscription
const createResponse = await createSubscription(selectedPlan.id);

// 3. Open Razorpay checkout
if (razorpayLoaded) {
  openRazorpayCheckout(
    {
      subscriptionId: createResponse.subscription.razorpaySubscriptionId,
      planName: selectedPlan.displayName,
      planDescription: selectedPlan.description,
      amount: selectedPlan.price * 100, // Convert to paise
      currency: selectedPlan.currency
    },
    {
      name: user.name,
      email: user.email,
      contact: user.phone
    },
    async (response) => {
      // 4. Verify payment
      const verification = await verifyPayment(response);
      if (verification.verified) {
        showToast.success('Subscription activated!');
        // Refresh subscription data
      }
    },
    (error) => {
      showToast.error('Payment failed');
    }
  );
}
```

### Flow 2: Upgrade Subscription
```typescript
const { upgradeSubscription, getCurrentSubscription } = useSubscriptionService();

// 1. Get current subscription
const current = await getCurrentSubscription();

// 2. User selects new plan
const newPlanId = 'plan_premium_monthly';

// 3. Upgrade (immediate or scheduled)
const response = await upgradeSubscription(newPlanId, true);

if (response.success) {
  showToast.success('Plan upgraded successfully!');
  // Refresh subscription data
}
```

### Flow 3: Cancel Subscription
```typescript
const { cancelSubscription } = useSubscriptionService();

// Cancel at period end
const response = await cancelSubscription(false, 'Switching to competitor');

if (response.success) {
  showToast.success('Subscription will be cancelled at period end');
  // Refresh subscription data
}
```

---

## Error Handling

All API methods throw errors that should be caught:

```typescript
try {
  const plans = await getAvailablePlans();
} catch (error) {
  if (error.message.includes('401')) {
    // Unauthorized - redirect to login
    navigate('/login');
  } else if (error.message.includes('404')) {
    // Not found
    showToast.error('Resource not found');
  } else {
    // Other errors
    showToast.error(error.message || 'Something went wrong');
  }
}
```

---

## Environment Variables

Required environment variables:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
```

---

## Type Definitions

All types are available in `src/types/subscription.ts`:

- `SubscriptionPlan`
- `CurrentSubscriptionResponse`
- `CreateSubscriptionResponse`
- `VerificationResponse`
- `UpgradeRequest`
- `UpgradeResponse`
- `CancelRequest`
- `CancelResponse`
- `PaymentVerificationData`
- `RazorpayCheckoutOptions`
- `RazorpayPaymentResponse`

---

## Hook Return Type

```typescript
interface UseSubscriptionServiceReturn {
  getAvailablePlans: () => Promise<SubscriptionPlan[]>;
  getCurrentSubscription: () => Promise<CurrentSubscriptionResponse | null>;
  createSubscription: (
    planId: string,
    options?: { customerNotify?: boolean; notes?: Record<string, any> }
  ) => Promise<CreateSubscriptionResponse>;
  verifyPayment: (paymentData: PaymentVerificationData) => Promise<VerificationResponse>;
  upgradeSubscription: (newPlanId: string, immediate: boolean, reason?: string) => Promise<UpgradeResponse>;
  cancelSubscription: (immediately: boolean, reason?: string) => Promise<CancelResponse>;
  openRazorpayCheckout: (
    subscriptionData: SubscriptionData,
    userInfo: UserInfo,
    onSuccess: (response: RazorpayPaymentResponse) => void,
    onFailure?: (error: any) => void,
    onDismiss?: () => void
  ) => void;
  razorpayLoaded: boolean;
}
```

---

## Notes

1. **Authentication:** All API calls (except Razorpay checkout) require authentication. The `useApiService` hook automatically adds the Bearer token.

2. **Razorpay SDK:** The `razorpayLoaded` flag indicates if the Razorpay SDK is ready. Always check this before calling `openRazorpayCheckout`.

3. **Error Handling:** The service includes built-in error handling with navigation and notification support.

4. **Amount Format:** Razorpay uses paise (smallest currency unit). Always multiply rupees by 100 when passing to Razorpay.

5. **Subscription Status:** Common statuses are 'active', 'cancelled', 'expired', 'past_due'.

6. **Plan Changes:** Immediate changes take effect now, scheduled changes take effect at the next billing cycle.
