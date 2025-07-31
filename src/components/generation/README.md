# Embedded Generation Workflow

This directory contains the modern, embedded poster generation workflow components that provide a seamless user experience with smooth animations and responsive design.

## Overview

The embedded generation workflow replaces the modal-based approach with an in-page experience that guides users through poster creation with modern UX patterns and smooth transitions.

## Components

### Core Flow Component

- **`EmbeddedGenerationFlow.tsx`** - Main orchestrator component that manages the entire generation workflow with step-by-step navigation and animations.

### Step Components

- **`EmbeddedProfileSelector.tsx`** - Business profile selection with visual previews and brand color displays
- **`EmbeddedTemplateSelector.tsx`** - Template browsing with masonry layout, search, and filtering
- **`EmbeddedCostCalculator.tsx`** - Cost breakdown and confirmation with credit balance validation
- **`EmbeddedGenerationProgress.tsx`** - Real-time progress tracking with visual indicators
- **`EmbeddedGenerationResult.tsx`** - Result display with download and sharing options

## Features

### Modern UX Design
- **Step-by-step Progress**: Visual progress indicator with animated transitions
- **Smooth Animations**: Framer Motion powered animations for all interactions
- **Responsive Layout**: Optimized for desktop, tablet, and mobile devices
- **Accessibility**: Full keyboard navigation and screen reader support

### Enhanced Template Selection
- **Masonry Grid Layout**: Pinterest-style layout with varied image heights
- **Advanced Filtering**: Category, business type, and color filters
- **Real-time Search**: Instant search with debounced API calls
- **Infinite Scroll**: Automatic loading of more templates as user scrolls

### Interactive Elements
- **Hover Effects**: Subtle animations on cards and buttons
- **Selection States**: Clear visual feedback for selected items
- **Loading States**: Skeleton loaders and progress indicators
- **Error Handling**: Graceful error states with retry options

## Usage

### Basic Implementation

```tsx
import { EmbeddedGenerationFlow } from '../components/EmbeddedGenerationFlow';

function GeneratePage() {
  const [showFlow, setShowFlow] = useState(false);

  return (
    <div>
      {showFlow ? (
        <EmbeddedGenerationFlow
          onComplete={() => setShowFlow(false)}
        />
      ) : (
        <button onClick={() => setShowFlow(true)}>
          Start Generation
        </button>
      )}
    </div>
  );
}
```

### With URL Parameters

```tsx
<EmbeddedGenerationFlow
  initialTemplateId={templateId}
  initialProfileId={profileId}
  onComplete={handleComplete}
/>
```

## Step Flow

1. **Profile Selection** - Choose business profile with brand preview
2. **Template Selection** - Browse and filter templates with advanced search
3. **Cost Confirmation** - Review cost breakdown and confirm generation
4. **Generation Progress** - Real-time progress with estimated completion time
5. **Result Display** - Download and share generated poster

## Animations

### Page Transitions
- **Slide Animations**: Smooth left/right transitions between steps
- **Fade Effects**: Opacity transitions for content changes
- **Scale Animations**: Subtle scale effects for interactive elements

### Interactive Feedback
- **Hover States**: Scale and shadow effects on cards
- **Selection Indicators**: Animated checkmarks and borders
- **Loading States**: Rotating spinners and progress bars

### Progress Indicators
- **Step Completion**: Animated checkmarks for completed steps
- **Progress Line**: Animated progress line connecting steps
- **Status Icons**: Context-aware icons for each step state

## Responsive Design

### Breakpoints
- **Mobile**: Single column layout with touch-optimized interactions
- **Tablet**: Two-column template grid with adjusted spacing
- **Desktop**: Three-column template grid with full feature set

### Mobile Optimizations
- **Touch Targets**: Minimum 44px touch targets for all interactive elements
- **Swipe Gestures**: Optional swipe navigation between steps
- **Viewport Optimization**: Proper viewport meta tags and responsive images

## Performance

### Optimization Techniques
- **Lazy Loading**: Templates loaded on demand with intersection observer
- **Image Optimization**: Responsive images with proper sizing
- **Code Splitting**: Dynamic imports for heavy components
- **Memoization**: React.memo and useMemo for expensive operations

### Bundle Size
- **Tree Shaking**: Only used Framer Motion components are included
- **Compression**: Gzip compression for production builds
- **Caching**: Proper cache headers for static assets

## Testing

### Test Coverage
- **Unit Tests**: Individual component testing with React Testing Library
- **Integration Tests**: Full workflow testing with user interactions
- **Visual Tests**: Screenshot testing for UI consistency
- **Accessibility Tests**: ARIA compliance and keyboard navigation

### Test Files
- `EmbeddedGenerationFlow.test.tsx` - Main flow component tests
- `EmbeddedProfileSelector.test.tsx` - Profile selection tests
- `EmbeddedTemplateSelector.test.tsx` - Template browsing tests
- `EmbeddedCostCalculator.test.tsx` - Cost calculation tests

## Browser Support

### Modern Browsers
- **Chrome**: 88+
- **Firefox**: 85+
- **Safari**: 14+
- **Edge**: 88+

### Fallbacks
- **CSS Grid**: Flexbox fallback for older browsers
- **Animations**: Reduced motion support for accessibility
- **Images**: WebP with JPEG fallbacks

## Accessibility

### WCAG Compliance
- **Level AA**: Full WCAG 2.1 AA compliance
- **Keyboard Navigation**: Tab order and focus management
- **Screen Readers**: Proper ARIA labels and descriptions
- **Color Contrast**: Minimum 4.5:1 contrast ratio

### Features
- **Focus Indicators**: Clear focus outlines for keyboard users
- **Alt Text**: Descriptive alt text for all images
- **Semantic HTML**: Proper heading hierarchy and landmarks
- **Reduced Motion**: Respects prefers-reduced-motion setting

## Future Enhancements

### Planned Features
- **Template Customization**: In-flow template editing capabilities
- **Batch Generation**: Generate multiple posters simultaneously
- **Template Favorites**: Save and organize favorite templates
- **Generation History**: Detailed history with regeneration options

### Performance Improvements
- **Virtual Scrolling**: For large template collections
- **Service Worker**: Offline template caching
- **WebP Images**: Modern image format support
- **Prefetching**: Intelligent resource prefetching