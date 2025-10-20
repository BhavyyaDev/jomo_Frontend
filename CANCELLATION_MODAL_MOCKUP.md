# Cancellation Modal - Updated UI Mockup

## Modal Layout

```
┌────────────────────────────────────────────────────────┐
│ Cancel Subscription                                 ✕  │
├────────────────────────────────────────────────────────┤
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Current Plan: Pro Monthly                          │ │
│ │ Billing: ₹8,800.00/month                           │ │
│ │ Period Ends: November 20, 2025                     │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ ℹ️ Cancellation at Period End                      │ │
│ │ Your subscription will be cancelled on             │ │
│ │ November 20, 2025. You'll continue to have full    │ │
│ │ access until then...                               │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ What happens after November 20, 2025:              │ │
│ │ • Subscription ends, no more charges               │ │
│ │ • Premium features revoked                         │ │
│ │ • Credits forfeited                                │ │
│ │ • Revert to free plan                              │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ Why are you cancelling? (optional)                    │
│ Help us improve by sharing your reason                │
│                                                        │
│ ○ Too expensive                                       │
│ ○ Not using the service enough                        │
│ ○ Missing features I need                             │
│ ○ Switching to another service                        │
│ ○ Experiencing technical issues                       │
│ ○ Taking a temporary break                            │
│ ● Other (please specify)                              │
│                                                        │
│ [When "Other" is selected, this appears:]             │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Please specify your reason                         │ │
│ │ ┌────────────────────────────────────────────────┐ │ │
│ │ │ Tell us more about why you're cancelling...    │ │ │
│ │ │                                                │ │ │
│ │ │                                                │ │ │
│ │ └────────────────────────────────────────────────┘ │ │
│ │                                      125/500 chars │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ ──────────────────────────────────────────────────────│
│                                                        │
│ [Keep Subscription]        [Confirm Cancellation]     │
│                                                        │
└────────────────────────────────────────────────────────┘
```

## Interactive States

### Default State
- All reason options unselected
- Custom textarea hidden
- "Confirm Cancellation" button enabled

### Reason Selected (Not "Other")
- Selected option highlighted with primary color
- Border changes to primary color
- Background tinted with primary/5
- Custom textarea remains hidden

### "Other" Selected
- "Other" option highlighted
- Custom textarea fades in smoothly (0.3s animation)
- Textarea focused automatically
- Character counter visible

### Loading State
- All inputs disabled
- "Confirm Cancellation" shows spinner
- Modal cannot be closed

## Styling Details

### Radio Buttons
- Size: 16px (w-4 h-4)
- Color: Primary when selected
- Focus ring: 2px primary color
- Hover: Background tint on container

### Reason Containers
- Padding: 12px (p-3)
- Border: 2px solid
- Border radius: 8px (rounded-lg)
- Transition: all 300ms
- Hover: Background muted/30
- Selected: Border primary, Background primary/5

### Custom Textarea
- Rows: 3
- Max length: 500 characters
- Border: 1px solid border color
- Focus: 2px ring primary color
- Resize: none (fixed height)
- Animation: fade-in 0.3s ease-out

## Accessibility

- ✅ Radio group with proper ARIA labels
- ✅ Each option has unique ID and label
- ✅ Keyboard navigation supported
- ✅ Screen reader announcements
- ✅ Character counter with aria-live
- ✅ Touch-friendly targets (min 44px)
- ✅ Focus indicators visible

## Responsive Behavior

### Mobile (< 640px)
- Text sizes: text-xs
- Padding: p-3
- Full width buttons
- Stacked button layout

### Desktop (≥ 640px)
- Text sizes: text-sm
- Padding: p-4
- Side-by-side buttons
- More spacious layout
