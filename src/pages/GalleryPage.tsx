import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRecoilState } from 'recoil';
import { Layout } from '../components/layout';
import { GalleryCard } from '../components/GalleryCard';
import { GalleryDetailModal } from '../components/GalleryDetailModal';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import {
  galleryItemsState,
  galleryFiltersState,
  galleryLoadingState,
  selectedGalleryItemState,
  galleryStatusCountsState,
} from '../state/atoms';
import {
  useGalleryService,
  type GalleryFilters,
  type GalleryItem,
} from '../hooks/useGalleryService';
import Masonry from 'react-masonry-css';

const breakpointColumnsObj: Record<string, number> = {
  default: 3,
  1024: 3,
  768: 2,
  500: 2,
};

interface GalleryMasonryGridProps {
  items: GalleryItem[];
  onSelect: (item: GalleryItem) => void;
  onDelete: (id: string) => void;
  onRetry: (id: string) => void;
  lastItemRefCallback: (node: HTMLDivElement) => void;
}

export const GalleryMasonryGrid: React.FC<GalleryMasonryGridProps> = ({
  items,
  onSelect,
  onDelete,
  onRetry,
  lastItemRefCallback,
}) => {
  return (
    <Masonry
      breakpointCols={breakpointColumnsObj}
      // This applies the horizontal gap *between columns*
      className={`flex w-auto gap-2`}
      // This applies the vertical gap *between items in a column*
      columnClassName='space-y-2'
    >
      {items.map((item, index) => (
        <div
          key={item._id}
          className='overflow-hidden'
          ref={index === items.length - 1 ? lastItemRefCallback : undefined}
        >
          <GalleryCard
            item={item}
            onSelect={() => onSelect(item)}
            onDelete={() => onDelete(item._id)}
            onRetry={() => onRetry(item._id)}
          />
        </div>
      ))}
    </Masonry>
  );
};

