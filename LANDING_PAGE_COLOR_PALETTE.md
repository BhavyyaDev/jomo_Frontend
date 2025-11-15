# Landing Page Color Palette

## 🎨 Brand Colors

### Primary - Teal
Your main brand color is **Teal (#008080)** - a professional, trustworthy color that conveys innovation and reliability.

```
Teal Scale:
50:  #f0fdfa  (Lightest - backgrounds)
100: #ccfbf1  (Very light - subtle backgrounds)
200: #99f6e4  (Light - hover states)
300: #5eead4  (Medium light - accents)
400: #2dd4bf  (Medium - interactive elements)
500: #14b8a6  (Standard - buttons, links)
600: #008080  ⭐ MAIN BRAND COLOR
700: #0f766e  (Dark - text on light backgrounds)
800: #115e59  (Darker - emphasis)
900: #134e4a  (Darkest - strong emphasis)
```

### Secondary - Cyan
Used as a complementary accent to teal for gradients and highlights.

```
Cyan Scale:
400: #22d3ee  (Bright cyan for gradients)
```

---

## 🌞 Light Mode Palette

### Backgrounds
```css
/* Primary Background */
bg-white                    /* #ffffff - Main background */
bg-gray-50                  /* #f9fafb - Card backgrounds */
bg-teal-50                  /* #f0fdfa - Subtle teal tint */

/* Gradient Backgrounds */
from-white via-teal-50 to-teal-100
from-teal-400/30 via-teal-500/20 to-transparent
```

### Text Colors
```css
/* Primary Text */
text-gray-900               /* #111827 - Headings, important text */
text-gray-700               /* #374151 - Body text */
text-gray-600               /* #4b5563 - Secondary text */
text-gray-500               /* #6b7280 - Muted text */

/* Brand Text */
text-teal-600               /* #008080 - Links, CTAs */
text-teal-700               /* #0f766e - Hover states */
```

### Interactive Elements
```css
/* Buttons - Primary */
bg-teal-600                 /* #008080 - Default */
hover:bg-teal-500           /* #14b8a6 - Hover */
focus:ring-teal-500         /* #14b8a6 - Focus ring */

/* Buttons - Secondary */
bg-white                    /* #ffffff - Default */
border-gray-300             /* #d1d5db - Border */
hover:border-teal-500       /* #14b8a6 - Hover border */
hover:bg-gray-50            /* #f9fafb - Hover background */
```

### Borders & Dividers
```css
border-gray-200             /* #e5e7eb - Subtle borders */
border-gray-300             /* #d1d5db - Standard borders */
border-teal-200             /* #99f6e4 - Teal accents */
```

### Problem Section (Red/Orange for pain points)
```css
/* Icon Backgrounds */
bg-red-100                  /* #fee2e2 - Light red background */
text-red-600                /* #dc2626 - Red icons */

/* Decorative */
from-red-500/5              /* Very subtle red gradient */
```

### Shadows
```css
shadow-lg                   /* Standard elevation */
shadow-xl                   /* High elevation */
shadow-teal-500/30          /* Teal glow on hover */
shadow-gray-200/50          /* Subtle card shadows */
```

---

## 🌙 Dark Mode Palette

### Backgrounds
```css
/* Primary Background */
bg-black                    /* #000000 - Main background */
bg-gray-900                 /* #111827 - Card backgrounds */
bg-gray-950                 /* #030712 - Deeper backgrounds */

/* Teal-tinted Backgrounds */
bg-white/10                 /* Translucent white overlay */
bg-white/5                  /* Very subtle overlay */
```

### Text Colors
```css
/* Primary Text */
text-white                  /* #ffffff - Headings, important text */
text-gray-200               /* #e5e7eb - Body text */
text-gray-300               /* #d1d5db - Secondary text */
text-gray-400               /* #9ca3af - Muted text */

/* Brand Text */
text-teal-400               /* #2dd4bf - Links, CTAs */
text-teal-300               /* #5eead4 - Hover states */
```

### Interactive Elements
```css
/* Buttons - Primary */
bg-teal-600                 /* #008080 - Default */
hover:bg-teal-500           /* #14b8a6 - Hover */
focus:ring-teal-400         /* #2dd4bf - Focus ring */

/* Buttons - Secondary */
bg-white/10                 /* Translucent white */
border-white/30             /* Translucent border */
hover:bg-white/20           /* Hover state */
```

### Borders & Dividers
```css
border-gray-800             /* #1f2937 - Subtle borders */
border-white/10             /* Translucent borders */
border-white/20             /* More visible borders */
```

### Problem Section (Red/Orange for pain points)
```css
/* Icon Backgrounds */
bg-red-900/20               /* #7f1d1d with 20% opacity */
text-red-400                /* #f87171 - Red icons */

/* Decorative */
from-red-500/5              /* Very subtle red gradient */
```

### Shadows
```css
shadow-gray-900/50          /* Dark card shadows */
shadow-black/30             /* Deeper shadows */
shadow-teal-500/30          /* Teal glow on hover */
```

### Gradient Overlays
```css
/* Teal Gradients */
from-teal-400/40 via-teal-500/30 to-transparent
from-teal-950 via-teal-900 to-teal-800

/* Cyan Accents */
from-cyan-400/30 dark:via-teal-400/30
```

---

## 🎯 Usage Guidelines

### Hero Section
- **Background**: White (light) / Black (dark) with teal gradient orbs
- **Primary CTA**: Teal-600 background with white text
- **Secondary CTA**: White background (light) / White/10 (dark) with borders
- **Trust Badge**: Teal-50/80 background (light) / White/10 (dark)
- **Showcase Grid**: Teal gradient background with translucent overlays

### Problem Section
- **Background**: White (light) / Black (dark)
- **Cards**: Gray-50 (light) / Gray-900 (dark)
- **Icons**: Red-100 background with Red-600 icons (light) / Red-900/20 with Red-400 (dark)
- **Hover**: Shadow-lg with subtle lift

### General Sections
- **Backgrounds**: Alternate between white and gray-50 (light) / black and gray-900 (dark)
- **Text Hierarchy**: 
  - H1/H2: Gray-900 (light) / White (dark)
  - Body: Gray-700 (light) / Gray-300 (dark)
  - Muted: Gray-600 (light) / Gray-400 (dark)

---

## 🔧 CSS Variables (from index.css)

### Light Mode
```css
--background: 0 0% 100%;           /* White */
--foreground: 174 15% 15%;         /* Dark teal-gray */
--primary: 174 100% 29%;           /* Teal-600 */
--accent: 174 60% 50%;             /* Bright teal */
--border: 174 20% 88%;             /* Light teal-gray */
```

### Dark Mode
```css
--background: 174 25% 8%;          /* Very dark teal */
--foreground: 174 15% 90%;         /* Light teal-gray */
--primary: 174 80% 40%;            /* Bright teal */
--accent: 174 70% 45%;             /* Vibrant teal */
--border: 174 15% 20%;             /* Dark teal-gray */
```

---

## 📱 Accessibility Notes

1. **Contrast Ratios**: All text colors meet WCAG AA standards
   - Gray-900 on white: 16.1:1 (AAA)
   - Gray-700 on white: 10.7:1 (AAA)
   - White on Teal-600: 4.8:1 (AA)

2. **Focus States**: All interactive elements have visible focus rings
   - Light mode: `ring-teal-600`
   - Dark mode: `ring-teal-400`

3. **Color Blindness**: Teal is distinguishable for most types of color blindness
   - Red problem indicators provide additional context through icons and text

---

## 🎨 Quick Reference

### Most Used Combinations

**Light Mode:**
```
Background: bg-white
Text: text-gray-900
Accent: text-teal-600
Button: bg-teal-600 text-white
Card: bg-gray-50 border-gray-200
```

**Dark Mode:**
```
Background: bg-black
Text: text-white
Accent: text-teal-400
Button: bg-teal-600 text-white
Card: bg-gray-900 border-gray-800
```

---

## 💡 Design Philosophy

Your landing page uses a **minimalist, professional aesthetic** with:
- **Teal (#008080)** as the primary brand color - trustworthy and modern
- **Clean whites and grays** for backgrounds and text
- **Red accents** for problem/pain point indicators
- **Subtle gradients** for depth without overwhelming
- **High contrast** for readability in both modes
- **Smooth transitions** between light and dark themes
