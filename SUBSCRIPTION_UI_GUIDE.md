# Subscription UI - Visual Guide

## Page Structure

### For Users WITH Active Subscription

```
┌─────────────────────────────────────────────────────────────┐
│  Subscription Page                                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┬──────────────────────┐                   │
│  │ All Plans    │ Manage Subscription  │  ← Tab Navigation │
│  └──────────────┴──────────────────────┘                   │
│  ═══════════════                         ← Active indicator│
│                                                             │
│  [Content changes based on active tab]                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Tab 1: "All Plans"
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              [Monthly] [Annually]                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  Choose the Perfect Plan for You                           │
│  Subtitle text...                                          │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │ ✓ ACTIVE    │  │             │  │             │       │
│  │   PLAN      │  │             │  │             │       │
│  ├─────────────┤  ├─────────────┤  ├─────────────┤       │
│  │   [Icon]    │  │   [Icon]    │  │   [Icon]    │       │
│  │             │  │             │  │             │       │
│  │ Free Plan   │  │ Basic Plan  │  │ Premium     │       │
│  │ Description │  │ Description │  │ Description │       │
│  │             │  │             │  │             │       │
│  │ ₹0 /month   │  │ ₹999 /month │  │ ₹2999 /mo   │       │
│  │             │  │             │  │             │       │
│  │ [Current]   │  │ [Upgrade]   │  │ [Upgrade]   │  ← Functional!
│  │             │  │             │  │             │       │
│  │ Features... │  │ Features... │  │ Features... │       │
│  └─────────────┘  └─────────────┘  └─────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Tab 2: "Manage Subscription"
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│         Manage Your Subscription                           │
│         View your current plan details...                  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                              ┌──────────────────┐    │  │
│  │                              │ ✓ Active Plan    │    │  │
│  │  ┌────────────────────────┐  └──────────────────┘    │  │
│  │  │                        │                          │  │
│  │  │       [Icon]           │  ← Gradient header       │  │
│  │  │                        │                          │  │
│  │  └────────────────────────┘                          │  │
│  │                                                       │  │
│  │  Basic Plan                                          │  │
│  │  Perfect for small teams...                          │  │
│  │                                                       │  │
│  │  ₹999.00 / month                                     │  │
│  │                                                       │  │
│  │  ┌─────────────────────────────────────────────┐    │  │
│  │  │ 📅 Current Period                           │    │  │
│  │  │    Jan 1, 2025 - Feb 1, 2025                │    │  │
│  │  └─────────────────────────────────────────────┘    │  │
│  │                                                       │  │
│  │  ┌─────────────────────────────────────────────┐    │  │
│  │  │ 💳 Status                                    │    │  │
│  │  │    Active                                    │    │  │
│  │  └─────────────────────────────────────────────┘    │  │
│  │                                                       │  │
│  │  Plan Limits:                                        │  │
│  │  ✓ 5 editors, 25 guest commenters                   │  │
│  │  ✓ 10,000 video minutes per month                   │  │
│  │                                                       │  │
│  │  ┌──────────────────┐  ┌──────────────────┐        │  │
│  │  │  Change Plan     │  │  Cancel Sub      │        │  │
│  │  └──────────────────┘  └──────────────────┘        │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### For Users WITHOUT Subscription

```
┌─────────────────────────────────────────────────────────────┐
│  Subscription Page                                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  (No tabs - directly shows all plans)                      │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              [Monthly] [Annually]                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  Choose the Perfect Plan for You                           │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │             │  │ ⭐ MOST     │  │             │       │
│  │             │  │   POPULAR   │  │             │       │
│  ├─────────────┤  ├─────────────┤  ├─────────────┤       │
│  │   [Icon]    │  │   [Icon]    │  │   [Icon]    │       │
│  │ Free Plan   │  │ Basic Plan  │  │ Premium     │       │
│  │ [Upgrade]   │  │ [Upgrade]   │  │ [Upgrade]   │  ← All functional!
│  └─────────────┘  └─────────────┘  └─────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Button States

### In "All Plans" Tab

| Plan Status | Button Text | Button Style | Clickable |
|------------|-------------|--------------|-----------|
| Current Plan | "Current Plan" | Gray, disabled | No |
| Other Plans | "Upgrade" | Gradient/Outlined | Yes ✓ |
| Enterprise | "Book Demo" | Outlined | Yes ✓ |

### In "Manage" Tab

| Button | Action | Style |
|--------|--------|-------|
| Change Plan | Switch to "All Plans" tab | Teal gradient |
| Cancel Subscription | Open cancel modal | Outlined |
| Cancel (if scheduled) | Disabled | Gray |

## Visual Indicators

### Active Plan Badge
```
┌─────────────────────┐
│ ✓ ACTIVE PLAN      │  ← Green gradient
└─────────────────────┘
```

### Most Popular Badge (when not active)
```
┌─────────────────────┐
│ ⭐ MOST POPULAR    │  ← Teal gradient
└─────────────────────┘
```

### Status Indicators in Manage Tab
```
📅 Calendar icon - Billing period
💳 Credit card icon - Status
⚠️ Alert icon - Warnings/notices
```

## Color Scheme by Tier

| Tier | Gradient | Glow Color |
|------|----------|------------|
| Free | Blue → Purple → Blue | Blue |
| Basic | Pink → Purple → Blue | Purple |
| Premium | Teal → Teal → Teal | Teal |
| Enterprise | Emerald → Emerald | Emerald |

## Responsive Behavior

### Desktop (lg)
- 3 columns for plan cards
- Full-width manage card
- Side-by-side action buttons

### Tablet (sm-md)
- 2 columns for plan cards
- Full-width manage card
- Side-by-side action buttons

### Mobile (< sm)
- 1 column for plan cards
- Full-width manage card
- Stacked action buttons
- Smaller text sizes
- Compact spacing

## Interaction Flow

### Upgrading from Plans Tab
```
1. User clicks "Upgrade" on a plan
   ↓
2. onPlanSelect(planId) called
   ↓
3. Plan change modal opens
   ↓
4. User confirms upgrade
   ↓
5. API call made
   ↓
6. Success → Refresh data → Switch to "Manage" tab
```

### Changing Plan from Manage Tab
```
1. User clicks "Change Plan"
   ↓
2. Switch to "All Plans" tab
   ↓
3. User selects new plan
   ↓
4. (Same flow as above)
```

### Canceling Subscription
```
1. User clicks "Cancel Subscription"
   ↓
2. Cancel modal opens
   ↓
3. User confirms cancellation
   ↓
4. API call made
   ↓
5. Success → Refresh data → Stay on "Manage" tab
   ↓
6. Warning banner shows cancellation notice
```

## Animations

- **Fade-in:** Page load, tab switch
- **Pulse:** Background orbs
- **Hover scale:** Card hover (1.05x)
- **Glow:** Card hover effect
- **Slide:** Tab indicator
- **Bounce:** Save/Popular badges

## Accessibility

- Tab navigation with keyboard
- ARIA labels on all interactive elements
- Focus indicators
- Screen reader friendly
- Touch-friendly button sizes (min 44px)
- High contrast text
- Semantic HTML structure
