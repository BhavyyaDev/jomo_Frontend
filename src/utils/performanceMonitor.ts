/**
 * Performance Monitoring Utilities
 *
 * Utilities for tracking and reporting web vitals and performance metrics.
 * Helps ensure the landing page meets performance targets.
 *
 * @module performanceMonitor
 */

/**
 * Core Web Vitals thresholds (in milliseconds)
 */
export const WEB_VITALS_THRESHOLDS = {
  // Largest Contentful Paint - measures loading performance
  LCP: {
    good: 2500,
    needsImprovement: 4000,
  },
  // First Input Delay - measures interactivity
  FID: {
    good: 100,
    needsImprovement: 300,
  },
  // Cumulative Layout Shift - measures visual stability
  CLS: {
    good: 0.1,
    needsImprovement: 0.25,
  },
  // First Contentful Paint
  FCP: {
    good: 1800,
    needsImprovement: 3000,
  },
  // Time to First Byte
  TTFB: {
    good: 800,
    needsImprovement: 1800,
  },
};

/**
 * Performance metric interface
 */
export interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
}

/**
 * Get rating for a metric value
 */
function getRating(
  value: number,
  thresholds: { good: number; needsImprovement: number }
): 'good' | 'needs-improvement' | 'poor' {
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.needsImprovement) return 'needs-improvement';
  return 'poor';
}

/**
 * Report a performance metric
 */
function reportMetric(metric: PerformanceMetric): void {
  // In development, log to console
  if (import.meta.env.DEV) {
    const emoji =
      metric.rating === 'good'
        ? '✅'
        : metric.rating === 'needs-improvement'
          ? '⚠️'
          : '❌';
    console.log(
      `${emoji} ${metric.name}: ${metric.value.toFixed(2)}ms (${metric.rating})`
    );
  }

  // In production, send to analytics (implement as needed)
  if (import.meta.env.PROD) {
    // Example: Send to Google Analytics, Sentry, or custom analytics
    // window.gtag?.('event', metric.name, {
    //   value: metric.value,
    //   metric_rating: metric.rating,
    // });
  }
}

/**
 * Measure Largest Contentful Paint (LCP)
 */
export function measureLCP(): void {
  if (!('PerformanceObserver' in window)) return;

  try {
    const observer = new PerformanceObserver(list => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as PerformanceEntry & {
        renderTime?: number;
        loadTime?: number;
      };

      const value = lastEntry.renderTime || lastEntry.loadTime || 0;

      reportMetric({
        name: 'LCP',
        value,
        rating: getRating(value, WEB_VITALS_THRESHOLDS.LCP),
        timestamp: Date.now(),
      });
    });

    observer.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (error) {
    console.error('Error measuring LCP:', error);
  }
}

/**
 * Measure First Input Delay (FID)
 */
export function measureFID(): void {
  if (!('PerformanceObserver' in window)) return;

  try {
    const observer = new PerformanceObserver(list => {
      const entries = list.getEntries();
      entries.forEach(entry => {
        const fidEntry = entry as PerformanceEntry & {
          processingStart?: number;
        };
        const value = fidEntry.processingStart
          ? fidEntry.processingStart - entry.startTime
          : 0;

        reportMetric({
          name: 'FID',
          value,
          rating: getRating(value, WEB_VITALS_THRESHOLDS.FID),
          timestamp: Date.now(),
        });
      });
    });

    observer.observe({ type: 'first-input', buffered: true });
  } catch (error) {
    console.error('Error measuring FID:', error);
  }
}

/**
 * Measure Cumulative Layout Shift (CLS)
 */
export function measureCLS(): void {
  if (!('PerformanceObserver' in window)) return;

  try {
    let clsValue = 0;

    const observer = new PerformanceObserver(list => {
      const entries = list.getEntries();
      entries.forEach(entry => {
        const layoutShiftEntry = entry as PerformanceEntry & {
          value?: number;
          hadRecentInput?: boolean;
        };
        if (!layoutShiftEntry.hadRecentInput) {
          clsValue += layoutShiftEntry.value || 0;
        }
      });

      reportMetric({
        name: 'CLS',
        value: clsValue,
        rating: getRating(clsValue, WEB_VITALS_THRESHOLDS.CLS),
        timestamp: Date.now(),
      });
    });

    observer.observe({ type: 'layout-shift', buffered: true });
  } catch (error) {
    console.error('Error measuring CLS:', error);
  }
}

