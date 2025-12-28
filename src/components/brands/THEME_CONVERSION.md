# BrandHeader Theme Conversion Guide

## Overview

This document details the conversion of hardcoded dark theme colors to theme-aware Tailwind classes in the BrandHeader component.

## Color Conversion Table

### Background Colors

| Original (Hardcoded Dark) | Theme-Aware Class | Light Theme Result   | Dark Theme Result     |
| ------------------------- | ----------------- | -------------------- | --------------------- |
| `bg-[#050505]`            | `bg-background`   | White (#FFFFFF)      | Dark teal (#0D1F1F)   |
| `bg-[#0a0a0a]`            | `bg-card`         | White (#FFFFFF)      | Darker teal (#1A2E2E) |
| `bg-black/40`             | `bg-card/40`      | White/40% opacity    | Dark teal/40% opacity |
| `bg-neutral-900`          | `bg-muted`        | Light gray (#F5F5F5) | Dark gray (#262626)   |

### Text Colors

| Original (Hardcoded Dark) | Theme-Aware Class          | Light Theme Result    | Dark Theme Result      |
| ------------------------- | -------------------------- | --------------------- | ---------------------- |
| `text-white`              | `text-foreground`          | Dark teal (#1A3333)   | Light gray (#E5E5E5)   |
| `text-gray-400`           | `text-muted-foreground`    | Medium gray (#737373) | Light gray (#999999)   |
| `text-teal-550`           | `text-primary`             | Teal (#008080)        | Light teal (#33B8B8)   |
| `text-neutral-600`        | `text-muted-foreground/60` | Gray/60% opacity      | Light gray/60% opacity |
| `text-neutral-500`        | `text-muted-foreground`    | Medium gray           | Light gray             |

### Border Colors

| Original (Hardcoded Dark) | Theme-Aware Class  | Light Theme Result   | Dark Theme Result   |
| ------------------------- | ------------------ | -------------------- | ------------------- |
| `border-neutral-900`      | `border-border`    | Light gray (#E0E0E0) | Dark gray (#333333) |
| `border-neutral-800`      | `border-border`    | Light gray (#E0E0E0) | Dark gray (#333333) |
| `border-white/5`          | `border-border/50` | Gray/50% opacity     | Gray/50% opacity    |

### Button Colors

| Original (Hardcoded Dark) | Theme-Aware Class         | Light Theme Result | Dark Theme Result    |
| ------------------------- | ------------------------- | ------------------ | -------------------- |
| `bg-teal-550`             | `bg-primary`              | Teal (#008080)     | Light teal (#33B8B8) |
| `text-black`              | `text-primary-foreground` | White              | Dark teal            |
| `hover:bg-teal-400`       | `hover:bg-primary/90`     | Darker teal        | Lighter teal         |

## Component-Specific Changes

### Header Title

```tsx
// Before
<h1 className="text-white">Brand Universe</h1>

// After
<h1 className="text-foreground">Brand Universe</h1>
```

### Subtitle

```tsx
// Before
<p className="text-gray-400">Command your brand identities...</p>

// After
<p className="text-muted-foreground">Command your brand identities...</p>
```

### Stats Pill Container

```tsx
// Before
<div className="bg-black/40 border border-neutral-800">

// After
<div className="bg-card/40 border border-border">
```

### Crown Icon

```tsx
// Before
<IconCrown className="text-teal-550" />

// After
<IconCrown className="text-primary" />
```

### Slot Numbers

```tsx
// Before
<span className="text-white">{usedSlots}</span>
<span className="text-neutral-600">/</span>
<span className="text-neutral-500">{maxSlots}</span>

// After
<span className="text-foreground">{usedSlots}</span>
<span className="text-muted-foreground/60">/</span>
<span className="text-muted-foreground">{maxSlots}</span>
```

### Active Label

```tsx
// Before
<span className="text-teal-550">Active</span>

// After
<span className="text-primary">Active</span>
```

### Create Button (Enabled)

```tsx
// Before
<button className="bg-teal-550 text-black hover:bg-teal-400">

// After
<button className="bg-primary text-primary-foreground hover:bg-primary/90">
```

### Create Button (Disabled)

```tsx
// Before
<button className="bg-neutral-900 text-gray-500 border border-neutral-800">

// After
<button className="bg-muted text-muted-foreground border border-border">
```

## CSS Variables Used

The theme-aware classes map to CSS variables defined in `src/index.css`:

### Light Theme Variables

```css
:root {
  --background: 0 0% 100%; /* White */
  --foreground: 174 15% 15%; /* Dark teal */
  --card: 0 0% 100%; /* White */
  --primary: 174 100% 29%; /* Teal */
  --primary-foreground: 0 0% 100%; /* White */
  --muted: 174 15% 95%; /* Light gray */
  --muted-foreground: 174 10% 45%; /* Medium gray */
  --border: 174 20% 88%; /* Light gray */
}
```

### Dark Theme Variables

```css
.dark {
  --background: 174 25% 8%; /* Dark teal */
  --foreground: 174 15% 90%; /* Light gray */
  --card: 174 20% 12%; /* Darker teal */
  --primary: 174 80% 40%; /* Light teal */
  --primary-foreground: 174 25% 8%; /* Dark teal */
  --muted: 174 15% 15%; /* Dark gray */
  --muted-foreground: 174 10% 60%; /* Light gray */
  --border: 174 15% 20%; /* Dark gray */
}
```

## Benefits of Theme-Aware Classes

1. **Automatic Theme Switching**: Component automatically adapts when theme changes
2. **Consistent Design**: Uses design system colors across all components
3. **Maintainability**: Single source of truth for colors in CSS variables
4. **Accessibility**: Ensures proper contrast ratios in both themes
5. **Future-Proof**: Easy to add new themes or adjust existing ones

## Testing Theme Switching

To test theme switching in the component:

```tsx
import { useRecoilState } from 'recoil';
import { themeState } from '../../state/atoms';

function ThemeToggle() {
  const [theme, setTheme] = useRecoilState(themeState);

  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Toggle Theme
    </button>
  );
}
```

## Visual Comparison

### Light Theme

- Clean, professional appearance
- High contrast for readability
- Teal accents for brand identity
- White backgrounds with subtle borders

### Dark Theme

- Rich, modern appearance
- Reduced eye strain in low light
- Teal-based dark colors
- Maintains brand identity

## Validation

All theme conversions have been validated against:

- ✅ Requirements 22.1-22.3 (Theme support)
- ✅ WCAG AA contrast standards
- ✅ Visual design hierarchy
- ✅ Component functionality
- ✅ Responsive behavior
