import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { RecoilRoot } from 'recoil';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import './styles/skeleton.css';
import App from './App.tsx';
import { Auth0ProviderWithNavigate } from './auth0-provider-with-navigate';
import { ThemeProvider } from './contexts/ThemeProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <RecoilRoot>
        <BrowserRouter>
          <Auth0ProviderWithNavigate>
            <ThemeProvider>
              <App />
            </ThemeProvider>
          </Auth0ProviderWithNavigate>
        </BrowserRouter>
      </RecoilRoot>
    </HelmetProvider>
  </StrictMode>
);
