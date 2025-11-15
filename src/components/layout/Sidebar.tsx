import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { useAuth } from '../../contexts/AuthProvider';
import { useRecoilValue } from 'recoil';
import { createPortal } from 'react-dom';
import {
  Zap,
  Images,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Sun,
  Moon,
  Star,
  Crown,
  Gem,
} from 'lucide-react';
import { Button, Logo } from '../ui';
import { creditBalanceState, subscriptionState, userProfileDataState } from '../../state/atoms';
import { LogoutButton } from '../LogoutButton';
import { useTheme } from '../../contexts/ThemeProvider';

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

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  profile: _profile,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user: auth0User } = useAuth0();
  const { user } = useAuth();
  const creditBalance = useRecoilValue(creditBalanceState);
  const subscription = useRecoilValue(subscriptionState);
  const userProfileData = useRecoilValue(userProfileDataState);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const { theme, toggleTheme } = useTheme();

  // Auto-collapse sidebar on subscription page
  React.useEffect(() => {
    if (location.pathname === '/subscription') {
      setIsCollapsed(true);
    }
  }, [location.pathname]);

  // Check if user is admin
  const isAdmin = user?.role === 'admin';

  const filteredNavigation = navigation.filter(
    item => !item.adminOnly || (item.adminOnly && isAdmin)
  );

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const getPlanTier = (): 'free' | 'pro' | 'max' | 'enterprise' => {
    // Use userProfileData first (always available), fallback to subscription state
    const planTier = userProfileData?.plan?.tier || subscription?.plan || 'free';
    
    // Normalize the tier value
    const normalizedTier = planTier.toLowerCase();
    
    // Map 'basic' to 'pro' for badge display
    if (normalizedTier === 'basic') {
      return 'pro';
    }
    
    // Return the tier, ensuring it matches the expected type
    if (normalizedTier === 'free' || normalizedTier === 'pro' || normalizedTier === 'max' || normalizedTier === 'enterprise') {
      return normalizedTier;
    }
    
    return 'free'; // Default fallback
  };

  const getTierStyles = () => {
    const tier = getPlanTier();
    
    const tierConfig = {
      free: {
        borderClass: 'ring-2 ring-gray-300 dark:ring-gray-600',
        icon: null,
        bgClass: '',
      },
      pro: {
        borderClass: 'ring-2 ring-teal-400',
        icon: <Star className='h-3 w-3 text-white fill-white' />,
        bgClass: 'bg-gradient-to-br from-teal-400 to-cyan-500',
      },
      max: {
        borderClass: 'ring-2 ring-yellow-400',
        icon: <Crown className='h-3 w-3 text-yellow-900 fill-yellow-900' />,
        bgClass: 'bg-gradient-to-br from-yellow-400 to-orange-500',
      },
      enterprise: {
        borderClass: 'ring-2 ring-cyan-500',
        icon: <Gem className='h-3 w-3 text-white fill-white' />,
        bgClass: 'bg-gradient-to-br from-green-400 to-blue-600',
      },
    };

    return tierConfig[tier];
  };

  const getPlanLabel = () => {
    // Use userProfileData first (always available), fallback to subscription state
    const planTier = userProfileData?.plan?.tier || subscription?.plan || 'free';

    // Map plan names to their display labels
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

  const sidebarWidth = isCollapsed ? 'w-20' : 'w-64';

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
        className={`
          fixed top-0 left-0 z-50 h-full ${sidebarWidth} bg-card/95 backdrop-blur-xl border-r border-border/50
          transform transition-all duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          shadow-xl lg:shadow-none
          flex flex-col
        `}
      >
        {/* Sidebar header */}
        <div className='flex items-center justify-between border-b border-border/50 p-2'>
          {isCollapsed ? (
            <div className='flex items-center justify-center w-full '>
              <Logo variant='icon' className='h-10 w-10 ml-6' />
              <Button
                variant='ghost'
                size='sm'
                onClick={toggleCollapse}
                className='h-1 w-1 '
              >
                <ChevronRight className='h-4 w-4' />
              </Button>
            </div>
          ) : (
            <>
              <div className='flex items-center space-x-3'>
                <Logo variant='full' className='h-20' />
              </div>
              {/* Desktop collapse toggle */}
              <Button
                variant='ghost'
                size='sm'
                onClick={toggleCollapse}
                className='hidden h-auto p-1.5 lg:flex'
              >
                <ChevronLeft className='h-4 w-4' />
              </Button>
            </>
          )}

          {/* Mobile close button - only show when not collapsed */}
          {!isCollapsed && (
            <div className='flex items-center space-x-1 lg:hidden'>

              {/* Mobile close */}
              {/* <Button variant="ghost" size="sm" onClick={onClose} className="p-1.5 h-auto"> */}
                {/* <X className="h-4 w-4" /> */}
              {/* </Button> */}
            </div>
          )}
        </div>

        {/* Credits display */}
        {!isCollapsed && (
          <div className="p-4">
            <button
              onClick={() => {
                navigate('/subscription?tab=plans');
                if (window.innerWidth < 1024) {
                  onClose();
                }
              }}
              className="w-full bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-3 border border-primary/20 hover:from-primary/15 hover:to-primary/10 transition-all duration-200 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Credits</p>
                  <p className="text-2xl font-bold text-primary">{creditBalance}</p>
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
            </button>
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
                  onMouseEnter={(e) => {
                    if (isCollapsed) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setTooltipPosition({ top: rect.top + rect.height / 2, left: rect.right });
                      setHoveredItem(item.name);
                    }
                  }}
                  onMouseLeave={() => {
                    if (isCollapsed) {
                      setHoveredItem(null);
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
                  className={`
                    group flex items-center px-3 py-2.5 rounded-xl text-sm font-medium
                    transition-all duration-200 relative
                    ${isActive
                      ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }
                    ${isCollapsed ? 'justify-center' : 'space-x-3'}
                  `}
                >
                  <Icon className={`flex-shrink-0 ${isCollapsed ? 'h-5 w-5' : 'h-5 w-5'}`} />
                  {!isCollapsed && <span>{item.name}</span>}

                  {/* Custom tooltip for collapsed state */}
                  {isCollapsed && (
                    <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-[100000]">
                      {item.name}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Sidebar footer */}
        <div className="p-4 border-t border-border/50">
          {!isCollapsed ? (
            <div className="space-y-3">
              {/* User info - clickable */}
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-full flex items-center space-x-3 p-3 bg-muted/30 hover:bg-muted/50 rounded-xl transition-colors relative"
                id="profile-button"
              >
                {auth0User?.picture && (
                  <div className='relative inline-block'>
                    <img
                      src={auth0User.picture}
                      alt='Profile'
                      className={`h-10 w-10 rounded-full ${getTierStyles().borderClass}`}
                    />
                    {getTierStyles().icon && (
                      <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 ${getTierStyles().bgClass} rounded-full p-1 shadow-lg border-2 border-white dark:border-gray-900`}>
                        {getTierStyles().icon}
                      </div>
                    )}
                  </div>
                )}
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-medium text-foreground truncate">
                    {auth0User?.name}
                  </p>
                  {/* --- NEW: Plan Name --- */}
                  <p className='truncate text-xs font-bold uppercase tracking-wider text-primary'>
                    {getPlanLabel()} Plan
                  </p>
                </div>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-3">
              {/* Profile icon - clickable */}
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setTooltipPosition({ top: rect.top + rect.height / 2, left: rect.right });
                  setHoveredItem('profile');
                }}
                onMouseLeave={() => {
                  setHoveredItem(null);
                }}
                className="relative inline-block hover:opacity-80 transition-opacity"
                id="profile-button-collapsed"
              >
                {auth0User?.picture && (
                  <div className='relative inline-block'>
                    <img
                      src={auth0User.picture}
                      alt="Profile"
                      className={`w-10 h-10 rounded-full ${getTierStyles().borderClass}`}
                    />
                    {getTierStyles().icon && (
                      <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 ${getTierStyles().bgClass} rounded-full p-1 shadow-lg border-2 border-white dark:border-gray-900`}>
                        {getTierStyles().icon}
                      </div>
                    )}
                  </div>
                )}
              </button>
            </div>
          )}
        </div>

      </aside>

      {/* Tooltip for collapsed sidebar - rendered via portal */}
      {isCollapsed && hoveredItem && createPortal(
        <div
          style={{
            position: 'fixed',
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left + 8}px`,
            transform: 'translateY(-50%)',
            zIndex: 100002,
          }}
          className="px-2 py-1 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded whitespace-nowrap pointer-events-none shadow-lg"
        >
          {hoveredItem === 'profile' ? auth0User?.name : hoveredItem}
        </div>,
        document.body
      )}

      {/* Profile menu popover - rendered via portal to escape sidebar stacking context */}
      {showProfileMenu && createPortal(
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100000,
              backgroundColor: 'transparent',

            }}
            onClick={() => setShowProfileMenu(false)}
          />
          {!isCollapsed ? (
            <div
              style={{
                position: 'fixed',
                bottom: '80px',
                left: '16px',
                width: '224px',
                zIndex: 100001,
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)'
              }}
              className="bg-card border border-border"
            >
              {/* Theme toggle */}
              <button
                onClick={() => {
                  console.log('[Sidebar-Expanded] Theme toggle clicked, current theme:', theme);
                  toggleTheme();
                  console.log('[Sidebar-Expanded] toggleTheme called');
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-medium">Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-slate-700" />
                    <span className="text-sm font-medium">Dark Mode</span>
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="border-t border-border" />

              {/* Logout button */}
              <div className="p-2">
                <LogoutButton className="w-full bg-destructive/10 hover:bg-destructive/20 text-destructive border-destructive/20" />
              </div>
            </div>
          ) : (
            <div
              style={{
                position: 'fixed',
                bottom: '65px',
                left: '10px',
                width: '224px',
                zIndex: 100001,
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)'
              }}
              className="bg-card border border-border"
            >
              {/* User info */}
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-medium text-foreground truncate">
                  {auth0User?.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {auth0User?.email}
                </p>
              </div>

              {/* Theme toggle */}
              <button
                onClick={() => {
                  console.log('[Sidebar-Collapsed] Theme toggle clicked, current theme:', theme);
                  toggleTheme();
                  console.log('[Sidebar-Collapsed] toggleTheme called');
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-medium">Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-slate-700" />
                    <span className="text-sm font-medium">Dark Mode</span>
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="border-t border-border" />

              {/* Logout button */}
              <div className="p-2">
                <LogoutButton className="w-full bg-destructive/10 hover:bg-destructive/20 text-destructive border-destructive/20" />
              </div>
            </div>
          )}
        </>,
        document.body
      )}
    </>
  );
};
