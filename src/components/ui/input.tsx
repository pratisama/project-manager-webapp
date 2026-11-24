import React from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, leftIcon, rightIcon, error, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            'flex h-9 w-full rounded-lg border border-space-700/80 bg-space-850 px-3 py-1 text-sm text-slate-100 placeholder:text-slate-500 transition-colors',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rhea-500 focus-visible:border-rhea-500',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'dark:bg-space-900/90 dark:border-space-750 dark:text-slate-100',
            leftIcon && 'pl-9',
            rightIcon && 'pr-9',
            error && 'border-flare-500 focus-visible:ring-flare-500',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 flex items-center">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'flex min-h-[80px] w-full rounded-lg border border-space-700/80 bg-space-850 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 transition-colors',
          'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rhea-500 focus-visible:border-rhea-500',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'dark:bg-space-900/90 dark:border-space-750 dark:text-slate-100',
          error && 'border-flare-500 focus-visible:ring-flare-500',
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';
