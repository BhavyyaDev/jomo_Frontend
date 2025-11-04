// Aggressive caching service for AI suggestions to prevent excessive API calls
// Cache duration: 24 hours (suggestions don't change frequently)

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  key: string;
}

const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
const CACHE_PREFIX = 'jomobit_suggestions_';

class SuggestionCache {
  // In-memory cache for current session (fastest)
  private memoryCache: Map<string, CacheEntry<any>> = new Map();

  // Track in-flight requests to prevent duplicate API calls
  private pendingRequests: Map<string, Promise<any>> = new Map();

  // Generate cache key from parameters
  private getCacheKey(endpoint: string, params: Record<string, any>): string {
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => `${key}:${params[key]}`)
      .join('|');
    return `${endpoint}|${sortedParams}`;
  }

  // Check if cache entry is still valid
  private isValid(entry: CacheEntry<any>): boolean {
    return Date.now() - entry.timestamp < CACHE_DURATION;
  }

  // Get from cache (memory first, then localStorage)
  get<T>(endpoint: string, params: Record<string, any>): T | null {
    const key = this.getCacheKey(endpoint, params);

    // Check memory cache first (fastest)
    const memEntry = this.memoryCache.get(key);
    if (memEntry && this.isValid(memEntry)) {
      console.log(`[Cache HIT - Memory] ${endpoint}`, params);
      return memEntry.data as T;
    }

    // Check localStorage (persistent across sessions)
    try {
      const stored = localStorage.getItem(CACHE_PREFIX + key);
      if (stored) {
        const entry: CacheEntry<T> = JSON.parse(stored);
        if (this.isValid(entry)) {
          console.log(`[Cache HIT - Storage] ${endpoint}`, params);
          // Restore to memory cache
          this.memoryCache.set(key, entry);
          return entry.data;
        } else {
          // Expired, remove it
          localStorage.removeItem(CACHE_PREFIX + key);
        }
      }
    } catch (error) {
      console.warn('Cache read error:', error);
    }

    console.log(`[Cache MISS] ${endpoint}`, params);
    return null;
  }

  // Set cache (both memory and localStorage)
  set<T>(endpoint: string, params: Record<string, any>, data: T): void {
    const key = this.getCacheKey(endpoint, params);
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      key,
    };

    // Store in memory
    this.memoryCache.set(key, entry);

    // Store in localStorage
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
      console.log(`[Cache SET] ${endpoint}`, params);
    } catch (error) {
      console.warn('Cache write error (storage full?):', error);
      // If localStorage is full, at least we have memory cache
    }
  }

  // Clear all caches (useful for debugging or forced refresh)
  clear(): void {
    this.memoryCache.clear();

    // Clear localStorage entries
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(CACHE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
      console.log('[Cache] Cleared all suggestion caches');
    } catch (error) {
      console.warn('Cache clear error:', error);
    }
  }

  // Clear expired entries (cleanup)
  clearExpired(): void {
    // Clear expired memory cache
    for (const [key, entry] of this.memoryCache.entries()) {
      if (!this.isValid(entry)) {
        this.memoryCache.delete(key);
      }
    }

    // Clear expired localStorage
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(CACHE_PREFIX)) {
          const stored = localStorage.getItem(key);
          if (stored) {
            const entry = JSON.parse(stored);
            if (!this.isValid(entry)) {
              localStorage.removeItem(key);
            }
          }
        }
      });
    } catch (error) {
      console.warn('Cache cleanup error:', error);
    }
  }

  // Deduplicate simultaneous requests
  async dedupe<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
    // If there's already a pending request for this key, return it
    const pending = this.pendingRequests.get(key);
    if (pending) {
      console.log(`[Dedupe] Reusing in-flight request for ${key}`);
      return pending;
    }

    // Create new request
    const promise = fetcher().finally(() => {
      // Clean up after request completes
      this.pendingRequests.delete(key);
    });

    // Store the promise
    this.pendingRequests.set(key, promise);
    return promise;
  }
}

export const suggestionCache = new SuggestionCache();

// Clear expired caches on app load
suggestionCache.clearExpired();
