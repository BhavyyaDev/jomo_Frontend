import React, { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
  PageLoader,
  LoadingOverlay,
  ErrorBoundary,
  ProgressiveImage,
  DashboardSkeleton,
  TemplateGridSkeleton,
  ProfileFormSkeleton,
} from '../ui';
import { SearchResultsBar } from '../SearchResultsBar';

// Component that throws an error for testing
const ErrorComponent: React.FC<{ shouldThrow: boolean }> = ({
  shouldThrow,
}) => {
  if (shouldThrow) {
    throw new Error('This is a test error for demonstration');
  }
  return (
    <div className='p-4 text-green-600'>No error - component working fine!</div>
  );
};

const LoadingStatesDemo: React.FC = () => {
  const [showPageLoader, setShowPageLoader] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [showError, setShowError] = useState(false);
  const [activeSkeletonDemo, setActiveSkeletonDemo] = useState<
    'dashboard' | 'templates' | 'profile' | null
  >(null);

  // SearchResultsBar demo state
  const [resultsCount, setResultsCount] = useState(42);
  const [sortBy, setSortBy] = useState('popularity');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchLoading, setSearchLoading] = useState(false);

  const handleShowPageLoader = () => {
    setShowPageLoader(true);
    setTimeout(() => setShowPageLoader(false), 3000);
  };

  const handleShowOverlay = () => {
    setShowOverlay(true);
    setTimeout(() => setShowOverlay(false), 2000);
  };

  const handleSortChange = (
    newSortBy: string,
    newSortOrder: 'asc' | 'desc'
  ) => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
  };

  const handleSearchLoadingToggle = () => {
    setSearchLoading(!searchLoading);
  };

  return (
    <div className='min-h-screen bg-background p-6'>
      <div className='mx-auto max-w-6xl space-y-8'>
        <div className='space-y-4 text-center'>
          <h1 className='text-3xl font-bold'>
            Loading States & Error Handling Demo
          </h1>
          <p className='text-muted-foreground'>
            Demonstration of all loading components and error boundaries
          </p>
        </div>

        {/* Basic Components */}
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {/* Skeleton Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Skeletons</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>Text skeleton:</p>
                <Skeleton height={16} width='80%' />
              </div>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Avatar skeleton:
                </p>
                <Skeleton width={48} height={48} rounded />
              </div>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Button skeleton:
                </p>
                <Skeleton height={40} width={120} />
              </div>
            </CardContent>
          </Card>

          {/* Page Loader Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Page Loaders</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <Button onClick={handleShowPageLoader} variant='primary'>
                Show Page Loader
              </Button>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Minimal variant:
                </p>
                <div className='rounded border p-4'>
                  <PageLoader variant='minimal' fullScreen={false} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Loading Overlay Example */}
          <Card>
            <CardHeader>
              <CardTitle>Loading Overlay</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <Button onClick={handleShowOverlay} variant='secondary'>
                Show Loading Overlay
              </Button>
              <LoadingOverlay isVisible={showOverlay} message='Processing...'>
                <div className='flex h-32 items-center justify-center rounded bg-muted'>
                  <p className='text-muted-foreground'>
                    Content behind overlay
                  </p>
                </div>
              </LoadingOverlay>
            </CardContent>
          </Card>
        </div>

        {/* Progressive Image Example */}
        <Card>
          <CardHeader>
            <CardTitle>Progressive Image Loading</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  With lazy loading:
                </p>
                <ProgressiveImage
                  src='https://picsum.photos/300/200?random=1'
                  alt='Demo image 1'
                  width={300}
                  height={200}
                  className='rounded'
                />
              </div>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  With placeholder:
                </p>
                <ProgressiveImage
                  src='https://picsum.photos/300/200?random=2'
                  alt='Demo image 2'
                  placeholderSrc='https://picsum.photos/30/20?random=2'
                  width={300}
                  height={200}
                  className='rounded'
                />
              </div>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Error state (broken URL):
                </p>
                <ProgressiveImage
                  src='https://broken-url.com/image.jpg'
                  alt='Broken image'
                  width={300}
                  height={200}
                  className='rounded'
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SearchResultsBar Example */}
        <Card>
          <CardHeader>
            <CardTitle>SearchResultsBar Component</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex flex-wrap gap-2'>
              <Button
                onClick={handleSearchLoadingToggle}
                variant={searchLoading ? 'primary' : 'outline'}
              >
                {searchLoading ? 'Stop Loading' : 'Show Loading'}
              </Button>
              <Button onClick={() => setResultsCount(0)} variant='outline'>
                No Results
              </Button>
              <Button onClick={() => setResultsCount(1)} variant='outline'>
                1 Result
              </Button>
              <Button
                onClick={() => setResultsCount(1234567)}
                variant='outline'
              >
                Many Results
              </Button>
            </div>
            <div className='rounded-lg border p-4'>
              <SearchResultsBar
                resultsCount={resultsCount}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortChange={handleSortChange}
                loading={searchLoading}
              />
            </div>
            <div className='text-sm text-muted-foreground'>
              Current sort: {sortBy} ({sortOrder})
            </div>
          </CardContent>
        </Card>

        {/* Error Boundary Example */}
        <Card>
          <CardHeader>
            <CardTitle>Error Boundary</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex space-x-4'>
              <Button
                onClick={() => setShowError(!showError)}
                variant={showError ? 'danger' : 'outline'}
              >
                {showError ? 'Fix Error' : 'Trigger Error'}
              </Button>
            </div>
            <ErrorBoundary showDetails>
              <ErrorComponent shouldThrow={showError} />
            </ErrorBoundary>
          </CardContent>
        </Card>

        {/* Skeleton Demos */}
        <Card>
          <CardHeader>
            <CardTitle>Complex Skeleton Layouts</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex flex-wrap gap-2'>
              <Button
                onClick={() =>
                  setActiveSkeletonDemo(
                    activeSkeletonDemo === 'dashboard' ? null : 'dashboard'
                  )
                }
                variant={
                  activeSkeletonDemo === 'dashboard' ? 'primary' : 'outline'
                }
              >
                Dashboard Skeleton
              </Button>
              <Button
                onClick={() =>
                  setActiveSkeletonDemo(
                    activeSkeletonDemo === 'templates' ? null : 'templates'
                  )
                }
                variant={
                  activeSkeletonDemo === 'templates' ? 'primary' : 'outline'
                }
              >
                Template Grid Skeleton
              </Button>
              <Button
                onClick={() =>
                  setActiveSkeletonDemo(
                    activeSkeletonDemo === 'profile' ? null : 'profile'
                  )
                }
                variant={
                  activeSkeletonDemo === 'profile' ? 'primary' : 'outline'
                }
              >
                Profile Form Skeleton
              </Button>
            </div>

            {activeSkeletonDemo === 'dashboard' && (
              <div className='rounded-lg border p-4'>
                <DashboardSkeleton />
              </div>
            )}

            {activeSkeletonDemo === 'templates' && (
              <div className='rounded-lg border p-4'>
                <TemplateGridSkeleton itemCount={6} columns={3} />
              </div>
            )}

            {activeSkeletonDemo === 'profile' && (
              <div className='rounded-lg border p-4'>
                <ProfileFormSkeleton />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Full Screen Page Loader */}
      {showPageLoader && (
        <PageLoader message='Loading application...' variant='branded' />
      )}
    </div>
  );
};

export default LoadingStatesDemo;
