import { useAuth0 } from '@auth0/auth0-react';
import React from 'react';

interface SignupButtonProps {
  className?: string;
  returnTo?: string;
}

export const SignupButton: React.FC<SignupButtonProps> = ({
  className = 'w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-3 group',
  returnTo = '/home',
}) => {
  const { loginWithRedirect } = useAuth0();

  const handleSignUp = async () => {
    await loginWithRedirect({
      appState: {
        returnTo: returnTo,
      },
      authorizationParams: {
        prompt: 'login',
        screen_hint: 'signup',
      },
    });
  };

  return (
    <button className={className} onClick={handleSignUp}>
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
          d='M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z'
        />
      </svg>
      <span>Sign Up with Auth0</span>
    </button>
  );
};
