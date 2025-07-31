import React, { useState, useEffect, useRef } from 'react';

import type { TemplateSearchSuggestion } from '../types/template';
import { templateService } from '../services/templateService';

interface TemplateSearchProps {
  value: string;
  onChange: (value: string) => void;
  onSuggestionSelect?: (suggestion: TemplateSearchSuggestion) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
}

export const TemplateSearch: React.FC<TemplateSearchProps> = ({
  value,
  onChange,
  onSuggestionSelect,
  onFocus,
  onBlur,
  placeholder = 'Search templates...',
  className = '',
}) => {
  const [suggestions, setSuggestions] = useState<TemplateSearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (value.length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      setLoading(true);
      try {
        const results = await templateService.getSearchSuggestions(value);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
        setSelectedIndex(-1);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [value]);

  const handleInputChange = (newValue: string) => {
    onChange(newValue);
  };

  const handleSuggestionClick = (suggestion: TemplateSearchSuggestion) => {
    onChange(suggestion.text);
    setShowSuggestions(false);
    onSuggestionSelect?.(suggestion);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => {
      if (!suggestionsRef.current?.contains(document.activeElement)) {
        setShowSuggestions(false);
        setSelectedIndex(-1);
      }
    }, 150);
    onBlur?.();
  };

  const getSuggestionIcon = (type: TemplateSearchSuggestion['type']) => {
    switch (type) {
      case 'template':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case 'category':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        );
      case 'tag':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.99 1.99 0 013 12V7a4 4 0 014-4z" />
          </svg>
        );
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative group">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onFocus={() => {
            if (value.length >= 2 && suggestions.length > 0) {
              setShowSuggestions(true);
            }
            onFocus?.();
          }}
          placeholder={placeholder}
          className="w-full h-12 sm:h-14 pl-12 sm:pl-14 pr-10 sm:pr-12 text-sm sm:text-base bg-background border-2 border-border rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all duration-200 placeholder:text-muted-foreground/60"
        />
        
        {/* Search Icon */}
        <div className="absolute inset-y-0 left-0 flex items-center pl-5 pointer-events-none">
          {loading ? (
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-teal-500 border-t-transparent"></div>
          ) : (
            <svg className="w-6 h-6 text-muted-foreground group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-all duration-300 group-focus-within:scale-110 group-focus-within:text-teal-600 dark:group-focus-within:text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
        </div>

        {/* Clear Button */}
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setShowSuggestions(false);
            }}
            className="absolute inset-y-0 right-0 flex items-center pr-5 text-muted-foreground hover:text-teal-600 dark:hover:text-teal-400 transition-all duration-300 hover:scale-110 active:scale-95 touch-manipulation min-h-[44px] min-w-[44px] rounded-full hover:bg-teal-50 dark:hover:bg-teal-950/50 active:bg-teal-100 dark:active:bg-teal-900/70"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Enhanced focus ring animation */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-teal-500/0 via-teal-500/5 to-teal-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-3 bg-card/95 backdrop-blur-md border border-border rounded-2xl shadow-2xl shadow-teal-500/10 max-h-80 overflow-auto animate-slide-down"
        >
          <div className="p-3">
            {suggestions.map((suggestion, index) => (
              <button
                key={suggestion.id}
                type="button"
                className={`w-full px-4 py-3 text-left rounded-xl flex items-center gap-3 transition-all duration-200 touch-manipulation min-h-[48px] ${
                  index === selectedIndex 
                    ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/25 scale-[1.02]' 
                    : 'hover:bg-teal-50 dark:hover:bg-teal-950/50 text-foreground hover:shadow-md hover:scale-[1.01] active:scale-[0.98] active:bg-teal-100 dark:active:bg-teal-900/60'
                }`}
                onClick={() => handleSuggestionClick(suggestion)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <span className={`transition-colors duration-200 ${
                  index === selectedIndex ? 'text-white/80' : 'text-teal-600 dark:text-teal-400'
                }`}>
                  {getSuggestionIcon(suggestion.type)}
                </span>
                <span className="flex-1 font-medium">{suggestion.text}</span>
                <span className={`text-xs capitalize px-3 py-1 rounded-full transition-all duration-200 ${
                  index === selectedIndex 
                    ? 'text-white/80 bg-white/20' 
                    : 'text-teal-700 dark:text-teal-300 bg-teal-100 dark:bg-teal-900/50'
                }`}>
                  {suggestion.type}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};