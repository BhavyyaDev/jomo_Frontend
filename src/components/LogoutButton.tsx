import { useAuth0 } from '@auth0/auth0-react';
import React from 'react';

interface LogoutButtonProps {
  className?: string;
  compact?: boolean;
}

export const LogoutButton: React.FC<LogoutButtonProps> = ({ 
  className = "inline-flex items-center space-x-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-medium px-4 py-2 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 group",
  compact = false
}) => {
  const { logout } = useAuth0();

  const handleLogout = () => {
    logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  };

  return (
    <button 
      className={className} 
      onClick={handleLogout}
      aria-label="Sign out"
      title="Sign out"
    >
      <svg 
        className={`${compact ? 'w-3 h-3' : 'w-3 h-3 sm:w-4 sm:h-4'} group-hover:scale-110 transition-transform flex-shrink-0`} 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
      <span className={`${compact ? 'hidden' : 'hidden xs:inline'}`}>Sign Out</span>
      <span className={`${compact ? 'inline' : 'xs:hidden'}`}>Out</span>
    </button>
  );
};