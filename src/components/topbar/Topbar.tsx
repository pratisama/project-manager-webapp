import React from 'react';
import { Breadcrumbs } from './Breadcrumbs';
import { useUIStore } from '@/stores/uiStore';
import { useThemeStore } from '@/stores/themeStore';
import { Button } from '@/components/ui/button';
import { Search, Plus, Sun, Moon } from 'lucide-react';

export const Topbar: React.FC = () => {
  const { openModal } = useUIStore();
  const { resolvedTheme, toggleTheme } = useThemeStore();

  return (
    <header className="flex items-center justify-between h-11 px-4 border-b border-line-subtle bg-panel shrink-0 z-20 select-none">
      {/* Left: Dynamic Breadcrumbs navigation */}
      <div className="flex items-center min-w-0 flex-1 mr-4">
        <Breadcrumbs />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Global Search Trigger (Ctrl+K) */}
        <button
          onClick={() => openModal('search')}
          className="flex items-center gap-2 px-2.5 py-1 rounded-md border border-line-subtle bg-surface hover:bg-surface-hover text-xs text-content-secondary hover:text-content-primary transition-colors shadow-subtle"
        >
          <Search className="h-3.5 w-3.5 text-content-muted" />
          <span className="hidden md:inline">Search</span>
          <kbd className="hidden sm:inline-block font-mono text-[10px] px-1 py-0.2 rounded bg-panel border border-line-subtle text-content-muted">
            Ctrl+K
          </kbd>
        </button>

        {/* Quick Create Action */}
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={() => openModal('quick-create', { type: 'canvas' })}
        >
          <span>New Canvas</span>
        </Button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          className="p-1.5 rounded-md text-content-muted hover:text-content-primary hover:bg-surface transition-colors"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-content-secondary" />
          )}
        </button>
      </div>
    </header>
  );
};
