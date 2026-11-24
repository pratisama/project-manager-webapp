import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '@/stores/uiStore';
import { useThemeStore } from '@/stores/themeStore';
import { WorkspaceTree } from './WorkspaceTree';
import {
  PanelLeftClose,
  PanelLeft,
  Plus,
  Sun,
  Moon,
  LayoutGrid,
  Search,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const { sidebarCollapsed, toggleSidebar, openModal } = useUIStore();
  const { resolvedTheme, toggleTheme } = useThemeStore();

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen border-r border-line-subtle bg-panel transition-all duration-200 ease-in-out select-none z-30 shrink-0',
        sidebarCollapsed ? 'w-12' : 'w-64'
      )}
    >
      {/* Explorer Header */}
      <div className="flex items-center justify-between h-11 px-3 border-b border-line-subtle shrink-0">
        {!sidebarCollapsed ? (
          <>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-content-muted">
              Explorer
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => openModal('quick-create', { type: 'canvas' })}
                title="New Canvas"
                className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={toggleSidebar}
                title="Collapse Sidebar"
                className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface transition-colors"
              >
                <PanelLeftClose className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        ) : (
          <button
            onClick={toggleSidebar}
            title="Expand Sidebar"
            className="w-full flex justify-center p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface transition-colors"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Main Explorer Tree */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {!sidebarCollapsed ? (
          <WorkspaceTree />
        ) : (
          /* Slim rail controls when collapsed */
          <div className="flex flex-col items-center gap-2 pt-2">
            <button
              onClick={() => navigate('/')}
              title="Dashboard"
              className="p-2 rounded text-content-muted hover:text-content-primary hover:bg-surface"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => openModal('search')}
              title="Search"
              className="p-2 rounded text-content-muted hover:text-content-primary hover:bg-surface"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              onClick={() => openModal('quick-create', { type: 'canvas' })}
              title="New Canvas"
              className="p-2 rounded text-content-muted hover:text-content-primary hover:bg-surface"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Minimal Footer */}
      <div className="flex items-center justify-between h-10 px-3 border-t border-line-subtle shrink-0">
        {!sidebarCollapsed ? (
          <>
            <span className="text-[11px] text-content-muted">Rhea</span>
            <button
              onClick={toggleTheme}
              title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface transition-colors"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-content-secondary" />
              )}
            </button>
          </>
        ) : (
          <button
            onClick={toggleTheme}
            title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            className="w-full flex justify-center p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-content-secondary" />
            )}
          </button>
        )}
      </div>
    </aside>
  );
};
