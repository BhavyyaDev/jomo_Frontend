import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from 'react';
import { useRecoilState } from 'recoil';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { GalleryCard } from '../components/GalleryCard';
import { GalleryDetailModal } from '../components/GalleryDetailModal';
import { QueuedModal } from '../components/modals/QueuedModal';
import ProcessingModal from '../components/modals/ProcessingModal';
import { ModalPortal } from '../components/ui/ModalPortal';
import { useGenerationService } from '../hooks/useGenerationService';
import type { GenerationJob } from '../hooks/useGenerationService';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { Mascot } from '../components/ui/Mascot';
import { toast } from 'sonner';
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
  const navigate = useNavigate();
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

  // New modal system states
  const [showQueuedModal, setShowQueuedModal] = useState(false);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [currentJob, setCurrentJob] = useState<GenerationJob | null>(null);
  const [currentJobStatus, setCurrentJobStatus] = useState<
    'processing' | 'pending' | 'completed' | 'failed'
  >('processing');
  const [baseImages, setBaseImages] = useState<string[]>([]);
  const [finalImageUrl, setFinalImageUrl] = useState<string | null>(null);
  const [workflowMode, setWorkflowMode] = useState<
    'generation' | 'enhancement'
  >('generation');

  const [refreshing, setRefreshing] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const observerRef = useRef<IntersectionObserver>();
  const galleryService = useGalleryService();
  const { getJobStatus, enhanceImage } = useGenerationService();

  // Polling refs
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingInitializedRef = useRef<boolean>(false);
  const workflowModeRef = useRef<'generation' | 'enhancement'>('generation');

  // --- Define Sort Options ---
  const sortOptions = [
    { label: 'Newest First', sortBy: 'createdAt', sortOrder: 'desc' },
    { label: 'Oldest First', sortBy: 'createdAt', sortOrder: 'asc' },
    { label: 'Recently Updated', sortBy: 'updatedAt', sortOrder: 'desc' },
    { label: 'Recently Completed', sortBy: 'completedAt', sortOrder: 'desc' },
  ];

  // Auto-refresh for queued/processing items
  const autoRefreshInterval = useRef<NodeJS.Timeout>();

  // Check if there are any recent (< 1 hour) queued/processing items
  const hasRecentProcessingItems = useMemo(() => {
    const oneHourAgo = Date.now() - 60 * 60 * 1000; // 1 hour in milliseconds

    return galleryItems.some(item => {
      if (item.status !== 'queued' && item.status !== 'processing') {
        return false;
      }

      const createdAt = new Date(item.createdAt).getTime();
      return createdAt > oneHourAgo;
    });
  }, [galleryItems]);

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

  // Store the latest loadGalleryItems in a ref to avoid dependency issues
  const loadGalleryItemsRef = useRef(loadGalleryItems);
  useEffect(() => {
    loadGalleryItemsRef.current = loadGalleryItems;
  }, [loadGalleryItems]);

  // Initial load and filter changes
  useEffect(() => {
    loadGalleryItems(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]); // Only depend on filters, not loadGalleryItems

  // --- Smart Auto-refresh (only for recent queued/processing items < 1 hour old) ---
  useEffect(() => {
    // Clear any existing interval first
    if (autoRefreshInterval.current) {
      clearInterval(autoRefreshInterval.current);
      autoRefreshInterval.current = undefined;
    }

    // Only start auto-refresh if there are recent queued/processing items
    if (hasRecentProcessingItems) {
      console.log(
        '[GALLERY] Starting auto-refresh - recent queued/processing items detected'
      );
      autoRefreshInterval.current = setInterval(() => {
        console.log('[GALLERY] Auto-refreshing...');
        // Don't show the main loading spinner, just refresh in the background
        // Use the ref to avoid dependency issues
        loadGalleryItemsRef.current(1, true, false);
      }, 30000); // Refresh every 30 seconds
    } else {
      console.log(
        '[GALLERY] Auto-refresh stopped - no recent queued/processing items'
      );
    }

    // Cleanup on unmount
    return () => {
      if (autoRefreshInterval.current) {
        clearInterval(autoRefreshInterval.current);
        autoRefreshInterval.current = undefined;
      }
    };
  }, [hasRecentProcessingItems]); // Only depend on the boolean flag, not loadGalleryItems

  // Click outside to close filter popover
  useEffect(() => {
    // Only add the listener if the popover is open
    if (!isPopoverOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        filterButtonRef.current &&
        !filterButtonRef.current.contains(event.target as Node)
      ) {
        setIsPopoverOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      // Cleanup the listener
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPopoverOpen]); // This effect re-runs whenever isPopoverOpen changes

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

  // Stop polling function
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      console.log('[GALLERY] Stopping polling');
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
      isPollingInitializedRef.current = false;
    }
  }, []);

  // Start polling function
  const startPolling = useCallback(
    (jobId: string) => {
      // Always stop existing polling first
      stopPolling();

      console.log('[GALLERY] Starting polling for job:', jobId);
      isPollingInitializedRef.current = true;

      const poll = async () => {
        try {
          console.log('[GALLERY] Fetching job status for:', jobId);
          const job = await getJobStatus(jobId);
          console.log('[GALLERY] Job status:', job.status);

          if (job.status === 'completed') {
            console.log('[GALLERY] Job completed');

            // Update current job with latest data
            setCurrentJob(job);

            if (workflowModeRef.current === 'enhancement') {
              if (job.result?.imageUrl) {
                setFinalImageUrl(job.result.imageUrl);
                setCurrentJobStatus('completed');
                setShowProcessingModal(true);
                stopPolling();
              }
            } else {
              stopPolling();
            }
          } else if (job.status === 'failed') {
            console.log('[GALLERY] Job failed');
            stopPolling();

            if (workflowModeRef.current === 'enhancement') {
              // Set status to failed, not pending
              setCurrentJobStatus('completed'); // Use completed to show the modal
              setShowProcessingModal(true);
              setShowQueuedModal(false);

              // Update the current job to reflect failed status
              setCurrentJob(job);
            } else {
              setShowQueuedModal(false);
              setShowProcessingModal(false);

              // Update the current job to reflect failed status
              setCurrentJob(job);
            }
          } else if (job.status === 'pending') {
            console.log('[GALLERY] Job status is pending');

            // Update current job with latest data
            setCurrentJob(job);
            setCurrentJobStatus('pending');

            // Clear final image URL when going back to pending (for retry scenarios)
            setFinalImageUrl(null);

            // Reset workflow mode to generation (user needs to select image again)
            setWorkflowMode('generation');
            workflowModeRef.current = 'generation';

            if (
              job.result?.metadata?.baseImages &&
              job.result.metadata.baseImages.length > 0
            ) {
              const imageUrls = job.result.metadata.baseImages.map(
                (img: { url?: string } | string) =>
                  typeof img === 'string' ? img : img.url || ''
              );
              setBaseImages(imageUrls);
            }

            setShowProcessingModal(true);
            setShowQueuedModal(false);

            // Don't stop polling - user might click continue again
            // stopPolling(); // Removed - keep polling in case status changes
          } else if (job.status === 'queued' || job.status === 'processing') {
            // Update current job with latest data
            setCurrentJob(job);

            if (job.status === 'queued') {
              setShowQueuedModal(true);
              setShowProcessingModal(false);
              setCurrentJobStatus('processing');
            } else {
              setShowQueuedModal(false);
              setShowProcessingModal(true);
              setCurrentJobStatus('processing');
            }
          }
        } catch (error) {
          console.error('[GALLERY] Error fetching job status:', error);
        }
      };

      poll();
      pollingIntervalRef.current = setInterval(poll, 30000);
    },
    [getJobStatus, stopPolling]
  );

  const handleFiltersChange = (newFilters: GalleryFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleItemSelect = (item: GalleryItem) => {
    console.log('[GALLERY] Item selected:', item.status, item._id);

    // Convert GalleryItem to GenerationJob format
    const job: GenerationJob = {
      _id: item._id,
      id: item._id,
      userId: item.userId,
      profileId:
        typeof item.profileId === 'string'
          ? item.profileId
          : item.profileId._id,
      templateId:
        typeof item.templateId === 'string'
          ? item.templateId
          : item.templateId._id,
      priority: item.priority,
      status: item.status as 'queued' | 'processing' | 'completed' | 'failed',
      creditsReserved: item.creditsReserved,
      retryCount: item.retryCount,
      generationContext: {
        posterType: item.generationContext?.posterType || 'wish',
        diffusionModel:
          (item.aiProvider?.diffusion as
            | 'nano_banana'
            | 'nano_banana_pro'
            | 'seeddream_4_5'
            | 'gpt_1_5_image'
            | 'midjourney') || 'nano_banana',
        diffusionProvider: 'fal-ai',
        posterSpecs: {
          aspectRatio: (item.result?.metadata?.aspectRatio || '1:1') as
            | '1:1'
            | '16:9'
            | '9:16'
            | '4:3',
          quality: (item.generationContext?.posterSpecs?.quality || 1) as
            | 0.5
            | 1
            | 2,
        },
      },
      result: {
        imageUrl: item.result?.imageUrl,
        imagekitFileId: item.result?.imagekitFileId,
        thumbnailUrl: item.result?.thumbnailUrl,
        metadata: {
          baseImages: item.result?.metadata?.baseImages || [],
          ...item.result?.metadata,
        },
      },
      error: item.error,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      completedAt: item.completedAt,
      startedAt: item.startedAt,
    };

    console.log('[GALLERY] Setting currentJob and currentJobId');

    // Stop any existing polling first
    stopPolling();

    setCurrentJob(job);
    setCurrentJobId(job.id || job._id);

    // Handle different status types
    if (item.status === 'queued') {
      console.log('[GALLERY] Opening QueuedModal for queued status');

      // Open QueuedModal and start polling
      setShowQueuedModal(true);
      setShowProcessingModal(false);
      setWorkflowMode('generation');
      workflowModeRef.current = 'generation';

      console.log('[GALLERY] Modal states set - showQueuedModal: true');

      // Start polling to track when it moves to processing
      startPolling(job.id || job._id);
    } else if (item.status === 'processing') {
      // Determine if it's generation or enhancement mode
      const isEnhancementMode = !!item.result;

      console.log(
        '[GALLERY] Processing card - Enhancement mode:',
        isEnhancementMode
      );
      console.log('[GALLERY] Opening ProcessingModal for processing status');

      setWorkflowMode(isEnhancementMode ? 'enhancement' : 'generation');
      workflowModeRef.current = isEnhancementMode
        ? 'enhancement'
        : 'generation';

      // Open ProcessingModal with appropriate mode
      setShowQueuedModal(false);
      setShowProcessingModal(true);
      setCurrentJobStatus('processing');

      console.log('[GALLERY] Modal states set - showProcessingModal: true');

      // Only start polling for processing items
      startPolling(job.id || job._id);
    } else if ((item.status as string) === 'pending') {
      console.log('[GALLERY] Opening ProcessingModal for pending status');

      // Open ProcessingModal in pending state (shows base images for selection)
      // NO POLLING - this is a static state waiting for user to select an image
      setShowQueuedModal(false);
      setShowProcessingModal(true);
      setCurrentJobStatus('pending');
      setWorkflowMode('generation');
      workflowModeRef.current = 'generation';

      if (item.result?.metadata?.baseImages) {
        const imageUrls = item.result.metadata.baseImages.map(
          (img: { url?: string } | string) =>
            typeof img === 'string' ? img : img.url || ''
        );
        setBaseImages(imageUrls);
        console.log('[GALLERY] Base images set:', imageUrls.length);
      }

      console.log('[GALLERY] Modal states set - showProcessingModal: true');
    } else if (item.status === 'completed') {
      console.log('[GALLERY] Opening ProcessingModal for completed status');

      // Open ProcessingModal showing final image with download
      // NO POLLING - this is final state
      setShowQueuedModal(false);
      setShowProcessingModal(true);
      setCurrentJobStatus('completed');
      setWorkflowMode('enhancement');
      workflowModeRef.current = 'enhancement';
      setFinalImageUrl(item.result?.imageUrl || null);

      console.log(
        '[GALLERY] Modal states set - showProcessingModal: true, finalImageUrl:',
        item.result?.imageUrl
      );
    } else if (item.status === 'failed') {
      console.log('[GALLERY] Opening ProcessingModal for failed status');

      // Open ProcessingModal with error state (no download button)
      // NO POLLING - this is final state
      setShowQueuedModal(false);
      setShowProcessingModal(true);
      setCurrentJobStatus('completed'); // Use completed layout but with error
      setWorkflowMode('enhancement');
      workflowModeRef.current = 'enhancement';
      setFinalImageUrl(null); // No image for failed

      console.log(
        '[GALLERY] Modal states set - showProcessingModal: true, isFailed: true'
      );
    }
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
    <Layout noPadding>
      <div className='flex min-h-full flex-col bg-gradient-to-br from-dark from-0% via-background via-75% to-muted/50 to-100%'>
        {/* Sticky Header */}
        <div className='sticky top-0 z-50 border-b border-border/50 bg-white/95 p-2 shadow-sm backdrop-blur-sm dark:bg-teal-950/95'>
          <div className='mx-auto max-w-7xl px-4 sm:px-4 md:px-6 lg:px-8'>
            {/* Compact Header Row */}
            <div className='py-1.5 sm:py-3'>
              <div className='flex items-center gap-2 sm:gap-4'>
                {/* Title & Count */}
                <div className='min-w-0 flex-1'>
                  <div className='flex items-center gap-2'>
                    <h1 className='text-lg font-semibold text-foreground sm:text-xl'>
                      Gallery
                    </h1>
                    {statusCounts.total > 0 && (
                      <span className='hidden text-sm text-muted-foreground sm:inline'>
                        {galleryItems.length} of {statusCounts.total}
                      </span>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className='flex shrink-0 items-center gap-1 sm:gap-2'>
                  {/* Filter/Sort Button & Popover */}
                  <div className='relative'>
                    <button
                      ref={filterButtonRef}
                      onClick={() => setIsPopoverOpen(!isPopoverOpen)}
                      title='Filter & Sort'
                      className={`flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-sm ${
                        filters.status ? 'border-teal-500 text-teal-600' : 'text-muted-foreground'
                      }`}
                    >
                      <svg
                        className='h-4 w-4'
                        viewBox='0 0 20 20'
                        fill='none'
                        xmlns='http://www.w3.org/2000/svg'
                      >
                        <path
                          stroke='currentColor'
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth='1.5'
                          d='M3 6h7M12.5 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M15 6h2M17 14h-7M7.5 16.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M5 14H3'
                        />
                      </svg>
                      <span className='hidden sm:inline'>
                        {filters.status ? filters.status : 'Filter'}
                      </span>
                    </button>

                    {/* Popover */}
                    {isPopoverOpen && (
                      <div
                        ref={popoverRef}
                        className='absolute right-0 top-10 z-30 w-64 rounded-xl border border-border bg-card p-3 shadow-lg sm:w-72 sm:p-4'
                      >
                        {/* Filter by */}
                        <div className='mb-3'>
                          <h4 className='mb-2 text-xs font-medium text-muted-foreground sm:text-sm'>
                            Filter by
                          </h4>
                          <div className='flex flex-wrap gap-1.5'>
                            <button
                              onClick={() => {
                                handleFiltersChange({ ...filters, status: undefined });
                                setIsPopoverOpen(false);
                              }}
                              className={`rounded-full px-2.5 py-1 text-xs transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                                !filters.status
                                  ? 'bg-teal-500 text-white'
                                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
                              }`}
                            >
                              {getStatusFilterLabel('all', statusCounts.total)}
                            </button>
                            <button
                              onClick={() => {
                                handleFiltersChange({ ...filters, status: 'completed' });
                                setIsPopoverOpen(false);
                              }}
                              className={`rounded-full px-2.5 py-1 text-xs transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                                filters.status === 'completed'
                                  ? 'bg-green-500 text-white'
                                  : 'bg-muted text-muted-foreground hover:bg-green-100 dark:hover:bg-green-900/20'
                              }`}
                            >
                              {getStatusFilterLabel('completed', statusCounts.completed)}
                            </button>
                            <button
                              onClick={() => {
                                handleFiltersChange({ ...filters, status: 'processing' });
                                setIsPopoverOpen(false);
                              }}
                              className={`rounded-full px-2.5 py-1 text-xs transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                                filters.status === 'processing'
                                  ? 'bg-blue-500 text-white'
                                  : 'bg-muted text-muted-foreground hover:bg-blue-100 dark:hover:bg-blue-900/20'
                              }`}
                            >
                              {getStatusFilterLabel('processing', statusCounts.processing)}
                            </button>
                            <button
                              onClick={() => {
                                handleFiltersChange({ ...filters, status: 'pending' });
                                setIsPopoverOpen(false);
                              }}
                              className={`rounded-full px-2.5 py-1 text-xs transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                                filters.status === 'pending'
                                  ? 'bg-yellow-500 text-white'
                                  : 'bg-muted text-muted-foreground hover:bg-yellow-100 dark:hover:bg-yellow-900/20'
                              }`}
                            >
                              {getStatusFilterLabel('pending', statusCounts.pending)}
                            </button>
                            <button
                              onClick={() => {
                                handleFiltersChange({ ...filters, status: 'failed' });
                                setIsPopoverOpen(false);
                              }}
                              className={`rounded-full px-2.5 py-1 text-xs transition-all sm:px-3 sm:py-1.5 sm:text-sm ${
                                filters.status === 'failed'
                                  ? 'bg-red-500 text-white'
                                  : 'bg-muted text-muted-foreground hover:bg-red-100 dark:hover:bg-red-900/20'
                              }`}
                            >
                              {getStatusFilterLabel('failed', statusCounts.failed)}
                            </button>
                          </div>
                        </div>

                        <hr className='my-3 border-border' />

                        {/* Sort by */}
                        <div>
                          <h4 className='mb-2 text-xs font-medium text-muted-foreground sm:text-sm'>
                            Sort by
                          </h4>
                          <div className='flex flex-col gap-0.5'>
                            {sortOptions.map(option => {
                              const isActive =
                                filters.sortBy === option.sortBy &&
                                filters.sortOrder === option.sortOrder;
                              return (
                                <button
                                  key={option.label}
                                  onClick={() => {
                                    handleFiltersChange({
                                      ...filters,
                                      sortBy: option.sortBy as 'createdAt' | 'updatedAt' | 'completedAt',
                                      sortOrder: option.sortOrder as 'asc' | 'desc',
                                    });
                                    setIsPopoverOpen(false);
                                  }}
                                  className='flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-foreground hover:bg-muted sm:px-3 sm:py-2 sm:text-sm'
                                >
                                  {isActive ? (
                                    <svg className='h-4 w-4 text-teal-500' viewBox='0 0 20 20' fill='currentColor'>
                                      <path fillRule='evenodd' d='M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z' clipRule='evenodd' />
                                    </svg>
                                  ) : (
                                    <span className='h-4 w-4' />
                                  )}
                                  {option.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Refresh Button */}
                  <button
                    onClick={handleRefresh}
                    disabled={refreshing || hasRecentProcessingItems}
                    title={hasRecentProcessingItems ? 'Auto-refreshing...' : 'Refresh'}
                    className='flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-sm'
                  >
                    <svg
                      className={`h-4 w-4 ${refreshing || hasRecentProcessingItems ? 'animate-spin' : ''}`}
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
                    <span className='hidden sm:inline'>Refresh</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chip - Horizontal scrollable on mobile */}
            {filters.status && (
              <div className='pb-2'>
                <div className='flex items-center gap-2'>
                  <span className='shrink-0 text-xs text-muted-foreground'>Active:</span>
                  <div className='flex items-center gap-1.5 overflow-x-auto scrollbar-hide'>
                    <div className='flex shrink-0 items-center gap-1 rounded-full bg-teal-500 px-2 py-0.5 text-xs text-white'>
                      <span className='capitalize'>{filters.status}</span>
                      <button
                        onClick={() => handleFiltersChange({ ...filters, status: undefined })}
                        className='rounded-full p-0.5 hover:bg-white/20'
                      >
                        <svg className='h-2.5 w-2.5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => handleFiltersChange({ ...filters, status: undefined })}
                    className='shrink-0 text-xs text-muted-foreground hover:text-foreground'
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Gallery Content */}
        <div className='mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8'>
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
                <p className='text-sm text-gray-500'>
                  You&apos;ve reached the end
                </p>
              </div>
            )}
          </>
        ) : (
          <div className='py-16 text-center'>
            <div className='mx-auto max-w-md'>
              <div className='mx-auto mb-6 flex justify-center'>
                <Mascot size='xl' animate={false} />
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
      </div>

      {/* Gallery Detail Modal (for completed items) */}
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

      {/* Queued Modal */}
      {(() => {
        console.log('[GALLERY RENDER] showQueuedModal:', showQueuedModal);
        console.log('[GALLERY RENDER] currentJobId:', currentJobId);
        console.log('[GALLERY RENDER] currentJob:', !!currentJob);
        console.log(
          '[GALLERY RENDER] Should render QueuedModal:',
          showQueuedModal && currentJobId && currentJob
        );
        return null;
      })()}

      {showQueuedModal && currentJobId && currentJob && (
        <ModalPortal>
          <QueuedModal
            jobId={currentJobId}
            templateName={
              typeof currentJob.templateId === 'string'
                ? currentJob.templateId
                : (currentJob.templateId as { name?: string })?.name ||
                  'Template'
            }
            onClose={() => {
              setShowQueuedModal(false);
              stopPolling();
              setCurrentJobId(null);
              setCurrentJob(null);
              loadGalleryItems(1, true, false);
            }}
          />
        </ModalPortal>
      )}

      {/* Processing Modal */}
      {(() => {
        console.log(
          '[GALLERY RENDER] showProcessingModal:',
          showProcessingModal
        );
        console.log('[GALLERY RENDER] currentJobId:', currentJobId);
        console.log('[GALLERY RENDER] currentJob:', !!currentJob);
        console.log(
          '[GALLERY RENDER] Should render modal:',
          showProcessingModal && currentJobId && currentJob
        );
        return null;
      })()}

      {showProcessingModal && currentJobId && currentJob && (
        <ModalPortal>
          <ProcessingModal
            jobId={currentJobId}
            templateName={
              typeof currentJob.templateId === 'string'
                ? currentJob.templateId
                : (currentJob.templateId as { name?: string })?.name ||
                  'Template'
            }
            templateImageUrl={
              currentJobStatus === 'pending'
                ? '' // Don't show final image when in pending state (retry scenario)
                : finalImageUrl || currentJob.result?.imageUrl || ''
            }
            posterType={currentJob.generationContext?.posterType || 'wish'}
            aspectRatio={
              currentJob.generationContext?.posterSpecs?.aspectRatio || '1:1'
            }
            quality={currentJob.generationContext?.posterSpecs?.quality || 1}
            brandName={
              typeof currentJob.profileId === 'string'
                ? currentJob.profileId
                : 'Brand'
            }
            onClose={() => {
              setShowProcessingModal(false);
              stopPolling();
              setCurrentJobId(null);
              setCurrentJob(null);
              setBaseImages([]);
              setFinalImageUrl(null);
              loadGalleryItems(1, true, false);
            }}
            jobStatus={currentJobStatus}
            baseImages={baseImages}
            mode={workflowMode}
            isFailed={currentJob.status === 'failed'}
            errorMessage={currentJob.error?.message}
            onEnhance={async imageUrl => {
              console.log('[GALLERY] Enhance requested for:', imageUrl);

              if (!currentJobId) {
                console.error('[GALLERY] No job ID available for enhancement');
                toast.error('Failed to submit your request');
                throw new Error('No job ID available');
              }

              try {
                // Check if user has an active profile in localStorage
                console.log(
                  '[GALLERY] Checking for active profile in localStorage...'
                );
                const activeProfileData =
                  localStorage.getItem('activeProfileID');

                if (!activeProfileData) {
                  console.warn(
                    '[GALLERY] No active profile found in localStorage'
                  );
                  toast.error('Please create a brand profile first', {
                    description:
                      'You need at least one brand profile to continue your generation.',
                    action: {
                      label: 'Create Profile',
                      onClick: () => navigate('/brands'),
                    },
                  });
                  // Route to brands page
                  navigate('/brands');
                  throw new Error('No active profile');
                }

                console.log('[GALLERY] Active profile found in localStorage');

                const response = await enhanceImage(currentJobId, imageUrl);

                if (!response.success) {
                  toast.error('Failed to submit your request');
                  throw new Error('Enhancement request failed');
                }

                // Update workflow mode to enhancement
                setWorkflowMode('enhancement');
                workflowModeRef.current = 'enhancement';

                // Reset job status to processing
                setCurrentJobStatus('processing');

                // Show queued modal first
                setShowQueuedModal(true);
                setShowProcessingModal(false);

                // Refresh gallery to update the card status (pending -> processing/queued)
                console.log(
                  '[GALLERY] Refreshing gallery after enhancement request'
                );
                loadGalleryItems(1, true, false);

                // Start polling for the enhancement job
                console.log(
                  '[GALLERY] Enhancement job created, starting polling'
                );
                startPolling(currentJobId);
              } catch (error) {
                console.error('[GALLERY] Enhancement failed:', error);

                // Only show generic error if it's not the "no profiles" error
                if (
                  error instanceof Error &&
                  error.message !== 'No active profiles'
                ) {
                  toast.error('Failed to submit your request');
                }

                throw error; // Re-throw to let the modal handle button state
              }
            }}
          />
        </ModalPortal>
      )}
    </Layout>
  );
};
