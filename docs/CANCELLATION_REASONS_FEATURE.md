# Cancellation Reasons Feature

## Overview
Added predefined cancellation reason options with custom "Other" field to help track why users cancel their subscriptions.

## UI Changes

### Reason Selection
Users now see radio button options instead of a free-form textarea:

1. **Too expensive**
2. **Not using the service enough**
3. **Missing features I need**
4. **Switching to another service**
5. **Experiencing technical issues**
6. **Taking a temporary break**
7. **Other (please specify)** - Shows custom textarea when selected

### Custom Reason Field
- Only appears when "Other" is selected
- Smooth fade-in animation
- 500 character limit
- Character counter
- Placeholder: "Tell us more about why you're cancelling..."

## Implementation

### State Management
```typescript
const [selectedReason, setSelectedReason] = useState<string>('');
const [customReason, setCustomReason] = useState('');
```

### Reason Options
```typescript
const cancellationReasons = [
  { value: 'too_expensive', label: 'Too expensive' },
  { value: 'not_using', label: 'Not using the service enough' },
  { value: 'missing_features', label: 'Missing features I need' },
  { value: 'switching_service', label: 'Switching to another service' },
  { value: 'technical_issues', label: 'Experiencing technical issues' },
  { value: 'temporary_pause', label: 'Taking a temporary break' },
  { value: 'other', label: 'Other (please specify)' },
];
```

### API Integration
```typescript
const getFinalReason = (): string | undefined => {
  if (!selectedReason) return undefined;
  if (selectedReason === 'other') {
    return customReason.trim() || 'other';
  }
  return selectedReason;
};
```

## Benefits

✅ **Better Analytics** - Track specific reasons for cancellations
✅ **Easier for Users** - Quick selection vs typing
✅ **Flexible** - Custom reason option for edge cases
✅ **Optional** - Users can skip if they prefer
✅ **Clean Data** - Standardized reason values for reporting

## User Flow

1. User clicks "Cancel at Period End"
2. Modal opens with cancellation info
3. User sees optional reason selection
4. User selects a predefined reason OR
5. User selects "Other" and types custom reason
6. User confirms cancellation
7. Reason is sent to API for tracking

## Before vs After

### Before
```
Reason for cancellation (optional)
┌─────────────────────────────────────┐
│ Help us improve by sharing why      │
│ you're cancelling...                │
│                                     │
└─────────────────────────────────────┘
                          0/500 characters
```

### After
```
Why are you cancelling? (optional)
Help us improve by sharing your reason

○ Too expensive
○ Not using the service enough
○ Missing features I need
○ Switching to another service
○ Experiencing technical issues
○ Taking a temporary break
● Other (please specify)

  Please specify your reason
  ┌─────────────────────────────────────┐
  │ Tell us more about why you're       │
  │ cancelling...                       │
  │                                     │
  └─────────────────────────────────────┘
                            0/500 characters
```
