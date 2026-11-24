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
    <header className="flex items-center justify-between h-14 px-5 border-b border-slate-200/80 bg-white/80 dark:border-space-750/70 dark:bg-space-900/80 backdrop-blur-md shrink-0 z-20 select-none">
      {/* Left: Dynamic Breadcrumbs navigation */}
      <div className="flex items-center min-w-0 flex-1 mr-4">
        <Breadcrumbs />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Global Search Trigger (Ctrl+K) */}
        <button
          onClick={() => openModal('search')}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-100/70 hover:bg-slate-200/70 text-xs text-slate-600 hover:text-slate-900 dark:border-space-750/80 dark:bg-space-850/70 dark:hover:bg-space-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors shadow-sm"
        >
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <span className="hidden md:inline">Search universe...</span>
          <kbd className="hidden sm:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 border border-slate-300 text-slate-600 dark:bg-space-800 dark:border-space-700 dark:text-slate-400">
            Ctrl+K
          </kbd>
        </button>

        {/* Quick Create Action */}
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={() => openModal('quick-create')}
        >
          <span className="hidden sm:inline">New Entity</span>
          <span className="sm:hidden">New</span>
        </Button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-space-800 transition-colors"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-300" />
          ) : (
            <Moon className="h-4 w-4 text-rhea-500" />
          )}
        </button>
      </div>
    </header>
  );
};
