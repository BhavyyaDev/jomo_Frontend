import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, User, Zap, Images, CreditCard } from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const primaryNavigation: NavItem[] = [
  { name: 'Home', href: '/dashboard', icon: Home },
  { name: 'Profiles', href: '/profiles', icon: User },
  { name: 'Generate', href: '/templates', icon: Zap },
  { name: 'Gallery', href: '/gallery', icon: Images },
  { name: 'Account', href: '/subscription', icon: CreditCard },
];

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-xl border-t border-border lg:hidden">
      <div className="flex items-center justify-around px-1 xs:px-2 py-2">
        {primaryNavigation.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={`
                flex flex-col items-center justify-center px-1 xs:px-3 py-2 rounded-lg
                min-w-0 flex-1 text-xs font-medium transition-colors duration-200
                ${isActive
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground'
                }
              `}
            >
              <Icon className={`h-4 w-4 xs:h-5 xs:w-5 mb-1 ${isActive ? 'text-primary' : ''}`} />
              <span className="truncate text-xs xs:text-xs">{item.name}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};