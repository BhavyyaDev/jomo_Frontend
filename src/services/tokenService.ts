// src/services/tokenService.js

const TOKEN_KEY = 'auth0_access_token';
const EXPIRY_KEY = 'auth0_token_expiry';

// Store token and expiry (in ms)
export function cacheToken(token: string, expiresInSeconds: number) {
  const expiresAt = Date.now() + expiresInSeconds * 1000; // expiresIn from Auth0 is in seconds
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(EXPIRY_KEY, expiresAt.toString());
}

// Get token if not expired
export function getCachedToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  const expiry = localStorage.getItem(EXPIRY_KEY);
  if (!token || !expiry) return null;
  if (Date.now() > Number(expiry)) {
    // Expired, clean up
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRY_KEY);
    return null;
  }
  return token;
}

// Clear (for logout etc)
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EXPIRY_KEY);
}
