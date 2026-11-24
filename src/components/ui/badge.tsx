import React from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'outline' | 'subtle';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'sm',
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center font-medium select-none rounded transition-colors';

  const variants = {
    default:
      'bg-surface text-content-secondary border border-line-subtle',
    primary:
      'bg-accent/15 text-accent border border-accent/25',
    success:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25',
    warning:
      'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/25',
    danger:
      'bg-red-500/15 text-red-700 dark:text-red-400 border border-red-500/25',
    info:
      'bg-surface-hover text-content-secondary border border-line-subtle',
    outline:
      'bg-transparent text-content-muted border border-line-subtle',
    subtle:
      'bg-surface text-content-muted border-none',
  };

  const sizes = {
    sm: 'text-[10px] px-1.5 py-0.5 gap-1',
    md: 'text-xs px-2 py-0.5 gap-1.5',
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
};
