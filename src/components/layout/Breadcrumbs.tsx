import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

// Route to breadcrumb mapping
const routeLabels: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/profiles': 'Business Profiles',
  '/templates': 'Templates',
  '/generate': 'Generate Poster',
  '/gallery': 'Poster Gallery',
  '/subscription': 'Subscription',
  '/settings': 'Settings',
  '/admin': 'Admin Panel',
};

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  // Generate breadcrumb items
  const breadcrumbs: BreadcrumbItem[] = [{ label: 'Home', href: '/dashboard' }];

  let currentPath = '';
  pathSegments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    const label =
      routeLabels[currentPath] ||
      segment.charAt(0).toUpperCase() + segment.slice(1);

    // Don't add href for the last item (current page)
    const isLast = index === pathSegments.length - 1;
    breadcrumbs.push({
      label,
      href: isLast ? undefined : currentPath,
    });
  });

  // Don't show breadcrumbs if we're on the home page
  if (location.pathname === '/dashboard' || breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <nav
      className='flex items-center space-x-2 text-sm text-muted-foreground'
      aria-label='Breadcrumb'
    >
      <ol className='flex items-center space-x-2'>
        {breadcrumbs.map((item, index) => (
          <li key={index} className='flex items-center'>
            {index > 0 && (
              <ChevronRight className='mx-2 h-4 w-4 text-muted-foreground/50' />
            )}

            {item.href ? (
              <Link
                to={item.href}
                className='flex items-center space-x-1 transition-colors hover:text-foreground'
              >
                {index === 0 && <Home className='h-4 w-4' />}
                <span>{item.label}</span>
              </Link>
            ) : (
              <span className='flex items-center space-x-1 font-medium text-foreground'>
                {index === 0 && <Home className='h-4 w-4' />}
                <span>{item.label}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};