/**
 * Measure First Contentful Paint (FCP)
 */
export function measureFCP(): void {
  if (!('PerformanceObserver' in window)) return;

  try {
    const observer = new PerformanceObserver(list => {
      const entries = list.getEntries();
      entries.forEach(entry => {
        const value = entry.startTime;

        reportMetric({
          name: 'FCP',
          value,
          rating: getRating(value, WEB_VITALS_THRESHOLDS.FCP),
          timestamp: Date.now(),
        });
      });
    });

    observer.observe({ type: 'paint', buffered: true });
  } catch (error) {
    console.error('Error measuring FCP:', error);
  }
}

/**
 * Measure Time to First Byte (TTFB)
 */
export function measureTTFB(): void {
  if (!('performance' in window) || !('timing' in performance)) return;

  try {
    const navigationEntry = performance.getEntriesByType(
      'navigation'
    )[0] as PerformanceNavigationTiming;

    if (navigationEntry) {
      const value =
        navigationEntry.responseStart - navigationEntry.requestStart;

      reportMetric({
        name: 'TTFB',
        value,
        rating: getRating(value, WEB_VITALS_THRESHOLDS.TTFB),
        timestamp: Date.now(),
      });
    }
  } catch (error) {
    console.error('Error measuring TTFB:', error);
  }
}

/**
 * Initialize all performance monitoring
 * Call this once when the app loads
 */
export function initPerformanceMonitoring(): void {
  // Only run in browser environment
  if (typeof window === 'undefined') return;

  // Wait for page load to start measuring
  if (document.readyState === 'complete') {
    startMeasuring();
  } else {
    window.addEventListener('load', startMeasuring);
  }
}

/**
 * Start measuring all metrics
 */
function startMeasuring(): void {
  measureLCP();
  measureFID();
  measureCLS();
  measureFCP();
  measureTTFB();

  // Log bundle size in development
  if (import.meta.env.DEV) {
    logBundleInfo();
  }
}

/**
 * Log bundle information (development only)
 */
function logBundleInfo(): void {
  if (!('performance' in window)) return;

  const resources = performance.getEntriesByType(
    'resource'
  ) as PerformanceResourceTiming[];

  const jsResources = resources.filter(r => r.name.endsWith('.js'));
  const cssResources = resources.filter(r => r.name.endsWith('.css'));

  const totalJsSize = jsResources.reduce(
    (sum, r) => sum + (r.transferSize || 0),
    0
  );
  const totalCssSize = cssResources.reduce(
    (sum, r) => sum + (r.transferSize || 0),
    0
  );

  console.group('📦 Bundle Information');
  console.log(
    `JavaScript: ${(totalJsSize / 1024).toFixed(2)} KB (${jsResources.length} files)`
  );
  console.log(
    `CSS: ${(totalCssSize / 1024).toFixed(2)} KB (${cssResources.length} files)`
  );
  console.log(`Total: ${((totalJsSize + totalCssSize) / 1024).toFixed(2)} KB`);
  console.groupEnd();
}

/**
 * Get current performance metrics
 * Useful for debugging or displaying in UI
 */
export function getPerformanceMetrics(): {
  navigation?: PerformanceNavigationTiming;
  paint?: PerformancePaintTiming[];
  resources?: PerformanceResourceTiming[];
} {
  if (!('performance' in window)) return {};

  return {
    navigation: performance.getEntriesByType(
      'navigation'
    )[0] as PerformanceNavigationTiming,
    paint: performance.getEntriesByType('paint') as PerformancePaintTiming[],
    resources: performance.getEntriesByType(
      'resource'
    ) as PerformanceResourceTiming[],
  };
}

/**
 * Clear performance marks and measures
 */
export function clearPerformanceData(): void {
  if ('performance' in window && 'clearMarks' in performance) {
    performance.clearMarks();
    performance.clearMeasures();
  }
}

// Auto-initialize in production
if (import.meta.env.PROD) {
  initPerformanceMonitoring();
}
