// src/services/apiService.ts
import { getCachedToken, cacheToken } from './tokenService';
import { useAuth0 } from '@auth0/auth0-react';

export function useApiService() {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();

  // Get valid token - check cache first then refresh if needed
  async function getValidToken(): Promise<string | null> {
    if (!isAuthenticated) return null;

    let token = getCachedToken();
    if (token) {
      return token;
    }
    try {
      const t = await getAccessTokenSilently({ detailedResponse: true });
      token = t.access_token;
      cacheToken(token, t.expires_in);
      return token;
    } catch (error) {
      console.error('Error fetching fresh token:', error);
      return null;
    }
  }

  // Generic API call with Authorization header
  async function callApi<T>(url: string, options?: RequestInit): Promise<T> {
    const token = await getValidToken();
    if (!token) {
      throw new Error('No valid auth token available');
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...(options?.headers || {}),
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `API error: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    // Assuming JSON response - adjust if you expect something else
    return response.json() as Promise<T>;
  }

  return { callApi };
}
