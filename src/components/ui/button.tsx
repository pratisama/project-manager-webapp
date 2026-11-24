import React from 'react';
import { cn } from '@/utils/cn';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'subtle';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.99]';

    const variants = {
      default:
        'bg-surface hover:bg-surface-hover text-content-primary border border-line-subtle shadow-subtle',
      primary:
        'bg-accent hover:bg-accent-hover text-white shadow-subtle border border-accent',
      secondary:
        'bg-surface-hover hover:bg-surface-active text-content-primary border border-line-subtle',
      outline:
        'bg-transparent hover:bg-surface text-content-primary border border-line-subtle',
      ghost:
        'bg-transparent hover:bg-surface-hover text-content-secondary hover:text-content-primary',
      danger:
        'bg-red-800/80 hover:bg-red-700 text-white border border-red-700/50',
      subtle:
        'bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20',
    };

    const sizes = {
      xs: 'text-xs px-2 py-1 rounded gap-1.5 h-6',
      sm: 'text-xs px-2.5 py-1.5 rounded-md gap-1.5 h-7',
      md: 'text-sm px-3.5 py-1.5 rounded-md gap-2 h-8',
      lg: 'text-sm px-4 py-2 rounded-lg gap-2 h-10',
      icon: 'h-7 w-7 rounded-md p-0 flex items-center justify-center',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
        )}
        {children}
        {!isLoading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
