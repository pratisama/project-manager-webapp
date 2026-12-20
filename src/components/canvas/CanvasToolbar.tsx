import React, { useState, useRef, useEffect } from 'react';
import {
  MousePointer,
  Hand,
  StickyNote,
  FolderPlus,
  LayoutGrid,
  Undo2,
  Redo2,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Map,
  Grid2x2,
  Plus,
  FolderKanban,
  CheckSquare,
  Lightbulb,
  Bookmark,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface CanvasToolbarProps {
  isHandMode: boolean;
  onToggleHandMode: () => void;
  onAddNote: () => void;
  onAddSubCanvas: () => void;
  onAddKanban: () => void;
  onAddEntity: (kind: 'project' | 'task' | 'idea' | 'resource') => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitView: () => void;
  onFitIntoGrid: () => void;
  canFitIntoGrid?: boolean;
  zoomLevel: number;
  showMinimap: boolean;
  onToggleMinimap: () => void;
}

export const CanvasToolbar: React.FC<CanvasToolbarProps> = ({
  isHandMode,
  onToggleHandMode,
  onAddNote,
  onAddSubCanvas,
  onAddKanban,
  onAddEntity,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFitView,
  onFitIntoGrid,
  canFitIntoGrid = true,
  zoomLevel,
  showMinimap,
  onToggleMinimap,
}) => {
  const [entityMenuOpen, setEntityMenuOpen] = useState(false);
  const entityMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!entityMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (entityMenuRef.current && !entityMenuRef.current.contains(e.target as Node)) {
        setEntityMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [entityMenuOpen]);

  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 select-none">
      <div className="rhea-dock-popup flex items-center gap-1.5 p-1.5 rounded-xl border border-line-subtle bg-panel/95 backdrop-blur-md shadow-dropdown text-content-primary">
      {/* Hand / Pointer Tool Mode */}
      <button
        onClick={onToggleHandMode}
        title={isHandMode ? 'Switch to Select Mode (V)' : 'Switch to Hand Pan Mode (H)'}
        aria-label={isHandMode ? 'Switch to Select Mode' : 'Switch to Hand Pan Mode'}
        className={cn(
          'p-1.5 rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors',
          isHandMode ? 'bg-surface text-accent' : ''
        )}
      >
        {isHandMode ? <Hand className="h-4 w-4" /> : <MousePointer className="h-4 w-4" />}
      </button>

      <div className="h-4 w-px bg-line-subtle mx-0.5" />

      {/* Creation Tools */}
      <button
        onClick={onAddNote}
        title="Add Text Note"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
      >
        <StickyNote className="h-4 w-4 text-amber-500" />
        <span className="hidden sm:inline">Note</span>
      </button>

      <button
        onClick={onAddSubCanvas}
        title="Add Sub-Canvas Reference"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
      >
        <FolderPlus className="h-4 w-4 text-amber-500" />
        <span className="hidden sm:inline">Sub-Canvas</span>
      </button>

      <button
        onClick={onAddKanban}
        title="Add Kanban Board"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
      >
        <LayoutGrid className="h-4 w-4 text-accent" />
        <span className="hidden sm:inline">Kanban</span>
      </button>

      <div ref={entityMenuRef} className="relative">
        <button
          onClick={() => setEntityMenuOpen((v) => !v)}
          title="Add Workspace Entity"
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Entity</span>
        </button>

        {entityMenuOpen && (
          <div className="absolute bottom-full left-0 mb-2 w-40 rounded-lg border border-line-strong bg-panel p-1 shadow-dropdown text-xs animate-fade-in">
            <button
              onClick={() => {
                setEntityMenuOpen(false);
                onAddEntity('project');
              }}
              className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded text-content-primary hover:bg-surface-hover text-left transition-colors"
            >
              <FolderKanban className="h-3.5 w-3.5 text-accent" />
              <span>Project</span>
            </button>
            <button
              onClick={() => {
                setEntityMenuOpen(false);
                onAddEntity('task');
              }}
              className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded text-content-primary hover:bg-surface-hover text-left transition-colors"
            >
              <CheckSquare className="h-3.5 w-3.5 text-emerald-500" />
              <span>Task</span>
            </button>
            <button
              onClick={() => {
                setEntityMenuOpen(false);
                onAddEntity('idea');
              }}
              className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded text-content-primary hover:bg-surface-hover text-left transition-colors"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              <span>Idea</span>
            </button>
            <button
              onClick={() => {
                setEntityMenuOpen(false);
                onAddEntity('resource');
              }}
              className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded text-content-primary hover:bg-surface-hover text-left transition-colors"
            >
              <Bookmark className="h-3.5 w-3.5 text-blue-500" />
              <span>Resource</span>
            </button>
          </div>
        )}
      </div>

      <div className="h-4 w-px bg-line-subtle mx-0.5" />

      {/* Undo / Redo */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="p-1.5 rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors"
        >
        <Undo2 className="h-4 w-4" />
      </button>

      <button
        onClick={onRedo}
        disabled={!canRedo}
        title="Redo (Ctrl+Y)"
        aria-label="Redo"
        className="p-1.5 rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors"
      >
        <Redo2 className="h-4 w-4" />
      </button>

      <div className="h-4 w-px bg-line-subtle mx-0.5" />

      {/* Zoom Controls */}
      <button
        onClick={onZoomOut}
        title="Zoom Out (-)"
        className="p-1.5 rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
      >
        <ZoomOut className="h-4 w-4" />
      </button>

      <button
        onClick={onResetZoom}
        title="Reset Zoom to 100%"
        aria-label="Reset Zoom to 100%"
        className="font-mono text-xs text-content-muted hover:text-content-primary hover:bg-surface-hover rounded px-1.5 py-1 min-w-[44px] text-center transition-colors"
      >
        {Math.round(zoomLevel * 100)}%
      </button>

      <button
        onClick={onZoomIn}
        title="Zoom In (+)"
        className="p-1.5 rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
      >
        <ZoomIn className="h-4 w-4" />
      </button>

      <button
        onClick={onFitView}
        title="Fit All Nodes (F)"
        className="p-1.5 rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors"
      >
        <Maximize2 className="h-4 w-4" />
      </button>

      <button
        onClick={onFitIntoGrid}
        disabled={!canFitIntoGrid}
        title="Fit into Grid"
        aria-label="Fit into Grid"
        className="p-1.5 rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors"
      >
        <Grid2x2 className="h-4 w-4" />
      </button>

      <div className="h-4 w-px bg-line-subtle mx-0.5" />

      {/* Minimap Toggle */}
      <button
        onClick={onToggleMinimap}
        title={showMinimap ? 'Hide Minimap' : 'Show Minimap'}
        className={cn(
          'p-1.5 rounded-lg text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors',
          showMinimap ? 'bg-surface text-accent' : ''
        )}
      >
        <Map className="h-4 w-4" />
      </button>
      </div>
    </div>
  );
};
