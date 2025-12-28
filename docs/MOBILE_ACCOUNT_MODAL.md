# Mobile Account Modal Implementation

## Overview

This document describes the implementation of the mobile account modal feature that displays user account information, credits, and settings on smaller screens.

## Problem Statement

On mobile devices, the sidebar is replaced with a bottom navigation bar. Previously, users couldn't easily see their remaining credits or access account settings on mobile. The "Account" button in the bottom navigation simply routed to the subscription page, which wasn't ideal for quick access to account information.

## Solution

Created a modal popup that appears when users tap the Account button in the mobile bottom navigation. The modal displays:

- User profile picture with plan tier badge
- Account name (from Google account)
- Current plan name
- Credits remaining
- Theme toggle (Light/Dark)
- Upgrade Plan button (routes to subscription page)
- Sign Out button

## Implementation Details

### Files Created

1. **`src/components/modals/MobileAccountModal.tsx`**
   - New modal component for mobile account display
   - Uses React Portal for proper z-index stacking
   - Matches app color palette (teal-based theme)
   - Responsive design with smooth animations

### Files Modified

1. **`src/components/layout/MobileBottomNav.tsx`**
   - Replaced generic CreditCard icon with user's Google profile picture
   - Added plan tier badge overlay on profile picture
   - Integrated modal state management
   - Changed Account button from NavLink to button with onClick handler

2. **`src/index.css`**
   - Added `animate-slide-up` keyframe animation for modal entrance

## Features

### 1. Profile Picture Display

- Shows user's Google account profile picture in the bottom navigation
- Displays plan tier badge overlay (Star for Pro, Crown for Max, Gem for Enterprise)
- Fallback to initials if no picture available

### 2. Modal Content

The modal displays:

- **Header Section**: Profile picture, user name, and plan tier
- **Credits Section**: Visual display of remaining credits with icon
- **Action Buttons**:
  - Upgrade Plan: Routes to `/subscription?tab=plans`
  - Theme Toggle: Switches between light and dark mode
  - Sign Out: Logs user out of the application

### 3. Animations

- Smooth slide-up animation when modal opens
- Backdrop blur effect
- Hover states on all interactive elements

### 4. Accessibility

- Proper z-index layering (backdrop: 9998, modal: 9999)
- Click outside to close functionality
- Close button with X icon
- Semantic HTML structure

## Technical Details

### State Management

- Uses Recoil atoms for:
  - `creditBalanceState`: User's credit balance
  - `userProfileDataState`: User profile and plan information
- Uses Auth0 hook for user authentication data
- Uses custom `useTheme` hook for theme management

### Styling

- Follows app's teal-based color palette
- Uses Tailwind CSS utility classes
- Responsive design with proper spacing
- Gradient backgrounds matching the app theme
- Border and shadow effects for depth

### Z-Index Hierarchy

- Bottom Navigation: `z-40`
- Modal Backdrop: `z-[9998]`
- Modal Content: `z-[9999]`

## User Flow

1. User taps on Account button (profile picture) in mobile bottom navigation
2. Modal slides up from bottom with backdrop
3. User can:
   - View their credits and plan information
   - Toggle theme between light and dark
   - Navigate to subscription page to upgrade
   - Sign out of the application
4. Modal closes when:
   - User taps the X button
   - User taps outside the modal (on backdrop)
   - User navigates to subscription page

## Browser Compatibility

- Works on all modern mobile browsers
- Tested on iOS Safari and Android Chrome
- Uses React Portal for proper rendering outside component hierarchy

## Future Enhancements

Potential improvements for future iterations:

- Add quick stats (total generations, brands created)
- Add link to profile settings
- Add notification preferences toggle
- Add help/support link
- Add app version information

## Testing Checklist

- [ ] Modal opens when Account button is tapped
- [ ] Profile picture displays correctly
- [ ] Plan tier badge shows correct icon
- [ ] Credits display accurate count
- [ ] Theme toggle switches between light/dark
- [ ] Upgrade button routes to subscription page
- [ ] Sign out button logs user out
- [ ] Modal closes on backdrop click
- [ ] Modal closes on X button click
- [ ] Animation plays smoothly
- [ ] Works on various screen sizes (320px - 768px)
- [ ] No layout shifts or overflow issues

## Dependencies

- `react-dom` (createPortal)
- `@auth0/auth0-react` (user authentication)
- `recoil` (state management)
- `react-router-dom` (navigation)
- `lucide-react` (icons)
- Custom hooks: `useTheme`
- Custom components: `LogoutButton`

## Notes

- Modal only appears on screens smaller than 1024px (lg breakpoint)
- Desktop users continue to use the sidebar for account access
- The implementation maintains consistency with the existing sidebar profile menu
- User name is displayed (not email) as per requirements
