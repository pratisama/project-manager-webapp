import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { useThemeStore } from '@/stores/themeStore';
import { WorkspaceTree } from './WorkspaceTree';
import {
  LayoutDashboard,
  Star,
  History,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Database,
  Plus,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const { sidebarCollapsed, toggleSidebar, openModal } = useUIStore();
  const { resolvedTheme, toggleTheme } = useThemeStore();

  const favoriteCanvases = useLiveQuery(
    () => db.canvases.filter((c) => !!c.isFavorite).limit(6).toArray(),
    []
  ) || [];

  const recentCanvases = useLiveQuery(
    () => db.canvases.orderBy('updatedAt').reverse().limit(4).toArray(),
    []
  ) || [];

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen border-r border-slate-200 bg-white/95 dark:border-space-800 dark:bg-space-900/90 transition-all duration-300 ease-in-out select-none z-30 shrink-0 backdrop-blur-md',
        sidebarCollapsed ? 'w-16' : 'w-72'
      )}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-14 px-4 border-b border-slate-200/80 dark:border-space-800/80">
        <div
          onClick={() => navigate('/')}
          className="flex items-center gap-3 cursor-pointer group overflow-hidden"
        >
          {/* Logo Icon */}
          <div className="relative flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-rhea-500 to-indigo-700 shadow-glow-sm text-white shrink-0 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="h-5 w-5 text-indigo-100 animate-pulse-slow" />
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/25" />
          </div>

          {!sidebarCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                Rhea
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rhea-500/15 text-rhea-600 dark:text-rhea-300 border border-rhea-500/30">
                  v1.0
                </span>
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                Personal Dev Universe
              </span>
            </div>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={toggleSidebar}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-space-800 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Main Navigation Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {/* Core Links */}
        <div className="space-y-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                isActive
                  ? 'bg-rhea-500/15 text-rhea-600 dark:text-rhea-300 font-semibold shadow-sm border border-rhea-500/30'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-space-850 dark:hover:text-slate-100'
              )
            }
          >
            <LayoutDashboard className="h-4 w-4 shrink-0 text-rhea-500" />
            {!sidebarCollapsed && <span>Dashboard</span>}
          </NavLink>
        </div>

        {/* Favourites Section */}
        {!sidebarCollapsed && favoriteCanvases.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <span className="flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500/30" />
                Favorites
              </span>
            </div>
            <div className="space-y-0.5">
              {favoriteCanvases.map((fav) => (
                <button
                  key={fav.id}
                  onClick={() => navigate(`/canvas/${fav.id}`)}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-space-850 hover:text-slate-900 dark:hover:text-slate-100 transition-colors text-left"
                >
                  <div
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: fav.color || '#6366f1' }}
                  />
                  <span className="truncate flex-1">{fav.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Recent Items Section */}
        {!sidebarCollapsed && recentCanvases.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <span className="flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-stellar-500" />
                Recent Canvases
              </span>
            </div>
            <div className="space-y-0.5">
              {recentCanvases.map((rec) => (
                <button
                  key={rec.id}
                  onClick={() => navigate(`/canvas/${rec.id}`)}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-space-850 hover:text-slate-900 dark:hover:text-slate-100 transition-colors text-left"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                  <span className="truncate flex-1">{rec.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Workspace Tree */}
        {!sidebarCollapsed && <WorkspaceTree />}
      </div>

      {/* Bottom Footer Section */}
      <div className="p-3 border-t border-slate-200/80 bg-slate-50/80 dark:border-space-800/80 dark:bg-space-950/60 flex flex-col gap-2">
        {/* Quick Add Button */}
        {!sidebarCollapsed ? (
          <button
            onClick={() => openModal('quick-create')}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-rhea-600 hover:bg-rhea-500 text-white font-medium text-xs shadow-glow-sm hover:shadow-glow-md transition-all active:scale-[0.98]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Quick Create</span>
          </button>
        ) : (
          <button
            onClick={() => openModal('quick-create')}
            title="Quick Create"
            className="flex items-center justify-center p-2 rounded-lg bg-rhea-600 text-white hover:bg-rhea-500 transition-colors"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}

        <div className="flex items-center justify-between pt-1">
          {/* Persistence status indicator */}
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 px-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-aurora-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-aurora-500"></span>
              </span>
              <Database className="h-3 w-3 text-slate-400" />
              <span className="truncate">IndexedDB Active</span>
            </div>
          ) : (
            <div
              title="IndexedDB Active"
              className="flex justify-center w-full py-1"
            >
              <span className="h-2 w-2 rounded-full bg-aurora-500" />
            </div>
          )}

          {/* Theme Switcher */}
          {!sidebarCollapsed && (
            <button
              onClick={toggleTheme}
              title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-space-800 transition-colors"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-rhea-500" />
              )}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
