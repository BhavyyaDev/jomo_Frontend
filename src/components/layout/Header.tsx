import React, { useState, useRef, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useRecoilValue } from 'recoil';
import {
  Menu,
  X,
  Bell,
  Search,
  MoreVertical,
  Settings,
  User,
} from 'lucide-react';
import { creditBalanceState, subscriptionState } from '../../state/atoms';
import { ThemeToggle } from '../ThemeToggle';
import { LogoutButton } from '../LogoutButton';
import { Button, Logo } from '../ui';
import { SubscriptionBadge } from '../SubscriptionBadge';

interface UserProfile {
  user: {
    id: string;
    auth0Id: string;
    email: string;
    status: string;
    emailVerified: boolean;
    roles: string[];
    permissions: string[];
    createdAt: string;
    metadata: {
      updated_at: string;
    };
  };
  credits: {
    userId: string;
    defaultCredits: number;
    subscriptionCredits: number;
    reservedCredits: number;
    totalCredits: number;
    availableCredits: number;
    walletExists: boolean;
    lastUpdated: string;
  };
}

interface HeaderProps {
  onMenuToggle: () => void;
  profile: UserProfile | null;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  profile: _profile,
  onMenuToggle,
  isSidebarOpen,
}) => {
  const { user } = useAuth0();
  // console.log("User: ", user);

  const creditBalance = useRecoilValue(creditBalanceState);
  const subscription = useRecoilValue(subscriptionState);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className='sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl'>
      <div className='flex items-center justify-between px-4 py-3 lg:px-6'>
        {/* Left section - Logo and menu toggle */}
        <div className='flex items-center space-x-4'>
          <Button
            variant='ghost'
            size='sm'
            onClick={onMenuToggle}
            className='lg:hidden'
            aria-label={isSidebarOpen ? 'Close menu' : 'Open menu'}
          >
            {isSidebarOpen ? (
              <X className='h-5 w-5' />
            ) : (
              <Menu className='h-5 w-5' />
            )}
          </Button>

          <div className='flex items-center space-x-3'>
            <Logo variant='full' className='sm:h-18 h-14 md:h-20' />
          </div>
        </div>

        {/* Center section - Search (hidden on mobile) */}
        <div className='mx-8 hidden max-w-md flex-1 md:flex'>
          <div className='relative w-full'>
            <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground' />
            <input
              type='text'
              placeholder='Search templates, profiles...'
              className='w-full rounded-lg border border-border bg-muted/50 py-2 pl-10 pr-4 text-sm transition-all hover:bg-muted/70 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring'
            />
          </div>
        </div>

        {/* Right section - User info, credits, and actions */}
        <div className='flex items-center space-x-1 sm:space-x-2 lg:space-x-4'>
          {/* Credits display - hidden on very small screens */}
          <div className='hidden items-center space-x-2 rounded-lg bg-primary/10 px-3 py-1.5 md:flex'>
            <svg
              className='h-4 w-4 text-primary'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1'
              />
            </svg>
            <span className='text-sm font-medium text-primary'>
              {creditBalance}
            </span>
          </div>

          {/* Credits display for small screens - compact version */}
          <div className='flex items-center rounded-md bg-primary/10 px-2 py-1 sm:flex md:hidden'>
            <svg
              className='h-3 w-3 text-primary'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1'
              />
            </svg>
            <span className='ml-1 text-xs font-medium text-primary'>
              {creditBalance}
            </span>
          </div>

          {/* Desktop actions */}
          <div className='hidden items-center space-x-2 sm:flex'>
            {/* Notifications */}
            <Button variant='ghost' size='sm' className='relative'>
              <Bell className='h-4 w-4' />
              <span className='absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500'></span>
            </Button>

            {/* Theme toggle */}
            <ThemeToggle />

            {/* User info */}
            <div className='hidden items-center space-x-3 lg:flex'>
              {user?.picture && (
                <div className='relative inline-block'>
                  <img
                    src={user.picture}
                    alt='Profile'
                    className='h-8 w-8 rounded-full ring-2 ring-primary/20'
                  />
                  <SubscriptionBadge
                    tier={
                      ((subscription?.plan === 'basic'
                        ? 'pro'
                        : subscription?.plan) as
                        | 'free'
                        | 'pro'
                        | 'max'
                        | 'enterprise') || 'free'
                    }
                    size='sm'
                    showTooltip={true}
                  />
                </div>
              )}
              <div>
                <p className='max-w-32 truncate text-sm font-medium text-foreground'>
                  {user?.name}
                </p>
                <p className='max-w-32 truncate text-xs text-muted-foreground'>
                  {user?.email}
                </p>
              </div>
            </div>

            {/* Logout button */}
            <LogoutButton />
          </div>

          {/* Mobile user menu */}
          <div className='flex items-center space-x-1 sm:hidden'>
            {/* User avatar */}
            {user?.picture && (
              <div className='relative inline-block'>
                <img
                  src={user.picture}
                  alt='Profile'
                  className='h-6 w-6 rounded-full ring-1 ring-primary/20'
                />
                <SubscriptionBadge
                  tier={
                    ((subscription?.plan === 'basic'
                      ? 'pro'
                      : subscription?.plan) as
                      | 'free'
                      | 'pro'
                      | 'max'
                      | 'enterprise') || 'free'
                  }
                  size='sm'
                  showTooltip={false}
                />
              </div>
            )}

            {/* Mobile dropdown menu */}
            <div className='relative' ref={dropdownRef}>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className='p-1'
                aria-label='Open user menu'
              >
                <MoreVertical className='h-4 w-4' />
              </Button>

              {/* Dropdown menu */}
              {isDropdownOpen && (
                <div className='absolute right-0 top-full z-50 mt-2 w-48 rounded-lg border border-border bg-card shadow-lg'>
                  <div className='border-b border-border p-3'>
                    <p className='truncate text-sm font-medium text-foreground'>
                      {user?.name}
                    </p>
                    <p className='truncate text-xs text-muted-foreground'>
                      {user?.email}
                    </p>
                    <div className='mt-2 flex items-center text-xs text-primary'>
                      <svg
                        className='mr-1 h-3 w-3'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1'
                        />
                      </svg>
                      {creditBalance} credits
                    </div>
                  </div>

                  <div className='space-y-1 p-2'>
                    <button className='flex w-full items-center rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted'>
                      <User className='mr-3 h-4 w-4' />
                      Profile
                    </button>
                    <button className='flex w-full items-center rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted'>
                      <Settings className='mr-3 h-4 w-4' />
                      Settings
                    </button>
                    <button className='flex w-full items-center rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted'>
                      <Bell className='mr-3 h-4 w-4' />
                      Notifications
                    </button>
                    <div className='flex items-center justify-between px-3 py-2'>
                      <span className='text-sm text-foreground'>Theme</span>
                      <ThemeToggle />
                    </div>
                  </div>

                  <div className='border-t border-border p-2'>
                    <LogoutButton
                      className='flex w-full items-center justify-center rounded-md bg-destructive px-3 py-2 text-sm text-destructive-foreground transition-colors hover:bg-destructive/90'
                      compact={true}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile search bar */}
      <div className='px-4 pb-3 md:hidden'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground' />
          <input
            type='text'
            placeholder='Search...'
            className='w-full rounded-lg border border-border bg-muted/50 py-2 pl-10 pr-4 text-sm transition-all hover:bg-muted/70 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring'
          />
        </div>
      </div>
    </header>
  );
};
