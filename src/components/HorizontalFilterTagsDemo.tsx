import React, { useState } from 'react';
import { HorizontalFilterTags } from './HorizontalFilterTags';

export const HorizontalFilterTagsDemo: React.FC = () => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const clearAllTags = () => {
    setSelectedTags([]);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Horizontal Filter Tags Demo
        </h2>
        <p className="text-muted-foreground">
          Scroll horizontally to explore different filter categories and click tags to select them.
        </p>
      </div>

      {/* Selected Tags Display */}
      <div className="bg-muted/50 rounded-lg p-4">
        <h3 className="text-sm font-medium text-foreground mb-2">
          Selected Tags ({selectedTags.length})
        </h3>
        {selectedTags.length > 0 ? (
          <div className="flex flex-wrap gap-2 mb-3">
            {selectedTags.map(tagId => (
              <span
                key={tagId}
                className="px-2 py-1 bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-200 text-xs rounded-md"
              >
                {tagId}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground mb-3">
            No tags selected
          </p>
        )}
        
        {selectedTags.length > 0 && (
          <button
            onClick={clearAllTags}
            className="text-xs text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300 font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Horizontal Filter Tags Component */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-border p-4">
        <h3 className="text-sm font-medium text-foreground mb-4">
          Filter by Categories
        </h3>
        <HorizontalFilterTags
          selectedTags={selectedTags}
          onTagToggle={handleTagToggle}
          className="w-full"
        />
      </div>

      {/* Usage Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
          Features Demonstrated:
        </h3>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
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