# Subscription Cancellation API Reference

## Endpoint

```
POST /api/subscriptions/cancel
```

## Authentication

Requires Bearer token in Authorization header:
```
Authorization: Bearer <auth0_token>
```

## Request

### Headers
```
Content-Type: application/json
Authorization: Bearer <token>
```

### Body
```json
{
  "reason": "user_cancellation"  // optional
}
```

### Parameters

| Parameter | Type   | Required | Description                                    |
|-----------|--------|----------|------------------------------------------------|
| reason    | string | No       | Optional reason for cancellation tracking      |

### Common Reason Values
- `too_expensive` - Too expensive
- `not_using` - Not using the service enough
- `missing_features` - Missing features I need
- `switching_service` - Switching to another service
- `technical_issues` - Experiencing technical issues
- `temporary_pause` - Taking a temporary break
- `other` - Other (custom reason provided by user)
- Custom text - When user selects "Other" and provides their own reason

## Response

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Subscription will be cancelled at the end of the current billing period on 2025-11-20. You will continue to have access until then.",
  "subscription": {
    "_id": "507f1f77bcf86cd799439011",
    "status": "active",
    "cancelAtPeriodEnd": true,
    "accessUntil": "2025-11-20T00:00:00.000Z",
    "cancellationReason": "user_cancellation"
  }
}
```

### Response Fields

| Field                              | Type    | Description                                      |
|------------------------------------|---------|--------------------------------------------------|
| success                            | boolean | Whether the operation was successful             |
| message                            | string  | Human-readable success message                   |
| subscription._id                   | string  | Subscription ID                                  |
| subscription.status                | string  | Current status (remains "active" until period end)|
| subscription.cancelAtPeriodEnd     | boolean | Always true after cancellation                   |
| subscription.accessUntil           | string  | ISO date when access ends (same as currentPeriodEnd)|
| subscription.cancellationReason    | string  | The reason provided (if any)                     |

## Error Responses

### 404 - No Active Subscription
```json
{
  "success": false,
  "error": "NO_ACTIVE_SUBSCRIPTION",
  "message": "No active subscription found"
}
```

### 400 - Already Scheduled for Cancellation
```json
{
  "success": false,
  "error": "ALREADY_SCHEDULED_FOR_CANCELLATION",
  "message": "Subscription is already scheduled for cancellation at period end",
  "subscription": {
    "_id": "507f1f77bcf86cd799439011",
    "status": "active",
    "cancelAtPeriodEnd": true,
    "accessUntil": "2025-11-20T00:00:00.000Z"
  }
}
```

### 500 - Razorpay Cancellation Failed
```json
{
  "success": false,
  "error": "RAZORPAY_CANCELLATION_FAILED",
  "message": "Failed to cancel subscription on Razorpay",
  "details": "Subscription has already been cancelled"
}
```

### 404 - User Not Found
```json
{
  "success": false,
  "error": "User not found",
  "message": "User profile not found in database"
}
```

### 500 - Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "Failed to cancel subscription"
}
```

## Behavior

### Cancellation Process

1. **Validation**: Checks if user has an active subscription
2. **Duplicate Check**: Verifies subscription isn't already scheduled for cancellation
3. **Razorpay API Call**: Calls Razorpay with `cancel_at_cycle_end: true`
4. **Database Update**: Sets `cancelAtPeriodEnd: true` in local database
5. **Response**: Returns updated subscription with access until date

### Important Notes

- ✅ Cancellation **always** happens at cycle end (no immediate cancellation)
- ✅ User retains full access until `currentPeriodEnd` date
- ✅ No refund is issued for the remaining period
- ✅ User won't be charged for the next billing cycle
- ✅ Subscription status remains "active" until period end
- ✅ At period end, Razorpay webhook will update status to "cancelled"

### Access Retention

After cancellation is scheduled:
- ✅ All premium features remain accessible
- ✅ Credits can still be used
- ✅ Business profiles remain active
- ✅ All functionality works normally
- ❌ No new billing charges will occur

### What Happens at Period End

When `currentPeriodEnd` is reached:
1. Razorpay automatically cancels the subscription
2. Webhook event `subscription.cancelled` is sent
3. Backend updates subscription status to "cancelled"
4. User loses access to premium features
5. Account reverts to free plan
6. Remaining credits are forfeited

## Frontend Integration

### TypeScript Types

```typescript
// Request
interface CancelRequest {
  reason?: string;
}

// Response
interface CancelResponse {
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

### Usage Example

```typescript
import { useSubscriptionService } from './hooks/useSubscriptionService';

function CancelButton() {
  const { cancelSubscription } = useSubscriptionService();
  
  const handleCancel = async () => {
    try {
      const response = await cancelSubscription('not_using');
      
      if (response.success) {
        console.log('Cancelled until:', response.subscription.accessUntil);
        // Show success message
      }
    } catch (error) {
      console.error('Cancellation failed:', error);
      // Show error message
    }
  };
  
  return <button onClick={handleCancel}>Cancel Subscription</button>;
}
```

## Testing

### Test Cases

1. **Happy Path**: Cancel active subscription
   - Expected: 200 OK with cancelAtPeriodEnd: true

2. **No Subscription**: Cancel when no active subscription
   - Expected: 404 with NO_ACTIVE_SUBSCRIPTION error

3. **Already Cancelled**: Cancel already-cancelled subscription
   - Expected: 400 with ALREADY_SCHEDULED_FOR_CANCELLATION error

4. **With Reason**: Cancel with custom reason
   - Expected: 200 OK with reason stored

5. **Without Reason**: Cancel without reason
   - Expected: 200 OK with default reason

6. **Razorpay Failure**: Razorpay API fails
   - Expected: 500 with RAZORPAY_CANCELLATION_FAILED error

### cURL Examples

```bash
# Cancel with reason
curl -X POST https://api.jomobit.com/api/subscriptions/cancel \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason": "too_expensive"}'

# Cancel without reason
curl -X POST https://api.jomobit.com/api/subscriptions/cancel \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'
```

## Razorpay Integration

### API Call Made

```javascript
await razorpay.subscriptions.cancel(
  subscription.razorpaySubscriptionId,
  { cancel_at_cycle_end: true }
);
```

### Razorpay Response

Razorpay updates the subscription with:
- `status`: Remains "active"
- `cancel_at_cycle_end`: Set to `true`
- `ended_at`: Set to `current_end` timestamp

### Webhook Event

At period end, Razorpay sends:
```json
{
  "event": "subscription.cancelled",
  "payload": {
    "subscription": {
      "entity": {
        "id": "sub_xxxxx",
        "status": "cancelled",
        "ended_at": 1700438400
      }
    }
  }
}
```

## Related Endpoints

- `GET /api/subscriptions/current` - Get current subscription status
- `POST /api/subscriptions/upgrade` - Change subscription plan
- `POST /api/subscriptions/create` - Create new subscription
- `POST /api/subscriptions/verify` - Verify payment

## Support

For issues or questions:
- Check subscription status via `/api/subscriptions/current`
- Review Razorpay dashboard for subscription state
- Check webhook logs for cancellation events
- Verify user has active subscription before cancelling
