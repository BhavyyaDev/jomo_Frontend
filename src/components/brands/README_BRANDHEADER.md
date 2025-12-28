# BrandHeader Component

## Overview

The BrandHeader component is a theme-aware header component that displays subscription information and provides a button to create new brands. It's part of the brand kit redesign and integrates with the Recoil state management system for theme support.

## Features

- **Theme Support**: Automatically adapts to light/dark theme using Recoil's `themeState`
- **Subscription Display**: Shows plan name, used slots, and maximum slots
- **Responsive Design**: Adapts layout for mobile, tablet, and desktop screens
- **Disabled State**: Automatically disables the create button when subscription limit is reached
- **Accessibility**: Includes ARIA labels for screen readers
- **Icon Support**: Uses custom SVG icons (Crown and Plus)

## Installation

The component is located at:

```
jomobit-frontend/src/components/brands/BrandHeader.tsx
```

## Usage

```tsx
import { BrandHeader } from './components/brands';

function MyPage() {
  const subscription = {
    name: 'Pro Plan',
    usedSlots: 2,
    maxSlots: 5,
  };

  const handleCreateNew = () => {
    // Handle brand creation
    console.log('Creating new brand...');
  };

  return (
    <BrandHeader subscription={subscription} onCreateNew={handleCreateNew} />
  );
}
```

## Props

### BrandHeaderProps

| Prop           | Type               | Required | Description                                     |
| -------------- | ------------------ | -------- | ----------------------------------------------- |
| `subscription` | `SubscriptionPlan` | Yes      | Subscription information object                 |
| `onCreateNew`  | `() => void`       | Yes      | Callback function when create button is clicked |

### SubscriptionPlan

| Property    | Type     | Description                                      |
| ----------- | -------- | ------------------------------------------------ |
| `name`      | `string` | Name of the subscription plan (e.g., "Pro Plan") |
| `usedSlots` | `number` | Number of brand slots currently used             |
| `maxSlots`  | `number` | Maximum number of brand slots allowed            |

## Theme Integration

The component uses Recoil's `themeState` atom to automatically adapt to the current theme. It uses theme-aware Tailwind classes:

### Light Theme

- Background: `bg-card/40`
- Text: `text-foreground`, `text-muted-foreground`
- Border: `border-border`
- Primary: `bg-primary`, `text-primary`

### Dark Theme

- Automatically applies dark variants through Tailwind's `dark:` prefix
- Uses CSS variables defined in `index.css`

## Responsive Breakpoints

- **Mobile** (< 768px): Single column layout, compact stats
- **Tablet** (768px - 1024px): Two column layout
- **Desktop** (> 1024px): Full layout with all features visible

## Accessibility

- ARIA labels on buttons for screen readers
- Keyboard navigation support
- Focus indicators
- Disabled state properly communicated

## Testing

Tests are located at:

```
jomobit-frontend/src/components/brands/__tests__/BrandHeader.test.tsx
```

Run tests with:

```bash
npm test -- BrandHeader.test.tsx
```

### Test Coverage

- ✅ Component renders without crashing
- ✅ Displays subscription information correctly
- ✅ Shows "New Brand" button when slots available
- ✅ Shows "Limit Reached" when slots exhausted
- ✅ Calls onCreateNew callback when clicked
- ✅ Prevents callback when limit reached

## Demo

A demo component is available at:

```
jomobit-frontend/src/components/brands/BrandHeaderDemo.tsx
```

## Requirements Validated

This component satisfies the following requirements from the spec:

- **Requirement 1.7**: Uses BrandHeader component from redesign folder
- **Requirement 1.5**: Displays subscription information
- **Requirement 22.1-22.3**: Theme support using themeState atom
- **Requirement 26.1-26.3**: Integrates with subscription data
- **Requirement 26.4**: Handles disabled state when slots exhausted
- **Requirement 26.5**: Changes button text to "Limit Reached"

## Implementation Notes

### Theme Color Mapping

The component converts hardcoded dark theme colors to theme-aware classes:

| Original             | Theme-Aware             |
| -------------------- | ----------------------- |
| `bg-[#050505]`       | `bg-background`         |
| `bg-black/40`        | `bg-card/40`            |
| `text-white`         | `text-foreground`       |
| `text-gray-400`      | `text-muted-foreground` |
| `text-teal-550`      | `text-primary`          |
| `border-neutral-800` | `border-border`         |
| `border-neutral-900` | `border-border`         |

### Icons

Custom SVG icons are defined in `Icons.tsx`:

- `IconCrown`: Displays next to subscription plan name
- `IconPlus`: Displays in the create button

## Future Enhancements

- Add animation on slot count changes
- Add tooltip for subscription details
- Add loading state for create button
- Add success/error feedback integration

## Related Components

- `BrandCard`: Displays individual brand cards
- `BrandKitModal`: Modal for viewing/editing brands
- `ConceptContainer`: Brand creation flow container

## Dependencies

- React
- Recoil (for theme state)
- Tailwind CSS (for styling)
- Custom Icons (IconCrown, IconPlus)
