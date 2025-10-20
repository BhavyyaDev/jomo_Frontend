# Cancellation Quick Reference

## Component
`CancelSubscriptionModal.tsx`

## Props
```typescript
{
  subscription: CurrentSubscriptionResponse;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<CancelResponse>;
  onSuccess?: (response: CancelResponse) => void;
}
```

## Reason Values
| Value | Label |
|-------|-------|
| `too_expensive` | Too expensive |
| `not_using` | Not using the service enough |
| `missing_features` | Missing features I need |
| `switching_service` | Switching to another service |
| `technical_issues` | Experiencing technical issues |
| `temporary_pause` | Taking a temporary break |
| `other` | Other (custom text) |

## API Call
```typescript
POST /api/subscriptions/cancel
{
  "reason": "too_expensive" | "custom text" | undefined
}
```

## Response
```typescript
{
  "success": true,
  "message": "Subscription will be cancelled on...",
  "subscription": {
    "_id": "...",
    "status": "active",
    "cancelAtPeriodEnd": true,
    "accessUntil": "2025-11-20T00:00:00.000Z",
    "cancellationReason": "too_expensive"
  }
}
```

## Key Features
- ✅ Cancellation at cycle end only
- ✅ 7 predefined reasons + custom
- ✅ Optional (can skip)
- ✅ Animated custom field
- ✅ 500 char limit
- ✅ Accessible
- ✅ Responsive

## Usage
```tsx
<CancelSubscriptionModal
  subscription={currentSubscription}
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  onConfirm={async (reason) => {
    return await cancelSubscription(reason);
  }}
  onSuccess={(response) => {
    toast.success('Cancelled!');
    refreshData();
  }}
/>
```
