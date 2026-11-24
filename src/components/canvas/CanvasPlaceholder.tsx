import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Folder,
  Layers,
  Plus,
  Sparkles,
  ArrowLeft,
  Move,
  Maximize2,
} from 'lucide-react';

export const CanvasPlaceholder: React.FC = () => {
  const { canvasId } = useParams<{ canvasId: string }>();
  const navigate = useNavigate();

  const canvas = useLiveQuery(() => (canvasId ? db.canvases.get(canvasId) : undefined), [canvasId]);
  const childCanvases = useLiveQuery(
    () => (canvasId ? db.canvases.where('parentId').equals(canvasId).toArray() : []),
    [canvasId]
  ) || [];
  const nodes = useLiveQuery(
    () => (canvasId ? db.canvasNodes.where('canvasId').equals(canvasId).toArray() : []),
    [canvasId]
  ) || [];

  if (!canvas) {
    return (
      <div className="p-8 text-center text-slate-400">
        <h3 className="text-lg font-semibold text-slate-200">Canvas not found</h3>
        <p className="text-xs mt-1 mb-4">The canvas you are looking for does not exist in local IndexedDB.</p>
        <Button variant="outline" size="sm" onClick={() => navigate('/')}>
          Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Canvas Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-space-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(canvas.parentId ? `/canvas/${canvas.parentId}` : '/')}
            className="p-2 rounded-lg bg-space-850 hover:bg-space-800 border border-space-700/80 text-slate-300 hover:text-slate-100 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: canvas.color || '#6366f1' }}
              />
              <h1 className="text-xl font-bold tracking-tight text-slate-100">{canvas.title}</h1>
              <Badge variant="primary" size="sm">
                Milestone 1 Canvas View
              </Badge>
            </div>
            {canvas.description && (
              <p className="text-xs text-slate-400 mt-1">{canvas.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="default" size="sm" leftIcon={<Move className="h-3.5 w-3.5" />}>
            Nodes: {nodes.length}
          </Button>
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
            Add Node
          </Button>
        </div>
      </div>

      {/* Visual Canvas Engine Preparation Banner */}
      <Card className="border-rhea-500/30 bg-gradient-to-r from-rhea-950/40 via-space-900 to-space-900 p-6 relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-rhea-500/20 text-rhea-400 border border-rhea-500/30 shrink-0">
            <Sparkles className="h-6 w-6 animate-pulse-slow" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              Visual Canvas Workspace Ready
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              This canvas is persistently wired to IndexedDB. Milestone 1 establishes the project architecture, layout, navigation, and state models. In Milestone 2, the interactive React Flow infinite canvas engine will be connected with custom draggable nodes, zoom/pan viewport preservation, and node linking.
            </p>
          </div>
        </div>
      </Card>

      {/* Child Canvases / Sub-workspaces */}
      {childCanvases.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-rhea-400" />
            Nested Sub-Canvases ({childCanvases.length})
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {childCanvases.map((child) => (
              <div
                key={child.id}
                onClick={() => navigate(`/canvas/${child.id}`)}
                className="flex items-center justify-between p-3.5 rounded-xl border border-space-800 bg-space-850/60 hover:bg-space-800 hover:border-space-700 cursor-pointer transition-all duration-200"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Folder
                    className="h-4 w-4 shrink-0"
                    style={{ color: child.color || '#818cf8' }}
                  />
                  <span className="text-xs font-medium text-slate-200 truncate">{child.title}</span>
                </div>
                <Maximize2 className="h-3.5 w-3.5 text-slate-500 hover:text-slate-300" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Node entities currently associated with this canvas in IndexedDB */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Move className="h-3.5 w-3.5 text-stellar-400" />
          Spatial Nodes in DB ({nodes.length})
        </h3>

        {nodes.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-space-800 text-xs text-slate-500 italic">
            No visual nodes placed on this canvas yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {nodes.map((node) => (
              <Card key={node.id} className="p-3 border-space-800 bg-space-900/60">
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="subtle" size="sm">{node.entityType}</Badge>
                  <span className="text-[10px] font-mono text-slate-500">
                    x:{Math.round(node.position.x)}, y:{Math.round(node.position.y)}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-300 truncate">ID: {node.entityId}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
