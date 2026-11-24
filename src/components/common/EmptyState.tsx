import React from 'react';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/button';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 text-center rounded-lg border border-dashed border-line-subtle bg-panel/40',
        className
      )}
    >
      <div className="p-2.5 mb-2.5 rounded-lg bg-surface text-content-muted border border-line-subtle">
        {icon}
      </div>
      <h4 className="text-xs font-semibold text-content-primary mb-1">{title}</h4>
      <p className="text-xs text-content-muted max-w-sm mb-4 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button variant="default" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
