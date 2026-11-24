import React from 'react';
import { cn } from '@/utils/cn';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className, label }) => {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-10 w-10 border-2',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2.5">
      <div
        className={cn(
          'rounded-full border-line-strong border-t-accent animate-spin',
          sizes[size],
          className
        )}
      />
      {label && <p className="text-xs text-content-muted">{label}</p>}
    </div>
  );
};
