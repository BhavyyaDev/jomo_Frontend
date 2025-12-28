# Mobile Account Modal - Quick Reference

## Component Location

```
src/components/modals/MobileAccountModal.tsx
```

## Usage

```tsx
import { MobileAccountModal } from '../modals/MobileAccountModal';

// In your component
const [isOpen, setIsOpen] = useState(false);

<MobileAccountModal isOpen={isOpen} onClose={() => setIsOpen(false)} />;
```

## Props

| Prop      | Type         | Required | Description                      |
| --------- | ------------ | -------- | -------------------------------- |
| `isOpen`  | `boolean`    | Yes      | Controls modal visibility        |
| `onClose` | `() => void` | Yes      | Callback when modal should close |

## Dependencies

```tsx
// State Management
import { useRecoilValue } from 'recoil';
import { creditBalanceState, userProfileDataState } from '../../state/atoms';

// Authentication
import { useAuth0 } from '@auth0/auth0-react';

// Theme
import { useTheme } from '../../contexts/ThemeProvider';

// Navigation
import { useNavigate } from 'react-router-dom';

// UI
import { createPortal } from 'react-dom';
import { X, Sun, Moon, Zap, CreditCard } from 'lucide-react';
```

## Key Features

- ✅ Displays user profile picture
- ✅ Shows plan tier and credits
- ✅ Theme toggle functionality
- ✅ Navigation to subscription page
- ✅ Sign out functionality
- ✅ Click outside to close
- ✅ Smooth animations

## Styling Classes

```css
/* Modal Container - Bottom Right Position */
.fixed.bottom-20.right-4.z-[9999].w-80

/* Backdrop */
.fixed.inset-0.z-[9998].bg-black/50.backdrop-blur-sm

/* Animation */
.animate-slide-in-right
```

## State Sources

```tsx
// Credits
const creditBalance = useRecoilValue(creditBalanceState);

// User Profile & Plan
const userProfileData = useRecoilValue(userProfileDataState);

// Auth0 User
const { user: auth0User } = useAuth0();

// Theme
const { theme, toggleTheme } = useTheme();
```

## Actions

```tsx
// Navigate to subscription
navigate('/subscription?tab=plans');

// Toggle theme
toggleTheme();

// Close modal
onClose();
```

## Plan Tier Mapping

```tsx
const getPlanLabel = () => {
  const planTier = userProfileData?.plan?.tier || 'free';

  switch (planTier.toLowerCase()) {
    case 'free':
      return 'FREE';
    case 'basic':
      return 'BASIC';
    case 'pro':
      return 'PRO';
    case 'enterprise':
      return 'ENTERPRISE';
    default:
      return planTier.toUpperCase();
  }
};
```

## Responsive Behavior

- **Mobile (< 1024px)**: Modal visible
- **Desktop (>= 1024px)**: Modal hidden, sidebar used instead

## Z-Index Hierarchy

```
Bottom Nav: 40
Backdrop: 9998
Modal: 9999
```

## Animation Timing

```css
/* Slide In Right */
animation: slide-in-right 0.3s ease-out;

/* Keyframes */
@keyframes slide-in-right {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
```

## Common Issues & Solutions

### Issue: Modal not appearing

**Solution**: Check if `isOpen` prop is true and viewport is < 1024px

### Issue: Profile picture not showing

**Solution**: Verify Auth0 user object has `picture` property

### Issue: Credits showing 0

**Solution**: Check if `creditBalanceState` is properly initialized

### Issue: Theme toggle not working

**Solution**: Verify `ThemeProvider` is wrapping the app

### Issue: Modal behind other elements

**Solution**: Check z-index values, modal should be 9999

## Testing Commands

```bash
# Run dev server
npm run dev

# Type check
npx tsc --noEmit

# Lint
npm run lint

# Build
npm run build
```

## Related Files

- `src/components/layout/MobileBottomNav.tsx` - Triggers modal
- `src/components/LogoutButton.tsx` - Sign out button
- `src/contexts/ThemeProvider.tsx` - Theme management
- `src/state/atoms.ts` - State definitions
- `src/index.css` - Animation styles

## API Endpoints Used

- None directly (uses Recoil state)
- Auth0 handles authentication
- Navigation uses React Router

## Browser Support

- ✅ iOS Safari 12+
- ✅ Android Chrome 80+
- ✅ All modern mobile browsers

## Performance Notes

- Uses React Portal for optimal rendering
- Minimal re-renders with Recoil
- Lazy loaded with component
- No heavy computations

## Accessibility

- ✅ Keyboard accessible
- ✅ Screen reader friendly
- ✅ Touch-friendly button sizes
- ✅ Proper contrast ratios
- ✅ Focus management

## Future Enhancements

- [ ] Add profile settings link
- [ ] Add notification preferences
- [ ] Add quick stats display
- [ ] Add help/support link
- [ ] Add app version info
