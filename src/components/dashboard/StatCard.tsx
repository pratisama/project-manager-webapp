import React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  color?: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  color = '#6366f1',
  onClick,
}) => {
  return (
    <Card
      interactive={!!onClick}
      onClick={onClick}
      className={cn(
        'p-4 relative overflow-hidden group border-space-750/70 hover:border-space-600 transition-all duration-200',
        onClick && 'cursor-pointer'
      )}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold tracking-tight text-slate-100">{value}</p>
          {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>

        <div
          className="p-2.5 rounded-xl transition-transform duration-200 group-hover:scale-110 shrink-0"
          style={{
            backgroundColor: `${color}18`,
            color: color,
            border: `1px solid ${color}33`,
          }}
        >
          {icon}
        </div>
      </div>

      {/* Subtle bottom edge glow accent */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px] opacity-70 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        }}
      />
    </Card>
  );
};
