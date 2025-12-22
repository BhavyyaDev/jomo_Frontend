# Brand Limits & Profile Flow Implementation Summary

## Overview
Implemented brand limit enforcement, first-time user flow, auto-activation, and credit checks using Recoil persistent state.

## Changes Made

### 1. **State Management (atoms.ts)**
- Added `UserProfileData` interface with brands, plan, and credits
- Created `userProfileDataState` - Recoil atom with localStorage persistence for profile data
- Created `activeProfileIdState` - Recoil atom with localStorage persistence for active brand ID
- Both atoms automatically sync with localStorage using Recoil effects

### 2. **Layout.tsx**
- Extended `UserProfile` interface to include `brands` and `plan` fields
- Store full profile data in `userProfileDataState` after fetching from API
- Profile data now globally accessible throughout the app

### 3. **CallbackPage.tsx** 
- After authentication, redirect to `/home`
- HomePage will handle the brand count check to avoid glitches

### 3.1. **HomePage.tsx**
- Check `userProfileData.brands.count === 0` on mount
- If no brands exist, redirect to `/brands/new/0`
- This prevents the glitch of showing home first then redirecting

### 4. **BrandsPage.tsx**
- Use `useRecoilState(activeProfileIdState)` instead of localStorage
- Display brand limit badge: `{brands.count}/{plan.brands_limit}` with Crown icon
- Show plan name below the badge
- Button is NOT disabled - always clickable
- When limit reached, clicking redirects to `/subscription?tab=plans` with toast message
- Responsive design for all devices (mobile, tablet, desktop)

### 5. **BrandFlowContainer.tsx**
- Import `activeProfileIdState` and `useSetRecoilState`
- After successful brand creation/update, auto-activate the brand
- Set `activeProfileId` using Recoil state (automatically persists)
- Brand is immediately active after creation

### 6. **GeneratePage.tsx**
- Added pre-generation checks in `handleStartGeneration`:
  - **Check 1**: Active brand exists? If not → redirect to `/brands`
  - **Check 2**: Credits available? If 0 → redirect to `/subscription?tab=plans`
- Show toast messages for better UX
- Only proceed with generation if all checks pass

### 7. **EmbeddedGenerationFlow.tsx**
- Added credit check in `handleGenerate` before API call
- If `credits.availableCredits === 0`, show toast and redirect to `/subscription?tab=plans`
- Prevents API call when user has no credits

## Key Features

### ✅ First-Time User Experience
- New users without brands are automatically redirected to brand creation
- Seamless onboarding flow

### ✅ Brand Limit Enforcement
- Visual indicator showing current usage vs limit
- Disabled button with upgrade prompt when limit reached
- Automatic redirect to subscription page

### ✅ Auto-Activation
- Newly created brands are automatically set as active
- No manual activation needed for first brand
- Consistent behavior for all brand creations

### ✅ Credit Checks
- Pre-generation validation prevents wasted clicks
- Clear messaging when credits are depleted
- Direct path to subscription upgrade

### ✅ Recoil Persistent State
- Type-safe state management
- Automatic localStorage synchronization
- Reactive UI updates across components
- No manual localStorage calls needed

## API Integration
- Uses existing `/api/auth/profile` endpoint
- No new API calls required
- Profile data structure:
  ```json
  {
    "success": true,
    "profile": {
      "user": { ... },
      "credits": { "availableCredits": 0, ... },
      "brands": { "count": 1 },
      "plan": { "name": "Free", "brands_limit": 1, "tier": "free" }
    }
  }
  ```

## Testing Checklist
- [ ] First-time user redirects to `/brands/new/0`
- [ ] Existing user redirects to `/home`
- [ ] Brand limit badge displays correctly on all devices
- [ ] Create button disabled when limit reached
- [ ] Clicking disabled button redirects to subscription
- [ ] New brand auto-activates after creation
- [ ] Generate page checks for active brand
- [ ] Generate page checks for credits
- [ ] All redirects use `/subscription?tab=plans`

## Files Modified
1. `src/state/atoms.ts` - Added persistent state atoms
2. `src/components/layout/Layout.tsx` - Store profile in Recoil
3. `src/pages/CallbackPage.tsx` - Simplified redirect to home
4. `src/pages/HomePage.tsx` - First-time user redirect check
5. `src/pages/BrandsPage.tsx` - Limit display & enforcement (button not disabled)
6. `src/components/brands/BrandFlowContainer.tsx` - Auto-activation
7. `src/pages/GeneratePage.tsx` - Pre-generation checks
8. `src/components/EmbeddedGenerationFlow.tsx` - Credit check before API call

## Notes
- All changes are minimalistic and follow existing patterns
- Recoil state provides better reactivity than localStorage
- Type-safe implementation with TypeScript
- Responsive UI for mobile, tablet, and desktop
- Clear user feedback with toast messages
