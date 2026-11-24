import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { Topbar } from '@/components/topbar/Topbar';
import { TabBar } from '@/components/navigation/TabBar';
import { SearchModal } from '@/components/topbar/SearchModal';
import { QuickCreateModal } from '@/components/topbar/QuickCreateModal';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export const AppLayout: React.FC = () => {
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
        <main className="flex-1 overflow-y-auto bg-base relative canvas-grid-pattern">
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
