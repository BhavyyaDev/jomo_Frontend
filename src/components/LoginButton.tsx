import { useAuth0 } from '@auth0/auth0-react';
import React from 'react';

interface LoginButtonProps {
  className?: string;
  returnTo?: string;
  children?: React.ReactNode;
}

export const LoginButton: React.FC<LoginButtonProps> = ({
  className = 'w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-3 group',
  returnTo = '/home',
  children,
}) => {
  const { loginWithRedirect } = useAuth0();

  const handleLogin = async () => {
    await loginWithRedirect({
      appState: {
        returnTo: returnTo,
      },
      authorizationParams: {
        prompt: 'login',
      },
    });
  };

  return (
    <button className={className} onClick={handleLogin}>
      {children || (
        <>
          <svg
            className='h-5 w-5 transition-transform group-hover:scale-110'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1'
            />
          </svg>
          <span>Sign In with Auth0</span>
        </>
      )}
    </button>
  );
};
