import React, { useState } from 'react';
import { HorizontalFilterTags } from './HorizontalFilterTags';

export const HorizontalFilterTagsDemo: React.FC = () => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  const clearAllTags = () => {
    setSelectedTags([]);
  };

  return (
    <div className='space-y-6 p-6'>
      <div className='text-center'>
        <h2 className='mb-2 text-2xl font-bold text-foreground'>
          Horizontal Filter Tags Demo
        </h2>
        <p className='text-muted-foreground'>
          Scroll horizontally to explore different filter categories and click
          tags to select them.
        </p>
      </div>

      {/* Selected Tags Display */}
      <div className='rounded-lg bg-muted/50 p-4'>
        <h3 className='mb-2 text-sm font-medium text-foreground'>
          Selected Tags ({selectedTags.length})
        </h3>
        {selectedTags.length > 0 ? (
          <div className='mb-3 flex flex-wrap gap-2'>
            {selectedTags.map(tagId => (
              <span
                key={tagId}
                className='rounded-md bg-teal-100 px-2 py-1 text-xs text-teal-800 dark:bg-teal-900 dark:text-teal-200'
              >
                {tagId}
              </span>
            ))}
          </div>
        ) : (
          <p className='mb-3 text-sm text-muted-foreground'>No tags selected</p>
        )}

        {selectedTags.length > 0 && (
          <button
            onClick={clearAllTags}
            className='text-xs font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300'
          >
            Clear all
          </button>
        )}
      </div>

      {/* Horizontal Filter Tags Component */}
      <div className='rounded-lg border border-border bg-white p-4 dark:bg-gray-900'>
        <h3 className='mb-4 text-sm font-medium text-foreground'>
          Filter by Categories
        </h3>
        <HorizontalFilterTags
          selectedTags={selectedTags}
          onTagToggle={handleTagToggle}
          className='w-full'
        />
      </div>

      {/* Usage Instructions */}
      <div className='rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20'>
        <h3 className='mb-2 text-sm font-medium text-blue-900 dark:text-blue-100'>
          Features Demonstrated:
        </h3>
        <ul className='space-y-1 text-sm text-blue-800 dark:text-blue-200'>
          <li>• Horizontally scrollable filter categories</li>
          <li>• Visual separation between selected and unselected tags</li>
          <li>• Smooth touch interactions for mobile devices</li>
          <li>• Color indicators for color-based tags</li>
          <li>• Selection indicators for active tags</li>
          <li>• Gradient shadows to indicate scrollable content</li>
          <li>• Responsive design with proper spacing</li>
        </ul>
      </div>
    </div>
  );
};
