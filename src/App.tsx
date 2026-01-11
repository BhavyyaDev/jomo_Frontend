import { useAuth0 } from '@auth0/auth0-react';
import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PageLoader } from './components/PageLoader';
import { AuthenticationGuard } from './components/AuthenticationGuard';
import './utils/devTools'; // Enable dev tools in console
import {
  LoginPage,
  CallbackPage,
  HomePage,
  LeadsPage,
  TrialPage,
} from './pages';
import { AdminGuard } from './components/AdminGuard';
import { Toaster } from 'sonner';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

// Lazy load heavy components for code splitting
const LandingPagePublic = lazy(() =>
  import('./pages/LandingPagePublic').then(m => ({
    default: m.LandingPagePublic || m.default,
  }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage }))
);
const BrandKit = lazy(() =>
  import('./pages/BrandKit').then(m => ({ default: m.BrandKit }))
);
const TemplatesPage = lazy(() =>
  import('./pages/TemplatePage').then(m => ({ default: m.TemplatePage }))
);
const GeneratePage = lazy(() =>
  import('./pages/GeneratePage').then(m => ({ default: m.GeneratePage }))
);
const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then(m => ({ default: m.GalleryPage }))
);
const SubscriptionPage = lazy(() =>
  import('./pages/SubscriptionPage').then(m => ({
    default: m.SubscriptionPage,
  }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then(m => ({ default: m.AdminPage }))
);
const BrandsPage = lazy(() =>
  import('./pages/BrandsPage').then(m => ({ default: m.BrandsPage }))
);
const BrandFlowPage = lazy(() =>
  import('./pages/BrandFlowPage').then(m => ({ default: m.BrandFlowPage }))
);
const BrandViewPage = lazy(() =>
  import('./pages/BrandViewPage').then(m => ({ default: m.BrandViewPage }))
);
const LoadingStatesDemo = lazy(() =>
  import('./components/examples/LoadingStatesDemo').then(m => ({
    default: m.default,
  }))
);
const AuthRedirectPage = lazy(() =>
  import('./pages/AuthRedirectPage').then(m => ({
    default: m.AuthRedirectPage,
  }))
);
const LegNextPage = lazy(() =>
  import('./pages/LegNextPage').then(m => ({
    default: m.LegNextPage || m.default,
  }))
);

export const App: React.FC = () => {
  const { isLoading, isAuthenticated } = useAuth0();

  // Initialize theme on app load
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    const root = window.document.documentElement;

    // Check system preference if no saved theme
    const theme =
      savedTheme ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light');

    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, []);

  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <div className='bg-gradient-theme min-h-screen'>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public routes */}
          <Route
            path='/'
            element={
              isAuthenticated ? (
                <Navigate to='/home' replace />
              ) : (
                <LandingPagePublic />
              )
            }
          />
          <Route path='/leads' element={<LeadsPage />} />
          <Route path='/trial' element={<TrialPage />} />
          <Route path='/legnext' element={<LegNextPage />} />
          <Route path='/login' element={<LoginPage />} />
          <Route path='/callback' element={<CallbackPage />} />

          {/* Auth redirect - handles post-auth routing based on profile */}
          <Route
            path='/auth-redirect'
            element={<AuthenticationGuard component={AuthRedirectPage} />}
          />

          {/* Protected routes */}
          <Route
            path='/home'
            element={<AuthenticationGuard component={HomePage} />}
          />
          <Route
            path='/dashboard'
            element={<AuthenticationGuard component={DashboardPage} />}
          />
          <Route
            path='/example'
            element={<AuthenticationGuard component={LoadingStatesDemo} />}
          />
          <Route
            path='/brands'
            element={
              <ErrorBoundary>
                <AuthenticationGuard component={BrandKit} />
              </ErrorBoundary>
            }
          />
          <Route
            path='/templates'
            element={<AuthenticationGuard component={TemplatesPage} />}
          />
          <Route
            path='/generate'
            element={<AuthenticationGuard component={GeneratePage} />}
          />
          <Route
            path='/gallery'
            element={<AuthenticationGuard component={GalleryPage} />}
          />
          <Route
            path='/subscription'
            element={<AuthenticationGuard component={SubscriptionPage} />}
          />
          <Route path='/admin' element={<AdminGuard component={AdminPage} />} />

          {/* Legacy brand routes - keeping for backward compatibility */}
          <Route
            path='/profiles'
            element={<AuthenticationGuard component={BrandsPage} />}
          />
          <Route
            path='/profiles/new'
            element={<AuthenticationGuard component={BrandFlowPage} />}
          />
          <Route
            path='/profiles/new/:step'
            element={<AuthenticationGuard component={BrandFlowPage} />}
          />
          <Route
            path='/profiles/:id'
            element={<AuthenticationGuard component={BrandViewPage} />}
          />
          <Route
            path='/profiles/:id/edit'
            element={<AuthenticationGuard component={BrandFlowPage} />}
          />
          <Route
            path='/profiles/:id/edit/:step'
            element={<AuthenticationGuard component={BrandFlowPage} />}
          />

          {/* Catch all route - redirect to home if authenticated, otherwise to landing */}
          <Route
            path='*'
            element={<Navigate to={isAuthenticated ? '/home' : '/'} replace />}
          />
        </Routes>
      </Suspense>

      {/* Toast notifications - top-center position with 3s auto-dismiss */}
      <Toaster
        position='top-center'
        toastOptions={{
          duration: 3000,
          style: {
            background: 'white',
            color: 'black',
            border: '1px solid #e5e7eb',
          },
        }}
      />
    </div>
  );
};

export default App;
