import { useAuth0 } from '@auth0/auth0-react';
import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
// import { Toaster } from 'react-hot-toast';
import { PageLoader } from './components/PageLoader';
import { AuthenticationGuard } from './components/AuthenticationGuard';
import './utils/devTools'; // Enable dev tools in console
import {
  LoginPage,
  DashboardPage,
  CallbackPage,
  ProfilesPage,
  TemplatesPage,
  GeneratePage,
  GalleryPage,
  SubscriptionPage,
  AdminPage,
  BrandsPage,
  BrandFlowPage,
  BrandViewPage,
  HomePage,
} from './pages';
import { AdminGuard } from './components/AdminGuard';
import LoadingStatesDemo from './components/examples/LoadingStatesDemo';
import { Toaster } from 'sonner';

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
      <Routes>
        {/* Public routes */}
        <Route path='/login' element={<LoginPage />} />
        <Route path='/callback' element={<CallbackPage />} />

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
          path='/profiles'
          element={<AuthenticationGuard component={ProfilesPage} />}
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

        {/* Brand routes */}
        <Route
          path='/brands'
          element={<AuthenticationGuard component={BrandsPage} />}
        />
        <Route
          path='/brands/new'
          element={<AuthenticationGuard component={BrandFlowPage} />}
        />
        <Route
          path='/brands/new/:step'
          element={<AuthenticationGuard component={BrandFlowPage} />}
        />
        <Route
          path='/brands/:id'
          element={<AuthenticationGuard component={BrandViewPage} />}
        />
        <Route
          path='/brands/:id/edit'
          element={<AuthenticationGuard component={BrandFlowPage} />}
        />
        <Route
          path='/brands/:id/edit/:step'
          element={<AuthenticationGuard component={BrandFlowPage} />}
        />

        {/* Default redirect - redirect to login if not authenticated, otherwise to home */}
        <Route
          path='/'
          element={
            <Navigate to={isAuthenticated ? '/home' : '/login'} replace />
          }
        />

        {/* Catch all route - redirect to login if not authenticated, otherwise to home */}
        <Route
          path='*'
          element={
            <Navigate to={isAuthenticated ? '/home' : '/login'} replace />
          }
        />
      </Routes>

      {/* Toast notifications - white background, black text, top-right */}
      <Toaster
        position='top-right'
        toastOptions={{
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
