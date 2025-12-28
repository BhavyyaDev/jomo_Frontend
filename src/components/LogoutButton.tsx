import { useAuth0 } from '@auth0/auth0-react';
import React from 'react';
import { LogOut } from 'lucide-react'; // lightweight modern icon

interface LogoutButtonProps {
  className?: string;
  compact?: boolean;
}

export const LogoutButton: React.FC<LogoutButtonProps> = ({
  className = '',
  compact = false,
}) => {
  const { logout } = useAuth0();

  const handleLogout = () => {
    // Clear all app-related localStorage items before logout
    try {
      // Clear user profile data
      localStorage.removeItem('user_profile_data');

      // Clear active brand/profile
      localStorage.removeItem('activeProfileID');

      // Clear authentication tokens
      localStorage.removeItem('authToken');
      localStorage.removeItem('authTokenExpiry');
      localStorage.removeItem('auth0_access_token');
      localStorage.removeItem('auth0_token_expiry');

      // Clear brand creation form drafts
      localStorage.removeItem('brandFormDraft');
      localStorage.removeItem('brandDraft');

      // Clear Razorpay keys (payment gateway tracking)
      localStorage.removeItem('rzp_device_id');
      localStorage.removeItem('rzp_checkout_anon_id');

      // Clear suggestion cache (all items starting with 'suggestion_cache_')
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('suggestion_cache_')) {
          localStorage.removeItem(key);
        }
      });

      // Note: We keep 'theme' preference as it's a user preference that should persist

      console.log('[Logout] All app-related localStorage items cleared');
    } catch (error) {
      console.error('[Logout] Error clearing localStorage:', error);
    }

    // Proceed with Auth0 logout
    logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  };

  return (
    <button
      onClick={handleLogout}
      aria-label='Sign out'
      title='Sign out'
      className={`group relative inline-flex items-center justify-center overflow-hidden ${compact ? 'px-3 py-2' : 'px-5 py-2.5'} rounded-xl bg-gradient-to-r from-rose-600 to-red-500 font-semibold tracking-wide text-white shadow-md transition-all duration-300 hover:scale-[1.03] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 ${className}`}
    >
      {/* Icon */}
      <LogOut
        className={`${
          compact ? 'h-4 w-4' : 'h-4 w-4 sm:h-5 sm:w-5'
        } mr-0 transition-transform duration-300 group-hover:rotate-12 sm:mr-2`}
      />

      {/* Label */}
      <span
        className={`transition-opacity duration-300 ${
          compact ? 'hidden sm:inline' : 'inline'
        }`}
      >
        Sign Out
      </span>

      {/* Ripple effect */}
      <span className='absolute inset-0 rounded-xl bg-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100' />
    </button>
  );
};
