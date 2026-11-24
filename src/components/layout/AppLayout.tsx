import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { Topbar } from '@/components/topbar/Topbar';
import { SearchModal } from '@/components/topbar/SearchModal';
import { QuickCreateModal } from '@/components/topbar/QuickCreateModal';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export const AppLayout: React.FC = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-space-950 text-slate-900 dark:text-slate-100">
      {/* Persistent Left Sidebar */}
      <Sidebar />

      {/* Main Viewport Container */}
      <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
        {/* Topbar Navigation & Global Search */}
        <Topbar />

        {/* Dynamic Route Viewport with Error Boundary */}
        <main className="flex-1 overflow-y-auto bg-slate-50/60 dark:bg-space-950 relative space-grid-pattern">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      {/* Global Modals */}
      <SearchModal />
      <QuickCreateModal />
    </div>
  );
};
