// Development tools for debugging and cache management
import { suggestionCache } from '../services/suggestionCache';

// Expose cache management to window for easy debugging
if (typeof window !== 'undefined') {
  (window as any).devTools = {
    clearSuggestionCache: () => {
      suggestionCache.clear();
      console.log('✅ Suggestion cache cleared');
    },
    clearExpiredCache: () => {
      suggestionCache.clearExpired();
      console.log('✅ Expired cache entries cleared');
    },
  };

  // console.log('🛠️ Dev tools available: window.devTools');
  // console.log('  - clearSuggestionCache() - Clear all cached suggestions');
  // console.log('  - clearExpiredCache() - Clear only expired entries');
}

export {};
