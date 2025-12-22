import React, { useRef, useEffect, useState } from 'react';
import type { FilterCategory } from '../types/filters';
import { FILTER_CATEGORIES } from '../types/filters';

interface HorizontalFilterTagsProps {
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  categories?: FilterCategory[];
  className?: string;
}

export const HorizontalFilterTags: React.FC<HorizontalFilterTagsProps> = ({
  selectedTags,
  onTagToggle,
  categories = FILTER_CATEGORIES,
  className = '',
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftShadow, setShowLeftShadow] = useState(false);
  const [showRightShadow, setShowRightShadow] = useState(false);

  // Check scroll position to show/hide shadows
  const checkScrollPosition = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    setShowLeftShadow(scrollLeft > 0);
    setShowRightShadow(scrollLeft < scrollWidth - clientWidth - 1);
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Initial check
    checkScrollPosition();

    // Add scroll listener
    container.addEventListener('scroll', checkScrollPosition);

    // Add resize listener to recheck on window resize
    const handleResize = () => {
      setTimeout(checkScrollPosition, 100);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      container.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Recheck shadows when categories or tags change
  useEffect(() => {
    setTimeout(checkScrollPosition, 100);
  }, [categories, selectedTags]);

  const handleTagClick = (tagId: string) => {
    onTagToggle(tagId);
  };

  const isTagSelected = (tagId: string) => {
    return selectedTags.includes(tagId);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Left shadow gradient */}
      {showLeftShadow && (
        <div className='pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-8 bg-gradient-to-r from-background to-transparent' />
      )}

      {/* Right shadow gradient */}
      {showRightShadow && (
        <div className='pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-8 bg-gradient-to-l from-background to-transparent' />
      )}

      {/* Scrollable container */}
      <div
        ref={scrollContainerRef}
        className='flex gap-3 overflow-x-auto scroll-smooth pb-2 [&::-webkit-scrollbar]:hidden'
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {categories.map(category => (
          <div key={category.id} className='flex-shrink-0'>
            {/* Category header with icon */}
            <div className='mb-2 flex items-center gap-2 px-1'>
              <span className='text-lg' role='img' aria-label={category.name}>
                {category.icon}
              </span>
              <span className='whitespace-nowrap text-sm font-medium text-muted-foreground'>
                {category.name}
              </span>
            </div>

            {/* Category tags */}
            <div className='flex gap-2'>
              {category.tags.map(tag => {
                const selected = isTagSelected(tag.id);
                return (
                  <button
                    key={tag.id}
                    type='button'
                    onClick={() => handleTagClick(tag.id)}
                    className={`relative transform whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-all duration-200 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 active:scale-95 ${
                      selected
                        ? 'bg-teal-600 text-white shadow-lg hover:bg-teal-700 hover:shadow-xl'
                        : 'border border-gray-200 bg-white text-gray-700 hover:border-teal-300 hover:text-teal-600 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-teal-400 dark:hover:text-teal-400'
                    } `}
                    style={{
                      touchAction: 'manipulation',
                      WebkitTapHighlightColor: 'transparent',
                    }}
                  >
                    {/* Color indicator for color tags */}
                    {category.id === 'colors' && tag.color && (
                      <span
                        className={`mr-2 inline-block h-3 w-3 rounded-full ${
                          tag.color === '#FFFFFF'
                            ? 'border border-gray-300'
                            : ''
                        }`}
                        style={{ backgroundColor: tag.color }}
                      />
                    )}
                    {tag.name}

                    {/* Selection indicator */}
                    {selected && (
                      <span className='absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-teal-400 dark:border-gray-800' />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
