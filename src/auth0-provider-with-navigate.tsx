import { Auth0Provider } from '@auth0/auth0-react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthProvider';

interface Auth0ProviderWithNavigateProps {
  children: React.ReactNode;
}

export const Auth0ProviderWithNavigate: React.FC<
  Auth0ProviderWithNavigateProps
> = ({ children }) => {
  const navigate = useNavigate();

  const domain = import.meta.env.VITE_AUTH0_DOMAIN;
  const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
  const redirectUri =
    import.meta.env.VITE_AUTH0_REDIRECT_URI || window.location.origin;
  const audience = import.meta.env.VITE_AUTH0_AUDIENCE;

  const onRedirectCallback = (appState?: any) => {
    navigate(appState?.returnTo || window.location.pathname);
  };

  if (!(domain && clientId && redirectUri)) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-red-50'>
        <div className='rounded-lg bg-white p-6 shadow-lg'>
          <h2 className='mb-2 text-xl font-semibold text-red-600'>
            Configuration Error
          </h2>
          <p className='text-gray-600'>
            Auth0 configuration is missing. Please check your environment
            variables.
          </p>
          <div className='mt-4 text-sm text-gray-500'>
            <p>Required variables:</p>
            <ul className='mt-2 list-inside list-disc'>
              <li>VITE_AUTH0_DOMAIN</li>
              <li>VITE_AUTH0_CLIENT_ID</li>
              <li>VITE_AUTH0_REDIRECT_URI (optional)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        audience: audience,
        redirect_uri: redirectUri,
      }}
      onRedirectCallback={onRedirectCallback}
    >
      <AuthProvider>{children}</AuthProvider>
    </Auth0Provider>
  );
};
