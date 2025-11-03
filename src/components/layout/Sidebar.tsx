import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { useAuth } from '../../contexts/AuthProvider';
import { useRecoilValue } from 'recoil';
import {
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

// Custom Home Icon Component
const HomeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

// Custom Brand Icon Component
const BrandIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
  </svg>
);

const navigation: NavItem[] = [
  { name: 'Home', href: '/home', icon: HomeIcon },
  { name: 'Brands', href: '/brands', icon: BrandIcon },
  { name: 'Generate', href: '/templates', icon: Zap },
  { name: 'Gallery', href: '/gallery', icon: Images },
  { name: 'Subscription', href: '/subscription', icon: DollarSign },
];

const bottomNavigation: NavItem[] = [
  // { name: 'Help & Support', href: '/help', icon: HelpCircle },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, profile: _profile }) => {
  const location = useLocation();
  const { user: auth0User } = useAuth0();
  const { user } = useAuth();
  const creditBalance = useRecoilValue(creditBalanceState);
  const subscription = useRecoilValue(subscriptionState);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Check if user is admin
  const isAdmin = user?.role === 'admin';

  const filteredNavigation = navigation.filter(item =>
    !item.adminOnly || (item.adminOnly && isAdmin)
  );

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const sidebarWidth = isCollapsed ? 'w-16' : 'w-64';

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full ${sidebarWidth} bg-card/95 backdrop-blur-xl border-r border-border/50
          transform transition-all duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          shadow-xl lg:shadow-none
        `}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <div className={`flex items-center space-x-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="inline-flex items-center justify-center w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-lg shadow-sm">
              <svg className="w-4 h-4 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            {!isCollapsed && (
              <span className="text-lg font-semibold text-foreground">Jomobit</span>
            )}
          </div>

          {/* Mobile close button */}
          <div className="flex items-center space-x-1">
            {/* Desktop collapse toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleCollapse}
              className="hidden lg:flex p-1.5 h-auto"
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>

            {/* Mobile close */}
            <Button variant="ghost" size="sm" onClick={onClose} className="lg:hidden p-1.5 h-auto">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Credits display */}
        {!isCollapsed && (
          <div className="p-4">
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-3 border border-primary/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Credits</p>
                  <p className="text-2xl font-bold text-primary">{creditBalance}</p>
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1  overflow-y-auto">
          <div className="space-y-1 ">
            {filteredNavigation.map((item) => {
              const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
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
                  className={`
                    group flex items-center px-3 py-2.5 rounded-xl text-sm font-medium
                    transition-all duration-200 relative
                    ${isActive
                      ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }
                    ${isCollapsed ? 'justify-center' : 'space-x-3'}
                  `}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className={`flex-shrink-0 ${isCollapsed ? 'h-5 w-5' : 'h-5 w-5'}`} />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1">{item.name}</span>
                      {item.badge && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-primary/20 text-primary rounded-full">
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
          <div className="pt-4 mt-4 border-t border-border/50 space-y-1">
            {bottomNavigation.map((item) => {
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
                  className={`
                    group flex items-center px-3 py-2.5 rounded-xl text-sm font-medium
                    transition-all duration-200
                    ${isActive
                      ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }
                    ${isCollapsed ? 'justify-center' : 'space-x-3'}
                  `}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className={`flex-shrink-0 ${isCollapsed ? 'h-5 w-5' : 'h-5 w-5'}`} />
                  {!isCollapsed && <span>{item.name}</span>}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Sidebar footer */}
        <div className="p-4 border-t border-border/50 ">
          {!isCollapsed ? (
            <div className="space-y-3">
              {/* User info */}
              <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-xl">
                {auth0User?.picture && (
                  <div className="relative inline-block">
                    <img
                      src={auth0User.picture}
                      alt="Profile"
                      className="w-8 h-8 rounded-full ring-2 ring-primary/20"
                    />
                    <SubscriptionBadge 
                      tier={
                        subscription?.plan === 'basic' 
                          ? 'pro' 
                          : subscription?.plan === 'pro'
                          ? 'pro'
                          : (subscription?.plan as 'free' | 'pro' | 'max' | 'enterprise') || 'free'
                      } 
                      size="sm" 
                      showTooltip={true}
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {auth0User?.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {auth0User?.email}
                  </p>
                </div>
              </div>

              {/* Logout button */}
              <LogoutButton className="w-full bg-destructive/10 hover:bg-destructive/20 text-destructive border-destructive/20" />
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-3">
              {auth0User?.picture && (
                <div className="relative inline-block">
                  <img
                    src={auth0User.picture}
                    alt="Profile"
                    className="w-8 h-8 rounded-full ring-2 ring-primary/20"
                    title={auth0User.name}
                  />
                  <SubscriptionBadge 
                    tier={
                      subscription?.plan === 'basic' 
                        ? 'pro' 
                        : subscription?.plan === 'pro'
                        ? 'pro'
                        : (subscription?.plan as 'free' | 'pro' | 'max' | 'enterprise') || 'free'
                    } 
                    size="sm" 
                    showTooltip={true}
                  />
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="p-2 text-destructive border-2 border-white hover:text-destructive hover:bg-destructive/10"
                title="Logout"
              >
                <LogOut className="h-4 w-4 " />
              </Button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};