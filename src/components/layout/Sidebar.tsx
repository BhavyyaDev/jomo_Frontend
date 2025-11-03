import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { useAuth } from '../../contexts/AuthProvider';
import { useRecoilValue } from 'recoil';
import {
  User,
  Zap,
  Images,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  DollarSign,
} from 'lucide-react';
import { Button } from '../ui';
import { creditBalanceState, subscriptionState } from '../../state/atoms';
import { LogoutButton } from '../LogoutButton';
import { SubscriptionBadge } from '../SubscriptionBadge';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: any;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  badge?: string;
}

const navigation: NavItem[] = [
  // { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Profiles', href: '/profiles', icon: User },
  { name: 'Generate', href: '/templates', icon: Zap },
  // { name: 'Generate', href: '/generate', icon: Zap, badge: 'New' },
  { name: 'Gallery', href: '/gallery', icon: Images },
  // { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Subscription', href: '/subscription', icon: DollarSign },
  // { name: 'Settings', href: '/settings', icon: Settings },
  // { name: 'Admin', href: '/admin', icon: Shield, adminOnly: true },
];

const bottomNavigation: NavItem[] = [
  // { name: 'Help & Support', href: '/help', icon: HelpCircle },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  profile: _profile,
}) => {
  const location = useLocation();
  const { user: auth0User } = useAuth0();
  const { user } = useAuth();
  const creditBalance = useRecoilValue(creditBalanceState);
  const subscription = useRecoilValue(subscriptionState);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const userMenuButtonRef = useRef<HTMLButtonElement>(null);

  // --- NEW: Click outside to close User Menu ---
  useEffect(() => {
    if (!isUserMenuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node) &&
        userMenuButtonRef.current &&
        !userMenuButtonRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  // Check if user is admin
  const isAdmin = user?.role === 'admin';

  const filteredNavigation = navigation.filter(
    item => !item.adminOnly || (item.adminOnly && isAdmin)
  );

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const getPlanLabel = () => {
    const plan =
      (subscription?.plan as 'free' | 'pro' | 'max' | 'enterprise') || 'free';

    if (plan === 'free' || plan === 'pro') {
      return 'PRO';
    }

    return plan.toUpperCase();
  };

  const sidebarWidth = isCollapsed ? 'w-16' : 'w-64';

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className='fixed inset-0 z-40 bg-black/50 lg:hidden'
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 h-full ${sidebarWidth} transform border-r border-border/50 bg-card/95 backdrop-blur-xl transition-all duration-300 ease-in-out lg:static lg:z-auto lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} shadow-xl lg:shadow-none`}
      >
        {/* Sidebar header */}
        <div className='flex items-center justify-between border-b border-border/50 p-4'>
          <div
            className={`flex items-center space-x-3 ${isCollapsed ? 'justify-center' : ''}`}
          >
            <div className='inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 shadow-sm'>
              <svg
                className='h-4 w-4 text-primary-foreground'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M13 10V3L4 14h7v7l9-11h-7z'
                />
              </svg>
            </div>
            {!isCollapsed && (
              <span className='text-lg font-semibold text-foreground'>
                Jomobit
              </span>
            )}
          </div>

          {/* Mobile close button */}
          <div className='flex items-center space-x-1'>
            {/* Desktop collapse toggle */}
            <Button
              variant='ghost'
              size='sm'
              onClick={toggleCollapse}
              className='hidden h-auto p-1.5 lg:flex'
            >
              {isCollapsed ? (
                <ChevronRight className='h-4 w-4' />
              ) : (
                <ChevronLeft className='h-4 w-4' />
              )}
            </Button>

            {/* Mobile close */}
            <Button
              variant='ghost'
              size='sm'
              onClick={onClose}
              className='h-auto p-1.5 lg:hidden'
            >
              <X className='h-4 w-4' />
            </Button>
          </div>
        </div>

        <div className='flex flex-col justify-between h-[90vh]'>
          <div>
            {/* Credits display */}
            {!isCollapsed && (
              <div className='p-4'>
                <div className='rounded-xl border border-primary/20 bg-gradient-to-r from-primary/10 to-primary/5 p-3'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                        Credits
                      </p>
                      <p className='text-2xl font-bold text-primary'>
                        {creditBalance}
                      </p>
                    </div>
                    <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10'>
                      <svg
                        className='h-5 w-5 text-primary'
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
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <nav className='flex-1 space-y-1 overflow-y-auto px-4 py-2'>
              <div className='space-y-1'>
                {filteredNavigation.map(item => {
                  const isActive = location.pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      onClick={() => {
                        // Close sidebar on mobile when navigating
                        if (window.innerWidth < 1024) {
                          onClose();
                        }
                      }}
                      className={`group relative flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                      } ${isCollapsed ? 'justify-center' : 'space-x-3'} `}
                      title={isCollapsed ? item.name : undefined}
                    >
                      <Icon
                        className={`flex-shrink-0 ${isCollapsed ? 'h-5 w-5' : 'h-5 w-5'}`}
                      />
                      {!isCollapsed && (
                        <>
                          <span className='flex-1'>{item.name}</span>
                          {item.badge && (
                            <span className='rounded-full bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary'>
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>

              {/* Bottom navigation */}
              <div className='mt-4 space-y-1 border-t border-border/50 pt-4'>
                {bottomNavigation.map(item => {
                  const isActive = location.pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      onClick={() => {
                        if (window.innerWidth < 1024) {
                          onClose();
                        }
                      }}
                      className={`group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                      } ${isCollapsed ? 'justify-center' : 'space-x-3'} `}
                      title={isCollapsed ? item.name : undefined}
                    >
                      <Icon
                        className={`flex-shrink-0 ${isCollapsed ? 'h-5 w-5' : 'h-5 w-5'}`}
                      />
                      {!isCollapsed && <span>{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </nav>
          </div>

          {/* Sidebar footer (MODIFIED) */}
          <div className='relative border-t border-border/50 p-4'>
            {/* --- NEW: User Pop-up Menu --- */}
            {isUserMenuOpen && (
              <div
                ref={userMenuRef}
                className={`absolute z-10 w-full min-w-[14rem] rounded-xl border border-border bg-popover shadow-lg ${
                  isCollapsed
                    ? 'bottom-0 left-full ml-2' // Position when collapsed
                    : 'bottom-full left-0 right-0 mb-2' // Position when expanded
                } `}
              >
                {/* Email Header */}
                <div className='border-b border-border p-3'>
                  <p
                    className='truncate text-sm text-muted-foreground'
                    title={auth0User?.email}
                  >
                    {auth0User?.email}
                  </p>
                </div>

                {/* Logout Button */}
                <div className='p-2'>
                  <LogoutButton className='w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive' />
                </div>
              </div>
            )}
            {/* --- End Pop-up Menu --- */}

            {!isCollapsed ? (
              /* --- MODIFIED: User Info Button (Expanded) --- */
              <button
                ref={userMenuButtonRef}
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className='flex w-full items-center space-x-3 rounded-xl bg-muted/30 p-3 transition-colors hover:bg-muted/60'
              >
                {auth0User?.picture && (
                  <div className='relative inline-block'>
                    <img
                      src={auth0User.picture}
                      alt='Profile'
                      className='h-8 w-8 rounded-full ring-2 ring-primary/20'
                    />
                    <SubscriptionBadge
                      tier={
                        subscription?.plan === 'basic'
                          ? 'pro'
                          : subscription?.plan === 'pro'
                            ? 'pro'
                            : (subscription?.plan as
                                | 'free'
                                | 'pro'
                                | 'max'
                                | 'enterprise') || 'free'
                      }
                      size='sm'
                      showTooltip={false} // Tooltip is redundant now
                    />
                  </div>
                )}
                <div className='min-w-0 flex-1 text-left'>
                  <p className='truncate text-sm font-medium text-foreground'>
                    {auth0User?.name}
                  </p>
                  {/* --- NEW: Plan Name --- */}
                  <p className='truncate text-xs font-bold uppercase tracking-wider text-primary'>
                    {getPlanLabel()} Plan
                  </p>
                </div>
              </button>
            ) : (
              /* --- MODIFIED: User Info Button (Collapsed) --- */
              <div className='flex flex-col items-center'>
                <button
                  ref={userMenuButtonRef}
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className='relative inline-block'
                  title={auth0User?.name}
                >
                  <img
                    src={auth0User?.picture}
                    alt='Profile'
                    className='h-8 w-8 rounded-full ring-2 ring-primary/20'
                  />
                  <SubscriptionBadge
                    tier={
                      subscription?.plan === 'basic'
                        ? 'pro'
                        : subscription?.plan === 'pro'
                          ? 'pro'
                          : (subscription?.plan as
                              | 'free'
                              | 'pro'
                              | 'max'
                              | 'enterprise') || 'free'
                    }
                    size='md'
                    showTooltip={false}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
