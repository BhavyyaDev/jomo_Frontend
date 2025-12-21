# Performance Optimization Guide

This document outlines all performance optimizations implemented for the JOMO landing page and provides guidelines for maintaining optimal performance.

## Overview

The landing page has been optimized to achieve:
- **Lighthouse Performance Score**: 90+
- **First Contentful Paint (FCP)**: < 1.8s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **First Input Delay (FID)**: < 100ms

## Implemented Optimizations

### 1. Image Optimization

#### OptimizedImage Component
Location: `src/components/landing/OptimizedImage.tsx`

Features:
- **Lazy Loading**: Images below the fold are loaded only when they enter the viewport
- **WebP Format**: Automatically serves WebP images with PNG/JPG fallback
- **Responsive Images**: Uses `srcset` to serve appropriately sized images for different devices
- **Preloading**: Critical hero images are preloaded for instant display
- **Blur-up Effect**: Smooth loading transition with placeholder

Usage:
```tsx
<OptimizedImage
  src="/images/poster.jpg"
  alt="Festival poster"
  priority={false} // Set to true for above-the-fold images
  aspectRatio="square"
  sizes="(max-width: 768px) 50vw, 33vw"
/>
```

#### Image Optimization Checklist
- ✅ Hero images (first 4): `priority={true}` - preloaded
- ✅ Template gallery images: `priority={false}` - lazy loaded
- ✅ Modal images: `priority={true}` - loaded when modal opens
- ✅ All images use responsive srcset
- ✅ WebP format with fallback

### 2. Code Splitting

#### Lazy Loading Routes
Location: `src/App.tsx`

All heavy page components are lazy loaded:
```tsx
const LandingPagePublic = lazy(() => import('./pages/LandingPagePublic'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
// ... other pages
```

