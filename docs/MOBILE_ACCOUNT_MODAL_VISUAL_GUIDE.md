# Mobile Account Modal - Visual Guide

## Bottom Navigation (Before Click)

```
┌─────────────────────────────────────────────┐
│                                             │
│  [Home]  [Brands]  [Generate]  [Gallery]  [👤] │
│                                             │
└─────────────────────────────────────────────┘
```

The Account button now shows:

- User's Google profile picture
- Plan tier badge overlay (Star/Crown/Gem for Pro/Max/Enterprise)
- "Account" label below

## Modal Layout (After Click)

```
┌─────────────────────────────────────────────┐
│                 BACKDROP                    │
│              (Click to close)               │
│                                             │
│                          ┌────────────────┐ │
│                          │  [X]           │ │
│                          │  👤 John Doe   │ │
│                          │  PRO PLAN      │ │
│                          ├────────────────┤ │
│                          │  ⚡ Credits    │ │
│                          │     150        │ │
│                          ├────────────────┤ │
│                          │  💳 Upgrade    │ │
│                          ├────────────────┤ │
│                          │  🌙 Dark Mode  │ │
│                          ├────────────────┤ │
│                          │  🚪 Sign Out   │ │
│                          └────────────────┘ │
│  [Home] [Brands] [Generate] [Gallery] [👤]  │
└─────────────────────────────────────────────┘
```

The modal appears:

- At the bottom right corner
- Above the bottom navigation bar
- Slides in from the right side
- Width: 320px (w-80)

## Color Scheme

### Light Mode

- **Background**: White with subtle teal gradient
- **Header**: Light teal gradient (from-primary/10 to-primary/5)
- **Credits Section**: Light teal background
- **Upgrade Button**: Teal gradient with shadow
- **Theme Toggle**: Light gray background
- **Sign Out**: Light red background
- **Text**: Dark gray/black

### Dark Mode

- **Background**: Dark teal (card color)
- **Header**: Dark teal gradient
- **Credits Section**: Dark teal with primary accent
- **Upgrade Button**: Teal gradient (brighter in dark mode)
- **Theme Toggle**: Dark gray background
- **Sign Out**: Dark red background
- **Text**: Light gray/white

## Plan Tier Badges

### Free Plan

- No badge overlay
- Simple gray ring around profile picture

### Pro Plan

- ⭐ Star icon badge
- Teal ring (ring-teal-400)
- Teal-to-cyan gradient background

### Max Plan

- 👑 Crown icon badge
- Yellow ring (ring-yellow-400)
- Yellow-to-orange gradient background

### Enterprise Plan

- 💎 Gem icon badge
- Cyan ring (ring-cyan-500)
- Green-to-blue gradient background

## Animations

### Modal Entrance

- Slides in from the right (0.3s ease-out)
- Backdrop fades in
- Smooth transition
- Positioned at bottom right, above bottom nav

### Button Interactions

- Hover: Slight scale increase (1.02x)
- Hover: Background color change
- Active: Slight press effect

### Theme Toggle

- Icon changes between Sun (☀️) and Moon (🌙)
- Smooth color transition

## Responsive Behavior

### Mobile (< 640px)

- Modal positioned at bottom right (bottom-20 right-4)
- Width: 320px (w-80)
- Maximum width: calc(100vw - 2rem) to prevent overflow
- Above bottom navigation bar

### Tablet (640px - 1024px)

- Same as mobile
- Modal remains centered

### Desktop (> 1024px)

- Modal is hidden
- Desktop sidebar is used instead

## Interaction States

### Default State

- Bottom navigation visible
- Profile picture shows in Account button
- Modal is closed

### Modal Open State

- Backdrop visible with blur
- Modal slides up from bottom
- Bottom navigation still visible below
- Body scroll may be locked (optional)

### After Action

- **Upgrade Plan**: Navigates to /subscription?tab=plans, modal closes
- **Theme Toggle**: Theme switches, modal stays open
- **Sign Out**: User is logged out, redirected to landing page
- **Close (X or backdrop)**: Modal closes with fade out

## Accessibility Features

- Proper z-index layering
- Click outside to close
- Close button with clear X icon
- Semantic HTML structure
- Proper contrast ratios
- Touch-friendly button sizes (min 44px height)
- Clear visual feedback on interactions

## Technical Specifications

### Z-Index Layers

```
Bottom Navigation: 40
Modal Backdrop: 9998
Modal Content: 9999
```

### Breakpoints

```
Mobile: < 1024px (lg)
Desktop: >= 1024px (lg)
```

### Animation Timing

```
Slide Up: 0.3s ease-out
Fade In: 0.3s ease-out
Hover: 0.2s ease-in-out
```

### Spacing

```
Modal Padding: 1rem (16px)
Button Padding: 0.75rem (12px)
Gap Between Elements: 0.5rem (8px)
```

## User Flow Diagram

```
User on Mobile
    ↓
Taps Profile Picture in Bottom Nav
    ↓
Modal Slides Up
    ↓
User Sees Account Info
    ↓
    ├─→ Taps Upgrade → Routes to Subscription → Modal Closes
    ├─→ Taps Theme Toggle → Theme Changes → Modal Stays Open
    ├─→ Taps Sign Out → Logs Out → Redirects to Landing
    └─→ Taps X or Backdrop → Modal Closes
```

## Implementation Notes

1. **Profile Picture Source**: Auth0 user.picture
2. **User Name Source**: Auth0 user.name (not email)
3. **Plan Tier Source**: userProfileDataState.plan.tier
4. **Credits Source**: creditBalanceState
5. **Theme Source**: useTheme hook (Recoil themeState)

## Testing Scenarios

1. ✅ Open modal on mobile viewport
2. ✅ Verify profile picture displays
3. ✅ Verify plan badge shows correct tier
4. ✅ Verify credits show correct amount
5. ✅ Toggle theme and verify it changes
6. ✅ Click upgrade and verify navigation
7. ✅ Click sign out and verify logout
8. ✅ Close modal with X button
9. ✅ Close modal with backdrop click
10. ✅ Verify modal doesn't appear on desktop
