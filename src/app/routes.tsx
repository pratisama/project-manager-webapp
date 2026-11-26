import React from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { CanvasEngine } from '@/components/canvas/CanvasEngine';
import { KanbanWorkspaceView } from '@/components/kanban/KanbanWorkspaceView';

const CanvasRouteView: React.FC = () => {
  const { canvasId } = useParams<{ canvasId: string }>();
  if (!canvasId) return <Navigate to="/" replace />;
  return <CanvasEngine canvasId={canvasId} />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<DashboardView />} />
        <Route path="canvas/:canvasId" element={<CanvasRouteView />} />
        <Route path="board/:boardId" element={<KanbanWorkspaceView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};
