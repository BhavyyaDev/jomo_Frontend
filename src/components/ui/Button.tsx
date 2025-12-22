import React, { forwardRef } from 'react';
import type { ReactNode } from 'react';
import { Spinner } from './Spinner';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      icon,
      children,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClasses = [
      'inline-flex items-center justify-center gap-2 rounded-md font-medium',
      'transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
    ];

    const variantClasses = {
      primary: [
        'bg-primary text-primary-foreground hover:bg-primary/90',
        'focus:ring-primary/50 shadow-sm',
      ],
      secondary: [
        'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        'focus:ring-secondary/50 shadow-sm',
      ],
      outline: [
        'border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground',
        'focus:ring-ring/50',
      ],
      ghost: [
        'text-foreground hover:bg-accent hover:text-accent-foreground',
        'focus:ring-ring/50',
      ],
      danger: [
        'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        'focus:ring-destructive/50 shadow-sm',
      ],
    };

    const sizeClasses = {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-6 text-base',
    };

    const widthClasses = fullWidth ? 'w-full' : '';

    const classes = [
      ...baseClasses,
      ...variantClasses[variant],
      sizeClasses[size],
      widthClasses,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        className={classes}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Spinner size={size === 'sm' ? 'sm' : 'md'} />}
        {!loading && icon && <span className='flex-shrink-0'>{icon}</span>}
        <span className={loading ? 'opacity-70' : ''}>{children}</span>
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
