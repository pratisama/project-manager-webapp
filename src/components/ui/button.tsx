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
      'inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rhea-500/50 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

    const variants = {
      default:
        'bg-space-800 hover:bg-space-750 text-slate-200 border border-space-700/80 hover:border-space-600 shadow-sm dark:bg-space-850 dark:hover:bg-space-800 dark:border-space-700',
      primary:
        'bg-rhea-600 hover:bg-rhea-500 text-white shadow-glow-sm hover:shadow-glow-md border border-rhea-400/30',
      secondary:
        'bg-space-750 hover:bg-space-700 text-slate-100 border border-transparent dark:bg-space-800 dark:hover:bg-space-750',
      outline:
        'bg-transparent hover:bg-space-800/40 text-slate-300 border border-space-700 hover:border-space-600 dark:hover:bg-space-850/60 dark:text-slate-300 dark:border-space-700',
      ghost:
        'bg-transparent hover:bg-space-800/50 text-slate-300 hover:text-slate-100 dark:hover:bg-space-800/60 dark:text-slate-400 dark:hover:text-slate-100',
      danger:
        'bg-flare-600/90 hover:bg-flare-500 text-white shadow-sm border border-flare-400/30',
      subtle:
        'bg-rhea-500/10 hover:bg-rhea-500/20 text-rhea-400 dark:text-rhea-300 border border-rhea-500/20',
    };

    const sizes = {
      xs: 'text-xs px-2 py-1 rounded gap-1.5 h-6',
      sm: 'text-xs px-2.5 py-1.5 rounded-md gap-1.5 h-7',
      md: 'text-sm px-3.5 py-2 rounded-lg gap-2 h-9',
      lg: 'text-base px-5 py-2.5 rounded-xl gap-2.5 h-11',
      icon: 'h-8 w-8 rounded-lg p-0 flex items-center justify-center',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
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
