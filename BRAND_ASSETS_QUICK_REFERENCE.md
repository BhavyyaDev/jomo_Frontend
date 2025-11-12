# Brand Assets Quick Reference

## 🎨 Available Assets

### Logos
- `main_logo_teal.svg` - Light mode logo
- `main_logo_white.svg` - Dark mode logo
- `fevicon.png` - Icon/Favicon

### Mascots
- `mascot_teal.svg` - Light mode mascot
- `mascot_white.svg` - Dark mode mascot

## 🚀 Quick Usage

### Logo Component
```tsx
import { Logo } from '@/components/ui';

// Full logo (auto-switches with theme)
<Logo variant="full" className="h-8" />

// Icon only
<Logo variant="icon" className="h-8 w-8" />
```

### Mascot Component
```tsx
import { Mascot } from '@/components/ui';

// Loading state (animated)
<Mascot size="lg" animate={true} />

// Error state (static)
<Mascot size="md" animate={false} />
```

### Spinner (uses Mascot automatically)
```tsx
import { Spinner } from '@/components/ui';

<Spinner size="md" />
```

## 📍 Where Assets Are Used

### Logo
- ✅ Sidebar (full when expanded, icon when collapsed)
- ✅ Header (full logo)
- ✅ Login page (full logo)
- ✅ Callback page (icon)
- ✅ Browser tab (favicon)

### Mascot
- ✅ All loading states (via Spinner)
- ✅ Page loader (2xl size)
- ✅ Error boundaries (lg size)
- ✅ Error pages (lg-xl size: subscription errors, brand not found)
- ✅ Empty states (xl size: no posters, no templates, no brands)

## 🎭 Theme Behavior

Both Logo and Mascot components automatically switch based on theme:
- **Light Mode** → Teal assets
- **Dark Mode** → White assets

**Instant Updates**: Components use React state and useEffect to update immediately when theme changes - no page reload needed!

## 📏 Size Options

### Logo
- Use `className` for custom sizing
- **Sidebar Expanded**: `h-20` (80px)
- **Sidebar Collapsed**: `h-6 w-6` (24px)
- **Header**: `h-14 sm:h-18 md:h-20` (56-80px)
- **Login Page**: `h-20 sm:h-24` (80-96px)
- **Callback Page**: `w-32 h-32` (128px)

### Mascot
- `sm` - 24x24 (96px)
- `md` - 32x32 (128px)
- `lg` - 48x48 (192px)
- `xl` - 64x64 (256px)
- `2xl` - 80x80 (320px)

## ✨ Animation

Mascot supports optional bounce animation:
```tsx
// Animated (for loading)
<Mascot animate={true} />

// Static (for errors)
<Mascot animate={false} />
```

## 🔧 Customization

Both components accept standard props:
```tsx
<Logo 
  variant="full" 
  className="h-10 opacity-80 hover:opacity-100" 
  onClick={() => navigate('/')}
/>

<Mascot 
  size="lg" 
  animate={true}
  className="filter drop-shadow-lg"
/>
```

## 📦 Build Output

- SVG assets are bundled into JavaScript
- PNG favicon is copied to `/fevicon.png`
- All assets are optimized during build

## 🧪 Testing

To test theme switching:
1. Toggle theme in app
2. Verify logo/mascot colors change
3. Check sidebar collapse/expand
4. Test loading states
5. Trigger error states

## 📝 Notes

- Assets are in `src/assets/`
- Components are in `src/components/ui/`
- All exports available from `@/components/ui`
- No breaking changes to existing code
- Fully accessible with proper ARIA labels
