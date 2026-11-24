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
  const baseStyles = 'inline-flex items-center font-medium select-none rounded-full transition-colors';

  const variants = {
    default:
      'bg-space-800 text-slate-300 border border-space-700/60 dark:bg-space-850 dark:text-slate-300 dark:border-space-700',
    primary:
      'bg-rhea-500/15 text-rhea-400 border border-rhea-500/30 dark:bg-rhea-500/20 dark:text-rhea-300',
    success:
      'bg-aurora-500/15 text-aurora-400 border border-aurora-500/30 dark:bg-aurora-500/20 dark:text-aurora-400',
    warning:
      'bg-nebula-500/15 text-nebula-400 border border-nebula-500/30 dark:bg-nebula-500/20 dark:text-nebula-400',
    danger:
      'bg-flare-500/15 text-flare-400 border border-flare-500/30 dark:bg-flare-500/20 dark:text-flare-400',
    info:
      'bg-stellar-500/15 text-stellar-400 border border-stellar-500/30 dark:bg-stellar-500/20 dark:text-stellar-300',
    outline:
      'bg-transparent text-slate-400 border border-space-700 dark:border-space-700/80',
    subtle:
      'bg-space-750/50 text-slate-400 border-none dark:bg-space-800/60 dark:text-slate-400',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
};
