/**
 * useScrollAnimation Hook
 * 
 * Custom hook for triggering animations when elements scroll into view.
 * Uses Intersection Observer API for performance-optimized scroll detection.
 * 
 * @example
 * ```tsx
 * const { ref, isVisible } = useScrollAnimation();
 * 
 * return (
 *   <div
 *     ref={ref}
 *     className={`transition-all duration-700 ${
 *       isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
 *     }`}
 *   >
 *     Content
 *   </div>
 * );
 * ```
 */

import { useState, useEffect, useRef } from 'react';

export interface UseScrollAnimationOptions {
  /**
   * Threshold for triggering animation (0-1)
   * @default 0.2 (20% of element visible)
   */
  threshold?: number;
  
  /**
   * Root margin for intersection observer
   * @default '0px'
   */
  rootMargin?: string;
  
  /**
   * Whether to trigger animation only once
   * @default true
   */
  triggerOnce?: boolean;
}

export interface UseScrollAnimationReturn {
  /**
   * Ref to attach to the element you want to animate
   */
  ref: React.RefObject<HTMLDivElement>;
  
  /**
   * Whether the element is currently visible
   */
  isVisible: boolean;
}

/**
 * Hook for scroll-based animations using Intersection Observer
 */
export const useScrollAnimation = (
  options: UseScrollAnimationOptions = {}
): UseScrollAnimationReturn => {
  const {
    threshold = 0.2,
    rootMargin = '0px',
    triggerOnce = true,
  } = options;

  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          
          // If triggerOnce is true, disconnect after first trigger
          if (triggerOnce) {
            observer.disconnect();
          }
        } else if (!triggerOnce) {
          // If triggerOnce is false, allow re-triggering
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin, triggerOnce]);

  return { ref, isVisible };
};

/**
 * Hook for staggered animations on multiple elements
 * 
 * @example
 * ```tsx
 * const { ref, getItemProps } = useStaggeredAnimation({ itemCount: 3 });
 * 
 * return (
 *   <div ref={ref}>
 *     {items.map((item, index) => (
 *       <div
 *         key={item.id}
 *         {...getItemProps(index)}
 *         className={`transition-all duration-500`}
 *       >
 *         {item.content}
 *       </div>
 *     ))}
 *   </div>
 * );
 * ```
 */
export interface UseStaggeredAnimationOptions extends UseScrollAnimationOptions {
  /**
   * Number of items to stagger
   */
  itemCount: number;
  
  /**
   * Delay between each item animation (in ms)
   * @default 100
   */
  staggerDelay?: number;
}

export interface UseStaggeredAnimationReturn {
  /**
   * Ref to attach to the container element
   */
  ref: React.RefObject<HTMLDivElement>;
  
  /**
   * Whether the container is visible
   */
  isVisible: boolean;
  
  /**
   * Get props for individual items with staggered animation
   */
  getItemProps: (index: number) => {
    style: React.CSSProperties;
    className: string;
  };
}

export const useStaggeredAnimation = (
  options: UseStaggeredAnimationOptions
): UseStaggeredAnimationReturn => {
  const { itemCount, staggerDelay = 100, ...scrollOptions } = options;
  const { ref, isVisible } = useScrollAnimation(scrollOptions);

  const getItemProps = (index: number) => {
    const delay = index * staggerDelay;
    
    return {
      style: {
        transitionDelay: isVisible ? `${delay}ms` : '0ms',
      },
      className: isVisible
        ? 'opacity-100 translate-y-0'
        : 'opacity-0 translate-y-10',
    };
  };

  return { ref, isVisible, getItemProps };
};
