import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Folder,
  Plus,
  Move,
  Maximize2,
  FolderOpen,
} from 'lucide-react';

export const CanvasPlaceholder: React.FC = () => {
  const { canvasId } = useParams<{ canvasId: string }>();
  const navigate = useNavigate();
  const { openTab, setActiveTab } = useUIStore();

  const canvas = useLiveQuery(() => (canvasId ? db.canvases.get(canvasId) : undefined), [canvasId]);
  const childCanvases = useLiveQuery(
    () => (canvasId ? db.canvases.where('parentId').equals(canvasId).toArray() : []),
    [canvasId]
  ) || [];
  const nodes = useLiveQuery(
    () => (canvasId ? db.canvasNodes.where('canvasId').equals(canvasId).toArray() : []),
    [canvasId]
  ) || [];

  // Synchronize tab state with active canvas route
  useEffect(() => {
    if (canvas) {
      openTab({ id: canvas.id, title: canvas.title });
      setActiveTab(canvas.id);
    }
  }, [canvas?.id, canvas?.title, openTab, setActiveTab]);

  if (!canvas) {
    return (
      <div className="p-12 text-center text-content-muted">
        <h3 className="text-sm font-semibold text-content-primary">Canvas not found</h3>
        <p className="text-xs mt-1 mb-4">The requested canvas does not exist in your workspace.</p>
        <Button variant="outline" size="sm" onClick={() => navigate('/')}>
          Return to Dashboard
        </Button>
      </div>
    );
  }

  const handleOpenChildAsTab = (child: { id: string; title: string }) => {
    openTab({ id: child.id, title: child.title });
    setActiveTab(child.id);
    navigate(`/canvas/${child.id}`);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto animate-fade-in">
      {/* Canvas Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line-subtle">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-8 w-8 rounded-md bg-surface text-amber-500 border border-line-subtle">
            <FolderOpen className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-content-primary">{canvas.title}</h1>
            {canvas.description && (
              <p className="text-xs text-content-secondary mt-0.5">{canvas.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="default" size="sm" leftIcon={<Move className="h-3 w-3" />}>
            <span>Nodes: {nodes.length}</span>
          </Button>
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-3 w-3" />}>
            <span>Add Node</span>
          </Button>
        </div>
      </div>

      {/* Child Canvases / Sub-workspaces */}
      {childCanvases.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
              Nested Sub-Canvases ({childCanvases.length})
            </h3>
            <span className="text-[11px] text-content-muted">Click to open as new tab</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {childCanvases.map((child) => (
              <div
                key={child.id}
                onClick={() => handleOpenChildAsTab(child)}
                className="group flex items-center justify-between p-3 rounded-lg border border-line-subtle bg-panel hover:bg-surface hover:border-line-strong cursor-pointer transition-colors shadow-subtle"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Folder className="h-4 w-4 shrink-0 text-amber-500/80 group-hover:text-amber-500" />
                  <span className="text-xs font-medium text-content-primary truncate">{child.title}</span>
                </div>
                <Maximize2 className="h-3 w-3 text-content-muted group-hover:text-content-primary transition-colors" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spatial Canvas Nodes in Database */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
          Canvas Nodes ({nodes.length})
        </h3>

        {nodes.length === 0 ? (
          <div className="p-8 text-center rounded-lg border border-dashed border-line-subtle text-xs text-content-muted">
            Workspace is clear. Draggable nodes and visual links will populate here.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {nodes.map((node) => (
              <Card key={node.id} className="p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-content-secondary">{node.entityType}</span>
                  <span className="text-[10px] font-mono text-content-muted">
                    x:{Math.round(node.position.x)}, y:{Math.round(node.position.y)}
                  </span>
                </div>
                <p className="text-xs font-mono text-content-muted truncate">ID: {node.entityId}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
