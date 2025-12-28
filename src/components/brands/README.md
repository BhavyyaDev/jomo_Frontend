# Brand Components

This directory contains components for the Brand Kit redesign feature.

## Components

### BrandKitModal

A comprehensive modal component for viewing and editing brand profiles.

**Features:**

- View mode: Display all brand information (logo, name, tagline, description, colors, typography, products, address)
- Edit mode: Make fields editable with change detection
- Theme support: Automatically adapts to light/dark theme
- Responsive design: Works on mobile, tablet, and desktop
- API integration: Calls Profile_Service for updates
- Toast notifications: Success and error feedback

**Props:**

```typescript
interface BrandKitModalProps {
  brand: BusinessProfile;
  onClose: () => void;
  onUpdate: (updatedBrand: BusinessProfile) => void;
}
```

**Usage:**

```tsx
import { BrandKitModal } from './components/brands';

<BrandKitModal
  brand={selectedBrand}
  onClose={() => setViewingBrandId(null)}
  onUpdate={updatedBrand => {
    // Update brand in state
    setBrands(prev =>
      prev.map(b => (b.id === updatedBrand.id ? updatedBrand : b))
    );
  }}
/>;
```

**Edit Mode Features:**

- Description: Editable textarea
- Colors: Color pickers for primary, secondary, and accent colors
- Typography: Add/remove fonts (max 2)
- Products: Add/remove products (max 5)
- Address: Editable textarea
- Change detection: Save button only enabled when changes are made
- Cancel: Reverts all changes

**Requirements Validated:**

- 18.1-18.11: View mode display
- 19.1-19.10: Edit mode functionality
- 20.1-20.8: Save changes with API integration
- 22.9: Theme support

### BrandIcons

Icon components used throughout the brand components.

**Available Icons:**

- IconPlus
- IconCheck
- IconEdit
- IconTrash
- IconArrowLeft
- IconPin

## Implementation Notes

- Uses Recoil for theme state management
- Integrates with useProfileService hook for API calls
- Uses toast notifications from utils/toast
- Follows the design specifications from the brand kit redesign folder
- Implements proper error handling with generic user-facing messages
- Locks body scroll when modal is open