export const GalleryPage: React.FC = () => {
  const [galleryItems, setGalleryItems] = useRecoilState(galleryItemsState);
  const [filters, setFilters] = useRecoilState(galleryFiltersState);
  const [loading, setLoading] = useRecoilState(galleryLoadingState);
  const [selectedItem, setSelectedItem] = useRecoilState(
    selectedGalleryItemState
  );
  const [statusCounts, setStatusCounts] = useRecoilState(
    galleryStatusCountsState
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const observerRef = useRef<IntersectionObserver>();
  const galleryService = useGalleryService();

  // Auto-refresh for pending/processing items
  const [autoRefresh, setAutoRefresh] = useState(false);
  const autoRefreshInterval = useRef<NodeJS.Timeout>();

  // Load gallery items with improved single API call
  const loadGalleryItems = useCallback(
    async (
      page: number = 1,
      reset: boolean = false,
      showLoading: boolean = true
    ) => {
      if (page === 1 && showLoading) {
        setLoading(true);
      } else if (page > 1) {
        setLoadingMore(true);
      }

      try {
        const response = await galleryService.getGalleryItems(
          filters,
          page,
          12
        );

        if (reset || page === 1) {
          setGalleryItems(response.data);
        } else {
          setGalleryItems(prev => [...prev, ...response.data]);
        }

        setHasMore(response.hasMore);
        setCurrentPage(page);
        setStatusCounts(response.statusCounts); // Update status counts from single API call
      } catch (error) {
        console.error('Error loading gallery items:', error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filters, setGalleryItems, setLoading, setStatusCounts, galleryService]
  );

  // Initial load and filter changes
  useEffect(() => {
    loadGalleryItems(1, true);
  }, [filters]);

  // Auto-refresh for pending/processing items
  useEffect(() => {
    if (
      autoRefresh &&
      (statusCounts.pending > 0 || statusCounts.processing > 0)
    ) {
      autoRefreshInterval.current = setInterval(() => {
        loadGalleryItems(1, true, false);
      }, 5000); // Refresh every 5 seconds
    } else {
      if (autoRefreshInterval.current) {
        clearInterval(autoRefreshInterval.current);
      }
    }

    return () => {
      if (autoRefreshInterval.current) {
        clearInterval(autoRefreshInterval.current);
      }
    };
  }, [
    autoRefresh,
    statusCounts.pending,
    statusCounts.processing,
    loadGalleryItems,
  ]);

  // Infinite scroll observer
  const lastItemElementRefCallback = useCallback(
    (node: HTMLDivElement) => {
      if (loading || loadingMore) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasMore) {
          loadGalleryItems(currentPage + 1, false);
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [loading, loadingMore, hasMore, currentPage, loadGalleryItems]
  );

  const handleFiltersChange = (newFilters: GalleryFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleItemSelect = (item: GalleryItem) => {
    setSelectedItem(item);
    setIsDetailModalOpen(true);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadGalleryItems(1, true);
    setRefreshing(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await galleryService.deleteGalleryItem(id);
        // Remove from local state
        setGalleryItems(prev => prev.filter(item => item._id !== id));
        // Close modal if this item is selected
        if (selectedItem?._id === id) {
          setIsDetailModalOpen(false);
          setSelectedItem(null);
        }
        // Refresh to get updated counts
        await loadGalleryItems(1, true, false);
      } catch (error) {
        console.error('Error deleting item:', error);
      }
    }
  };

  const handleRetry = async (id: string) => {
    try {
      await galleryService.retryGeneration(id);
      // Refresh the list to get updated status
      await loadGalleryItems(1, true);
    } catch (error) {
      console.error('Error retrying generation:', error);
    }
  };

  const handleDownload = (imageUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusFilterLabel = (status: string, count: number) => {
    const labels = {
      all: 'All',
      pending: 'Pending',
      processing: 'Processing',
      completed: 'Completed',
      failed: 'Failed',
    };
    return count > 0
      ? `${labels[status as keyof typeof labels]} (${count})`
      : labels[status as keyof typeof labels];
  };

  return (
    <Layout>
      {/* Compact Header */}
      <div className='sticky -top-2 z-10 border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-teal-950'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <div className='py-4'>
            {/* Title Row */}
            <div className='mb-4 flex justify-between'>
              <div>
                <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
                  Gallery
                </h1>
                <p className='hidden text-sm text-gray-500 dark:text-gray-400 md:block'>
                  {statusCounts.total > 0 &&
                    `${galleryItems.length} of ${statusCounts.total} items`}
                </p>
              </div>

              {/* Controls */}
              <div className='flex gap-2'>
                <label className='flex items-center gap-2 text-sm'>
                  <input
                    type='checkbox'
                    checked={autoRefresh}
                    onChange={e => setAutoRefresh(e.target.checked)}
                    className='rounded border-gray-300'
                  />
                  <span className='text-xs text-gray-600 dark:text-gray-400'>
                    Auto-refresh
                  </span>
                </label>

                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className='flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-800'
                >
                  <svg
                    className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
                    />
                  </svg>
                  <span className='hidden md:block'>Refresh</span>
                </button>
              </div>
            </div>

            {/* Filters and Sort Row */}
            <div className='flex items-center justify-between'>
              {/* Status Filter Pills */}
              <div className='flex flex-wrap gap-2'>
                <button
                  onClick={() =>
                    handleFiltersChange({ ...filters, status: undefined })
                  }
                  className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                    !filters.status
                      ? 'bg-teal-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                  }`}
                >
                  {getStatusFilterLabel('all', statusCounts.total)}
                </button>

                {/* <button
                  onClick={() =>
                    handleFiltersChange({ ...filters, status: 'completed' })
                  }
                  className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                    filters.status === 'completed'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-green-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-green-900/20'
                  }`}
                >
                  {getStatusFilterLabel('completed', statusCounts.completed)}
                </button>

                <button
                  onClick={() =>
                    handleFiltersChange({ ...filters, status: 'processing' })
                  }
                  className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                    filters.status === 'processing'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-blue-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-blue-900/20'
                  }`}
                >
                  {getStatusFilterLabel('processing', statusCounts.processing)}
                </button>

                <button
                  onClick={() =>
                    handleFiltersChange({ ...filters, status: 'pending' })
                  }
                  className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                    filters.status === 'pending'
                      ? 'bg-yellow-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-yellow-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-yellow-900/20'
                  }`}
                >
                  {getStatusFilterLabel('pending', statusCounts.pending)}
                </button> */}

                {/* <button
                  onClick={() =>
                    handleFiltersChange({ ...filters, status: 'failed' })
                  }
                  className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                    filters.status === 'failed'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-red-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-red-900/20'
                  }`}
                >
                  {getStatusFilterLabel('failed', statusCounts.failed)}
                </button> */}
              </div>

              {/* Sort Dropdown */}
              <select
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={e => {
                  const [sortBy, sortOrder] = e.target.value.split('-');
                  handleFiltersChange({
                    ...filters,
                    sortBy: sortBy as any,
                    sortOrder: sortOrder as any,
                  });
                }}
                className='rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800'
              >
                <option value='createdAt-desc'>Newest First</option>
                <option value='createdAt-asc'>Oldest First</option>
                <option value='updatedAt-desc'>Recently Updated</option>
                <option value='completedAt-desc'>Recently Completed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Content */}
      <div className='mx-auto max-w-7xl py-6 lg:px-8'>
        {loading ? (
          <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {Array.from({ length: 12 }).map((_, index) => (
              <div
                key={index}
                className='aspect-[4/5] animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800'
              />
            ))}
          </div>
        ) : galleryItems.length > 0 ? (
          <>
            {/* Masonry Gallery for Images */}
            <GalleryMasonryGrid
              items={galleryItems}
              onSelect={handleItemSelect}
              onDelete={handleDelete}
              onRetry={handleRetry}
              lastItemRefCallback={lastItemElementRefCallback}
            />

            {/* Loading More Indicator */}
            {loadingMore && (
              <div className='flex justify-center py-8'>
                <div className='flex items-center gap-2 text-gray-500'>
                  <Spinner size='md' />
                  <span>Loading more...</span>
                </div>
              </div>
            )}

            {/* End of Results */}
            {!hasMore && galleryItems.length > 0 && (
              <div className='py-8 text-center'>
                <p className='text-sm text-gray-500'>You've reached the end</p>
              </div>
            )}
          </>
        ) : (
          <div className='py-16 text-center'>
            <div className='mx-auto max-w-md'>
              <div className='mx-auto mb-4 h-24 w-24 text-gray-300'>
                <svg fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={1.5}
                    d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                  />
                </svg>
              </div>
              <h3 className='mb-2 text-xl font-medium text-gray-900 dark:text-white'>
                No posters found
              </h3>
              <p className='mb-6 text-gray-500'>
                {filters.status
                  ? `No ${filters.status} posters found. Try changing your filter.`
                  : 'Start creating posters to see them here.'}
              </p>
              <Button
                variant='outline'
                onClick={() => {
                  handleFiltersChange({
                    sortBy: 'createdAt',
                    sortOrder: 'desc',
                  });
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Gallery Detail Modal */}
      <GalleryDetailModal
        item={selectedItem}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedItem(null);
        }}
        onDelete={handleDelete}
        onRetry={handleRetry}
        onDownload={handleDownload}
      />
    </Layout>
  );
};
