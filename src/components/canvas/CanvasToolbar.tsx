import React from 'react';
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
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface CanvasToolbarProps {
  isHandMode: boolean;
  onToggleHandMode: () => void;
  onAddNote: () => void;
  onAddSubCanvas: () => void;
  onAddKanban: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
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
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onFitView,
  onFitIntoGrid,
  canFitIntoGrid = true,
  zoomLevel,
  showMinimap,
  onToggleMinimap,
}) => {
  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 p-1.5 rounded-xl border border-line-subtle bg-panel/95 backdrop-blur-md shadow-dropdown text-content-primary select-none animate-fade-in">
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

      <span className="font-mono text-xs text-content-muted px-1 min-w-[42px] text-center">
        {Math.round(zoomLevel * 100)}%
      </span>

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
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-content-secondary hover:text-content-primary hover:bg-surface-hover disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
      >
        <Grid2x2 className="h-3.5 w-3.5" />
        <span className="hidden md:inline">Fit into Grid</span>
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
  );
};
