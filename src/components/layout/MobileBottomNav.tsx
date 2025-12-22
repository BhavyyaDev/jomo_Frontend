import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Zap, Images, CreditCard } from 'lucide-react';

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
  { name: 'Account', href: '/subscription', icon: CreditCard },
];

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();

  return (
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
      </div>
    </nav>
  );
};
