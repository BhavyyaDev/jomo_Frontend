import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { useRecoilValue } from 'recoil';
import { Home, Zap, Images } from 'lucide-react';
import { userProfileDataState, subscriptionState } from '../../state/atoms';
import { MobileAccountModal } from '../modals/MobileAccountModal';
import { Star, Crown, Gem } from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Custom Brand Icon Component
const BrandIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    fill='none'
    stroke='currentColor'
    viewBox='0 0 24 24'
  >
    <path
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      d='M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01'
    />
  </svg>
);

const primaryNavigation: NavItem[] = [
  { name: 'Home', href: '/home', icon: Home },
  { name: 'Brands', href: '/brands', icon: BrandIcon },
  { name: 'Generate', href: '/templates', icon: Zap },
  { name: 'Gallery', href: '/gallery', icon: Images },
];

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { user: auth0User } = useAuth0();
  const userProfileData = useRecoilValue(userProfileDataState);
  const subscription = useRecoilValue(subscriptionState);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const getPlanTier = (): 'free' | 'pro' | 'max' | 'enterprise' => {
    const planTier =
      userProfileData?.plan?.tier || subscription?.plan || 'free';

    const normalizedTier = planTier.toLowerCase();

    if (normalizedTier === 'basic') {
      return 'pro';
    }

    if (
      normalizedTier === 'free' ||
      normalizedTier === 'pro' ||
      normalizedTier === 'max' ||
      normalizedTier === 'enterprise'
    ) {
      return normalizedTier;
    }

    return 'free';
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
        icon: <Star className='h-2 w-2 fill-white text-white' />,
        bgClass: 'bg-gradient-to-br from-teal-400 to-cyan-500',
      },
      max: {
        borderClass: 'ring-2 ring-yellow-400',
        icon: <Crown className='h-2 w-2 fill-yellow-900 text-yellow-900' />,
        bgClass: 'bg-gradient-to-br from-yellow-400 to-orange-500',
      },
      enterprise: {
        borderClass: 'ring-2 ring-cyan-500',
        icon: <Gem className='h-2 w-2 fill-white text-white' />,
        bgClass: 'bg-gradient-to-br from-green-400 to-blue-600',
      },
    };

    return tierConfig[tier];
  };

  return (
    <>
      <nav className='to- fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-gradient-to-br from-dark to-background backdrop-blur-xl lg:hidden'>
        <div className='flex items-center justify-around px-1 py-2 xs:px-2'>
          {primaryNavigation.map(item => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center rounded-lg px-1 py-2 text-xs font-medium transition-colors duration-200 xs:px-3 ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                } `}
              >
                <Icon
                  className={`mb-1 h-4 w-4 xs:h-5 xs:w-5 ${isActive ? 'text-primary' : ''}`}
                />
                <span className='truncate text-xs xs:text-xs'>{item.name}</span>
              </NavLink>
            );
          })}

          {/* Account Button with Profile Picture */}
          <button
            onClick={() => setIsAccountModalOpen(true)}
            className='flex min-w-0 flex-1 flex-col items-center justify-center rounded-lg px-1 py-2 text-xs font-medium transition-colors duration-200 hover:bg-muted/50 xs:px-3'
          >
            <div className='relative mb-1 inline-block'>
              {auth0User?.picture ? (
                <>
                  <img
                    src={auth0User.picture}
                    alt='Account'
                    className={`h-5 w-5 rounded-full xs:h-6 xs:w-6 ${getTierStyles().borderClass}`}
                  />
                  {getTierStyles().icon && (
                    <div
                      className={`absolute -bottom-0.5 -right-0.5 ${getTierStyles().bgClass} rounded-full border border-white p-0.5 dark:border-gray-900`}
                    >
                      {getTierStyles().icon}
                    </div>
                  )}
                </>
              ) : (
                <div className='flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 xs:h-6 xs:w-6'>
                  <span className='text-xs font-semibold text-primary'>
                    {auth0User?.name?.charAt(0) || 'A'}
                  </span>
                </div>
              )}
            </div>
            <span className='truncate text-xs text-muted-foreground xs:text-xs'>
              Account
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Account Modal */}
      <MobileAccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
      />
    </>
  );
};
