import React, { useState, useRef, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useRecoilValue } from 'recoil';
import { Menu, X, Bell, Search, MoreVertical, Settings, User } from 'lucide-react';
import { creditBalanceState, subscriptionState } from '../../state/atoms';
import { ThemeToggle } from '../ThemeToggle';
import { LogoutButton } from '../LogoutButton';
import { Button } from '../ui';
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

export const Header: React.FC<HeaderProps> = ({ profile: _profile, onMenuToggle, isSidebarOpen }) => {
  const { user } = useAuth0();
  // console.log("User: ", user);
  
  const creditBalance = useRecoilValue(creditBalanceState);
  const subscription = useRecoilValue(subscriptionState);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
      <div className="flex items-center justify-between px-4 py-3 lg:px-6">
        {/* Left section - Logo and menu toggle */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onMenuToggle}
            className="lg:hidden"
            aria-label={isSidebarOpen ? 'Close menu' : 'Open menu'}
          >
            {isSidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>

          <div className="flex items-center space-x-3">
            <div className="inline-flex items-center justify-center w-8 h-8 bg-primary rounded-lg shadow-sm">
              <svg className="w-4 h-4 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-foreground">Jomobit</h1>
            </div>
          </div>
        </div>

        {/* Center section - Search (hidden on mobile) */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search templates, profiles..."
              className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent text-sm transition-all hover:bg-muted/70"
            />
          </div>
        </div>

        {/* Right section - User info, credits, and actions */}
        <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4">
          {/* Credits display - hidden on very small screens */}
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 bg-primary/10 rounded-lg">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
            <span className="text-sm font-medium text-primary">{creditBalance}</span>
          </div>

          {/* Credits display for small screens - compact version */}
          <div className="flex md:hidden sm:flex items-center px-2 py-1 bg-primary/10 rounded-md">
            <svg className="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
            <span className="text-xs font-medium text-primary ml-1">{creditBalance}</span>
          </div>

          {/* Desktop actions */}
          <div className="hidden sm:flex items-center space-x-2">
            {/* Notifications */}
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 h-2 w-2 bg-red-500 rounded-full"></span>
            </Button>

            {/* Theme toggle */}
            <ThemeToggle />

            {/* User info */}
            <div className="hidden lg:flex items-center space-x-3">
              {user?.picture && (
                <div className="relative inline-block">
                  <img
                    src={user.picture}
                    alt="Profile"
                    className="w-8 h-8 rounded-full ring-2 ring-primary/20"
                  />
                  <SubscriptionBadge 
                    tier={(subscription?.plan === 'basic' ? 'pro' : subscription?.plan) as 'free' | 'pro' | 'max' | 'enterprise' || 'free'} 
                    size="sm" 
                    showTooltip={true}
                  />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-foreground truncate max-w-32">{user?.name}</p>
                <p className="text-xs text-muted-foreground truncate max-w-32">{user?.email}</p>
              </div>
            </div>

            {/* Logout button */}
            <LogoutButton />
          </div>

          {/* Mobile user menu */}
          <div className="flex sm:hidden items-center space-x-1">
            {/* User avatar */}
            {user?.picture && (
              <div className="relative inline-block">
                <img
                  src={user.picture}
                  alt="Profile"
                  className="w-6 h-6 rounded-full ring-1 ring-primary/20"
                />
                <SubscriptionBadge 
                  tier={(subscription?.plan === 'basic' ? 'pro' : subscription?.plan) as 'free' | 'pro' | 'max' | 'enterprise' || 'free'} 
                  size="sm" 
                  showTooltip={false}
                />
              </div>
            )}

            {/* Mobile dropdown menu */}
            <div className="relative" ref={dropdownRef}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="p-1"
                aria-label="Open user menu"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>

              {/* Dropdown menu */}
              {isDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-50">
                  <div className="p-3 border-b border-border">
                    <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    <div className="flex items-center mt-2 text-xs text-primary">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                      {creditBalance} credits
                    </div>
                  </div>
                  
                  <div className="p-2 space-y-1">
                    <button className="flex items-center w-full px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md">
                      <User className="w-4 h-4 mr-3" />
                      Profile
                    </button>
                    <button className="flex items-center w-full px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md">
                      <Settings className="w-4 h-4 mr-3" />
                      Settings
                    </button>
                    <button className="flex items-center w-full px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md">
                      <Bell className="w-4 h-4 mr-3" />
                      Notifications
                    </button>
                    <div className="flex items-center justify-between px-3 py-2">
                      <span className="text-sm text-foreground">Theme</span>
                      <ThemeToggle />
                    </div>
                  </div>
                  
                  <div className="p-2 border-t border-border">
                    <LogoutButton 
                      className="flex items-center justify-center w-full px-3 py-2 text-sm bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-md transition-colors"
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
      <div className="md:hidden px-4 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent text-sm transition-all hover:bg-muted/70"
          />
        </div>
      </div>
    </header>
  );
};