Benefits:
- Reduces initial bundle size
- Faster initial page load
- Better caching (unchanged routes don't need re-download)

#### Dynamic Modal Imports
Location: `src/components/landing/TemplateGallerySection.tsx`

Modals are loaded only when opened:
```tsx
const TemplateDetailModal = lazy(() => 
  Promise.resolve({ default: TemplateDetailModalComponent })
);
```

### 3. Bundle Optimization

#### Vite Configuration
Location: `vite.config.ts`

Optimizations:
- **Manual Chunks**: Vendor code split into separate chunks for better caching
  - `react-vendor`: React core libraries
  - `auth-vendor`: Auth0 authentication
  - `ui-vendor`: UI libraries (lucide-react, sonner)
  - `state-vendor`: State management (recoil)
  - `landing`: All landing page components in separate chunk

- **Minification**: Terser minification with console.log removal in production
- **Tree Shaking**: Automatic removal of unused code
- **Dependency Optimization**: Pre-bundled dependencies for faster dev server

#### Tailwind CSS Optimization
Location: `tailwind.config.js`

- **Content Paths**: Properly configured to scan all component files
- **Purge**: Automatically removes unused CSS classes in production
- **JIT Mode**: Just-in-time compilation for minimal CSS bundle

### 4. Performance Monitoring

#### Performance Monitor Utility
Location: `src/utils/performanceMonitor.ts`

Tracks Core Web Vitals:
- **LCP** (Largest Contentful Paint)
- **FID** (First Input Delay)
- **CLS** (Cumulative Layout Shift)
- **FCP** (First Contentful Paint)
- **TTFB** (Time to First Byte)

Usage:
```tsx
import { initPerformanceMonitoring } from '@/utils/performanceMonitor';

// In your component
useEffect(() => {
  initPerformanceMonitoring();
}, []);
```

Metrics are logged to console in development and can be sent to analytics in production.

## Build Analysis

### Running Bundle Analysis

```bash
# Build and analyze bundle
npm run build:analyze
```

This will:
1. Build the production bundle
2. Analyze all JS and CSS files
3. Report sizes and warnings
4. Provide optimization recommendations

### Bundle Size Targets

| Asset Type | Target | Warning Threshold |
|------------|--------|-------------------|
| Individual JS chunk | < 500 KB | > 500 KB |
| Individual CSS file | < 100 KB | > 100 KB |
| Total initial load | < 1 MB | > 1 MB |

## Performance Testing

### Lighthouse Testing

```bash
# Build and preview
npm run build
npm run preview

# Open Chrome DevTools
# Navigate to Lighthouse tab
# Run audit for Performance, Accessibility, Best Practices, SEO
```

Target Scores:
- Performance: 90+
- Accessibility: 95+
- Best Practices: 90+
- SEO: 90+

### Manual Testing Checklist

- [ ] Test on slow 3G connection (Chrome DevTools Network throttling)
- [ ] Test on mobile devices (real devices, not just emulator)
- [ ] Verify images load progressively
- [ ] Check for layout shifts during load
- [ ] Verify lazy loading works (images load as you scroll)
- [ ] Test modal loading (should be instant after first open)
- [ ] Check bundle sizes with `npm run build:analyze`

## Best Practices

### Adding New Images

1. **Optimize images before adding**:
   ```bash
   # Use tools like ImageOptim, Squoosh, or Sharp
   # Target: < 100 KB per image
   ```

2. **Use OptimizedImage component**:
   ```tsx
   <OptimizedImage
     src="/images/new-image.jpg"
     alt="Descriptive alt text"
     priority={false} // Only true for above-the-fold
     aspectRatio="square"
   />
   ```

3. **Provide multiple sizes**:
   - Create responsive versions: 320w, 640w, 1024w, 1920w
   - Name them: `image-320w.jpg`, `image-640w.jpg`, etc.

### Adding New Components

1. **Keep components small**: Split large components into smaller ones
2. **Use lazy loading for heavy components**:
   ```tsx
   const HeavyComponent = lazy(() => import('./HeavyComponent'));
   ```

3. **Avoid importing entire libraries**:
   ```tsx
   // ❌ Bad
   import _ from 'lodash';
   
   // ✅ Good
   import debounce from 'lodash/debounce';
   ```

### Adding New Dependencies

1. **Check bundle size impact**:
   ```bash
   npm install <package>
   npm run build:analyze
   ```

2. **Consider alternatives**:
   - Use native browser APIs when possible
   - Choose smaller libraries (e.g., `date-fns` over `moment`)
   - Use tree-shakeable libraries

3. **Add to manual chunks if large**:
   ```ts
   // In vite.config.ts
   manualChunks: {
     'new-vendor': ['large-package'],
   }
   ```

## Monitoring in Production

### Setting Up Analytics

1. **Google Analytics 4**:
   ```tsx
   // In performanceMonitor.ts
   window.gtag?.('event', metric.name, {
     value: metric.value,
     metric_rating: metric.rating,
   });
   ```

2. **Sentry Performance Monitoring**:
   ```tsx
   import * as Sentry from '@sentry/react';
   
   Sentry.init({
     dsn: 'YOUR_DSN',
     integrations: [new Sentry.BrowserTracing()],
     tracesSampleRate: 0.1,
   });
   ```

### Performance Budgets

Set up performance budgets in CI/CD:

```json
// budget.json
{
  "budgets": [
    {
      "path": "dist/assets/*.js",
      "maxSize": "500kb"
    },
    {
      "path": "dist/assets/*.css",
      "maxSize": "100kb"
    }
  ]
}
```

## Troubleshooting

### Large Bundle Size

1. **Analyze bundle composition**:
   ```bash
   npm run build:analyze
   ```

2. **Check for duplicate dependencies**:
   ```bash
   npm ls <package-name>
   ```

3. **Review imports**:
   - Ensure tree-shaking is working
   - Remove unused imports
   - Use dynamic imports for heavy components

### Slow Image Loading

1. **Check image sizes**: Should be < 100 KB each
2. **Verify lazy loading**: Images should load as you scroll
3. **Check network**: Test on slow connection
4. **Verify WebP support**: Check browser DevTools Network tab

### Poor Lighthouse Score

1. **Performance < 90**:
   - Check bundle size
   - Verify code splitting
   - Review image optimization
   - Check for render-blocking resources

2. **Accessibility < 95**:
   - Add missing alt text
   - Verify color contrast
   - Check keyboard navigation
   - Add ARIA labels

3. **Best Practices < 90**:
   - Fix console errors
   - Update dependencies
   - Use HTTPS
   - Optimize images

## Resources

- [Web Vitals](https://web.dev/vitals/)
- [Lighthouse Documentation](https://developers.google.com/web/tools/lighthouse)
- [Vite Performance Guide](https://vitejs.dev/guide/performance.html)
- [React Performance Optimization](https://react.dev/learn/render-and-commit)
- [Image Optimization Guide](https://web.dev/fast/#optimize-your-images)

## Maintenance

### Regular Tasks

- **Weekly**: Run `npm run build:analyze` and check for size increases
- **Monthly**: Run Lighthouse audit and compare scores
- **Quarterly**: Review and update dependencies
- **Before Release**: Full performance audit on staging environment

### Performance Regression Prevention

1. Add bundle size checks to CI/CD
2. Set up performance monitoring alerts
3. Review performance impact of new features
4. Maintain performance documentation

---

Last Updated: November 2024
Maintained by: JOMO Development Team
