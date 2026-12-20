import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { Topbar } from '@/components/topbar/Topbar';
import { TabBar } from '@/components/navigation/TabBar';
import { SearchModal } from '@/components/topbar/SearchModal';
import { QuickCreateModal } from '@/components/topbar/QuickCreateModal';
import { EntityInspector } from '@/components/inspector/EntityInspector';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export const AppLayout: React.FC = () => {
  const location = useLocation();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-base text-content-primary">
      {/* Persistent Left Sidebar */}
      <Sidebar />

      {/* Main Viewport Container */}
      <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
        {/* Topbar Navigation & Global Controls */}
        <Topbar />

        {/* Browser-style Canvas Tab Strip */}
        <TabBar />

        {/* Dynamic Route Viewport with Infinite Canvas dot grid texture */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <main className="flex-1 overflow-y-auto bg-base relative canvas-grid-pattern">
            <ErrorBoundary>
              <div key={location.pathname} className="h-full w-full rhea-view-enter">
                <Outlet />
              </div>
            </ErrorBoundary>
          </main>
          <EntityInspector />
        </div>
      </div>

      {/* Global Modals */}
      <SearchModal />
      <QuickCreateModal />
    </div>
  );
};
