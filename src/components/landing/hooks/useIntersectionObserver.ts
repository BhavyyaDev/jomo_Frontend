/**
 * useIntersectionObserver Hook
 * 
 * A flexible hook for detecting when elements enter or leave the viewport.
 * Useful for lazy loading, analytics tracking, and visibility-based features.
 * 
 * @example
 * ```tsx
 * const { ref, isIntersecting, entry } = useIntersectionObserver({
 *   threshold: 0.5,
 *   rootMargin: '100px',
 * });
 * 
 * return (
 *   <div ref={ref}>
 *     {isIntersecting && <p>Element is visible!</p>}
 *   </div>
 * );
 * ```
 */

import { useState, useEffect, useRef, type RefObject } from 'react';

export interface UseIntersectionObserverOptions {
  /**
   * Threshold for triggering intersection (0-1 or array of thresholds)
   * @default 0
   */
  threshold?: number | number[];
  
  /**
   * Root margin for intersection observer
   * @default '0px'
   */
  rootMargin?: string;
  
  /**
   * Root element for intersection observer
   * @default null (viewport)
   */
  root?: Element | null;
  
  /**
   * Whether to freeze the observer after first intersection
   * @default false
   */
  freezeOnceVisible?: boolean;
}

export interface UseIntersectionObserverReturn {
  /**
   * Ref to attach to the element you want to observe
   */
  ref: RefObject<HTMLDivElement>;
  
  /**
   * Whether the element is currently intersecting
   */
  isIntersecting: boolean;
  
  /**
   * The full IntersectionObserverEntry object
   */
  entry: IntersectionObserverEntry | null;
}

/**
 * Hook for observing element intersection with viewport
 */
export const useIntersectionObserver = (
  options: UseIntersectionObserverOptions = {}
): UseIntersectionObserverReturn => {
  const {
    threshold = 0,
    rootMargin = '0px',
    root = null,
    freezeOnceVisible = false,
  } = options;

  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const frozen = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // If frozen, don't create new observer
    if (frozen.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setEntry(entry);
        setIsIntersecting(entry.isIntersecting);

        // Freeze if option is enabled and element is visible
        if (freezeOnceVisible && entry.isIntersecting) {
          frozen.current = true;
          observer.disconnect();
        }
      },
      {
        threshold,
        rootMargin,
        root,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin, root, freezeOnceVisible]);

  return { ref, isIntersecting, entry };
};

/**
 * Hook for tracking multiple intersection thresholds
 * Useful for progress tracking or multi-stage animations
 * 
 * @example
 * ```tsx
 * const { ref, visibilityPercentage } = useIntersectionProgress();
 * 
 * return (
 *   <div ref={ref}>
 *     <p>Visible: {Math.round(visibilityPercentage * 100)}%</p>
 *   </div>
 * );
 * ```
 */
export interface UseIntersectionProgressReturn {
  /**
   * Ref to attach to the element
   */
  ref: RefObject<HTMLDivElement>;
  
  /**
   * Percentage of element visible (0-1)
   */
  visibilityPercentage: number;
  
  /**
   * Whether any part of the element is visible
   */
  isVisible: boolean;
}

export const useIntersectionProgress = (
  options: Omit<UseIntersectionObserverOptions, 'threshold'> = {}
): UseIntersectionProgressReturn => {
  // Create array of thresholds from 0 to 1 in 0.1 increments
  const thresholds = Array.from({ length: 11 }, (_, i) => i * 0.1);
  
  const { ref, isIntersecting, entry } = useIntersectionObserver({
    ...options,
    threshold: thresholds,
  });

  const visibilityPercentage = entry?.intersectionRatio ?? 0;

  return {
    ref,
    visibilityPercentage,
    isVisible: isIntersecting,
  };
};

/**
 * Hook for lazy loading images or components
 * 
 * @example
 * ```tsx
 * const { ref, shouldLoad } = useLazyLoad({ rootMargin: '200px' });
 * 
 * return (
 *   <div ref={ref}>
 *     {shouldLoad ? (
 *       <img src="large-image.jpg" alt="Lazy loaded" />
 *     ) : (
 *       <div className="placeholder" />
 *     )}
 *   </div>
 * );
 * ```
 */
export interface UseLazyLoadReturn {
  /**
   * Ref to attach to the element
   */
  ref: RefObject<HTMLDivElement>;
  
  /**
   * Whether the content should be loaded
   */
  shouldLoad: boolean;
}

export const useLazyLoad = (
  options: UseIntersectionObserverOptions = {}
): UseLazyLoadReturn => {
  const { ref, isIntersecting } = useIntersectionObserver({
    ...options,
    freezeOnceVisible: true, // Once loaded, keep it loaded
  });

  return {
    ref,
    shouldLoad: isIntersecting,
  };
};

/**
 * Hook for counting up numbers when they become visible
 * Perfect for statistics and metrics displays
 * 
 * @example
 * ```tsx
 * const { ref, count } = useCountUp({ end: 10000, duration: 2000 });
 * 
 * return (
 *   <div ref={ref}>
 *     <h2>{count.toLocaleString()}</h2>
 *   </div>
 * );
 * ```
 */
export interface UseCountUpOptions extends UseIntersectionObserverOptions {
  /**
   * Starting number
   * @default 0
   */
  start?: number;
  
  /**
   * Ending number
   */
  end: number;
  
  /**
   * Duration of animation in milliseconds
   * @default 2000
   */
  duration?: number;
  
  /**
   * Easing function
   * @default 'easeOutCubic'
   */
  easing?: 'linear' | 'easeOutCubic' | 'easeInOutCubic';
}

export interface UseCountUpReturn {
  /**
   * Ref to attach to the element
   */
  ref: RefObject<HTMLDivElement>;
  
  /**
   * Current count value
   */
  count: number;
  
  /**
   * Whether counting is in progress
   */
  isCounting: boolean;
}

const easingFunctions = {
  linear: (t: number) => t,
  easeOutCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  easeInOutCubic: (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
};

export const useCountUp = (
  options: UseCountUpOptions
): UseCountUpReturn => {
  const {
    start = 0,
    end,
    duration = 2000,
    easing = 'easeOutCubic',
    ...observerOptions
  } = options;

  const [count, setCount] = useState(start);
  const [isCounting, setIsCounting] = useState(false);
  const { ref, isIntersecting } = useIntersectionObserver({
    ...observerOptions,
    freezeOnceVisible: true,
  });

  useEffect(() => {
    if (!isIntersecting) return;

    setIsCounting(true);
    const startTime = Date.now();
    const range = end - start;

    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easedProgress = easingFunctions[easing](progress);
      const currentCount = start + range * easedProgress;
      
      setCount(Math.floor(currentCount));

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
        setIsCounting(false);
      }
    };

    requestAnimationFrame(animate);
  }, [isIntersecting, start, end, duration, easing]);

  return { ref, count, isCounting };
};
