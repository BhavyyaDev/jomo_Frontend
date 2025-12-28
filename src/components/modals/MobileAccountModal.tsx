import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { useRecoilValue } from 'recoil';
import { X, Sun, Moon, Zap, CreditCard } from 'lucide-react';
import { createPortal } from 'react-dom';
import { creditBalanceState, userProfileDataState } from '../../state/atoms';
import { useTheme } from '../../contexts/ThemeProvider';
import { LogoutButton } from '../LogoutButton';

interface MobileAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileAccountModal: React.FC<MobileAccountModalProps> = ({
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const { user: auth0User } = useAuth0();
  const creditBalance = useRecoilValue(creditBalanceState);
  const userProfileData = useRecoilValue(userProfileDataState);
  const { theme, toggleTheme } = useTheme();

  if (!isOpen) return null;

  const getPlanLabel = () => {
    const planTier = userProfileData?.plan?.tier || 'free';

    switch (planTier.toLowerCase()) {
      case 'free':
        return 'FREE';
      case 'basic':
        return 'BASIC';
      case 'pro':
        return 'PRO';
      case 'enterprise':
        return 'ENTERPRISE';
      default:
        return planTier.toUpperCase();
    }
  };

  const handleUpgradeClick = () => {
    navigate('/subscription?tab=plans');
    onClose();
  };

  const handleThemeToggle = () => {
    toggleTheme();
  };

  return createPortal(
    <>
      {/* Backdrop - Transparent, click to close */}
      <div className='fixed inset-0 z-[9998]' onClick={onClose} />

      {/* Modal - Positioned at bottom right, above bottom nav */}
      <div className='fixed bottom-20 right-4 z-[9999] w-80 max-w-[calc(100vw-2rem)] animate-fade-in'>
        <div className='overflow-hidden rounded-2xl border border-border bg-card shadow-2xl'>
          {/* Header */}
          <div className='relative border-b border-border bg-gradient-to-r from-primary/10 to-primary/5 p-4'>
            <button
              onClick={onClose}
              className='absolute right-3 top-3 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground'
            >
              <X className='h-5 w-5' />
            </button>

            <div className='flex items-center space-x-3'>
              {auth0User?.picture && (
                <img
                  src={auth0User.picture}
                  alt='Profile'
                  className='h-14 w-14 rounded-full border-2 border-primary/30'
                />
              )}
              <div className='flex-1'>
                <p className='text-base font-semibold text-foreground'>
                  {auth0User?.name}
                </p>
                <p className='text-xs font-bold uppercase tracking-wider text-primary'>
                  {getPlanLabel()} Plan
                </p>
              </div>
            </div>
          </div>

          {/* Credits Display */}
          <div className='border-b border-border bg-gradient-to-r from-primary/5 to-transparent p-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-2'>
                <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10'>
                  <Zap className='h-5 w-5 text-primary' />
                </div>
                <div>
                  <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                    Credits Left
                  </p>
                  <p className='text-xl font-bold text-primary'>
                    {creditBalance}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className='space-y-2 p-4'>
            {/* Upgrade Plan Button */}
            <button
              onClick={handleUpgradeClick}
              className='flex w-full items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-primary to-primary/90 px-4 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:scale-[1.02] hover:shadow-xl'
            >
              <CreditCard className='h-5 w-5' />
              <span>Upgrade Plan</span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={handleThemeToggle}
              className='flex w-full items-center space-x-3 rounded-xl border border-border bg-muted/30 px-4 py-3 transition-colors hover:bg-muted/50'
            >
              {theme === 'dark' ? (
                <>
                  <Sun className='h-5 w-5 text-yellow-500' />
                  <span className='text-sm font-medium'>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className='h-5 w-5 text-slate-700' />
                  <span className='text-sm font-medium'>Dark Mode</span>
                </>
              )}
            </button>

            {/* Sign Out Button */}
            <div className='pt-2'>
              <LogoutButton className='w-full border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/20' />
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
};
