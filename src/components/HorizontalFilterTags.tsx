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
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
      )}
      
      {/* Right shadow gradient */}
      {showRightShadow && (
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
      )}

      {/* Scrollable container */}
      <div
        ref={scrollContainerRef}
        className="flex gap-3 overflow-x-auto pb-2 scroll-smooth [&::-webkit-scrollbar]:hidden"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {categories.map((category) => (
          <div key={category.id} className="flex-shrink-0">
            {/* Category header with icon */}
            <div className="flex items-center gap-2 mb-2 px-1">
              <span className="text-lg" role="img" aria-label={category.name}>
                {category.icon}
              </span>
              <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                {category.name}
              </span>
            </div>
            
            {/* Category tags */}
            <div className="flex gap-2">
              {category.tags.map((tag) => {
                const selected = isTagSelected(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleTagClick(tag.id)}
                    className={`
                      relative px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap
                      transition-all duration-200 ease-in-out
                      transform hover:scale-105 active:scale-95
                      focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2
                      ${
                        selected
                          ? 'bg-teal-600 text-white shadow-lg hover:bg-teal-700 hover:shadow-xl'
                          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-teal-300 hover:text-teal-600 dark:hover:border-teal-400 dark:hover:text-teal-400 hover:shadow-md'
                      }
                    `}
                    style={{
                      touchAction: 'manipulation',
                      WebkitTapHighlightColor: 'transparent',
                    }}
                  >
                    {/* Color indicator for color tags */}
                    {category.id === 'colors' && tag.color && (
                      <span
                        className={`inline-block w-3 h-3 rounded-full mr-2 ${
                          tag.color === '#FFFFFF' ? 'border border-gray-300' : ''
                        }`}
                        style={{ backgroundColor: tag.color }}
                      />
                    )}
                    {tag.name}
                    
                    {/* Selection indicator */}
                    {selected && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-teal-400 rounded-full border-2 border-white dark:border-gray-800" />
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