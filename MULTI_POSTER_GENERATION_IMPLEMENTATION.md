# Multi-Poster Generation Implementation

## Overview
Implemented the ability to generate multiple poster types (wish, cta, awareness) in a single action.

## Changes Made

### 1. **useGenerationService.ts** - Core Service Layer
- Added `posterType?: 'wish' | 'cta' | 'awareness'` parameter to `GenerationRequest` interface
- Updated `generatePoster()` function to accept optional `posterType` parameter
- Created new `generateMultiplePosters()` function that:
  - Accepts an array of poster types
  - Makes parallel API calls for all selected types
  - Returns success/failure counts for better UX feedback
  - Handles partial failures gracefully (continues with successful requests)

### 2. **TemplateCard.tsx** - Hover Generate Button
**Behavior**: Automatically generates all 3 poster types
- Updated to use `generateMultiplePosters()` instead of single `generatePoster()`
- Always generates all 3 types: 'wish', 'cta', 'awareness'
- Credit check: Requires minimum 3 credits before generation
- Button states:
  - Idle: "Generate"
  - Generating: "Generating 3 Posters..." (with spinner)
  - Queued: "3 Posters Queued" (with clock icon)
- Toast notifications:
  - Success: "3 Posters Queued Successfully"
  - Partial: "X of 3 Posters Queued" (warning)
  - Failure: "All Poster Generations Failed" (error)

### 3. **TemplateModal.tsx** - Click to Open Modal
**Behavior**: User selects which poster types to generate
- Added checkbox UI for poster type selection:
  - Wish Poster
  - Call-to-Action Poster
  - Awareness Poster
- All 3 types selected by default
- Dynamic credit display based on selection
- Dynamic button text: "Generate X Poster(s)"
- Credit check: Based on number of selected types
- Generates only selected poster types
- Button disabled when no types selected
- Modal closes after successful generation

### 4. **TemplatesPage.tsx** - Page Updates
- Removed unused `onUseTemplate` prop from MasonryGrid
- Cleaned up unused handler functions

## API Request Format

### Single Poster (with posterType)
```json
{
  "profileId": "profile-123",
  "templateId": "template-456",
  "aiProvider": {
    "llm": "openai",
    "diffusion": "nano_banana"
  },
  "priority": "normal",
  "creditsRequired": 1,
  "posterType": "wish"
}
```

### Multiple Posters (3 parallel requests)
The `generateMultiplePosters()` function makes 3 parallel API calls with posterType values:
- `posterType: "wish"`
- `posterType: "cta"`
- `posterType: "awareness"`

## User Experience

### Template Card (Quick Action)
1. User hovers over template
2. Clicks "Generate" button
3. System checks for 3 credits
4. Automatically generates all 3 poster types in parallel
5. Shows progress: "Generating 3 Posters..."
6. On completion: "3 Posters Queued"
7. Button resets after 5 seconds

### Template Modal (Selective Generation)
1. User clicks on template to open modal
2. Modal shows template preview
3. User sees checkboxes for 3 poster types (all selected by default)
4. User can select/deselect poster types
5. Button shows: "Generate X Poster(s)" based on selection
6. System checks for required credits (1 per poster)
7. Generates only selected poster types in parallel
8. Modal closes on success
9. Toast shows success/failure count

## Error Handling
- **No active brand**: Redirects to brands page
- **Insufficient credits**: Redirects to subscription page with clear message
- **Partial failures**: Continues with successful requests, shows warning toast
- **Complete failure**: Shows error toast, resets button state
- **Network errors**: Caught and displayed to user

## Credit System
- Each poster generation consumes 1 credit
- Template Card: Requires 3 credits (generates all 3 types)
- Template Modal: Requires N credits (N = number of selected types)
- Credits are reserved per API call

## Smart Credit-Based Generation (TemplateCard)

The TemplateCard now intelligently generates posters based on available credits:

### Credit-Based Logic:
- **3+ credits**: Generates all 3 types (wish, awareness, cta)
- **2 credits**: Generates 2 types (wish, awareness)
- **1 credit**: Generates 1 type (wish only)
- **0 credits**: Redirects to subscription/pricing page

### Priority Order:
1. **Wish** (highest priority - always generated if any credits available)
2. **Awareness** (second priority - generated if 2+ credits)
3. **CTA** (third priority - generated if 3+ credits)

This ensures users always get the most important poster types first based on their available credits.

## Modal Opening Behavior

### Desktop:
- Click anywhere on the template card image to open modal
- Hover over card to see generate button overlay
- Click generate button to auto-generate based on credits

### Mobile:
- Click anywhere on the template card to open modal
- Modal shows poster type selection checkboxes

## Testing Checklist
- [x] Template Card generates posters based on available credits
- [x] Template Modal allows selective poster type generation
- [x] Credit checks work correctly (smart allocation for card, N for modal)
- [x] Partial failures handled gracefully
- [x] Toast notifications show correct messages
- [x] Button states update correctly
- [x] Modal opens on card click (both desktop and mobile)
- [x] Modal closes after successful generation
- [x] API receives posterType parameter correctly
- [x] Parallel API calls execute simultaneously
- [x] Error states handled properly
- [x] 0 credits redirects to pricing page

## Future Enhancements
- Add poster type icons/previews in modal
- Show individual poster generation progress
- Allow saving poster type preferences
- Add poster type descriptions/tooltips
- Show credit balance in modal
- Add "Upgrade" button in modal when insufficient credits
