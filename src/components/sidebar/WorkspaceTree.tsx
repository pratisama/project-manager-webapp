import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { canvasRepository } from '@/database/repositories/canvasRepository';
import { useUIStore } from '@/stores/uiStore';
import type { Canvas } from '@/types/entities';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  Plus,
  Star,
  Layers,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface TreeNodeProps {
  canvas: Canvas;
  allCanvases: Canvas[];
  depth: number;
}

const TreeNode: React.FC<TreeNodeProps> = ({ canvas, allCanvases, depth }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const openModal = useUIStore((s) => s.openModal);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const children = allCanvases.filter((c) => c.parentId === canvas.id);
  const hasChildren = children.length > 0;
  const isActive = location.pathname === `/canvas/${canvas.id}`;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await canvasRepository.toggleFavorite(canvas.id);
  };

  const handleAddChild = (e: React.MouseEvent) => {
    e.stopPropagation();
    openModal('quick-create', { type: 'canvas', canvasId: canvas.id });
  };

  return (
    <div className="select-none">
      <div
        onClick={() => navigate(`/canvas/${canvas.id}`)}
        style={{ paddingLeft: `${Math.max(8, depth * 14)}px` }}
        className={cn(
          'group flex items-center justify-between py-1.5 pr-2 rounded-lg text-xs font-medium cursor-pointer transition-colors duration-150',
          isActive
            ? 'bg-rhea-500/15 text-rhea-300 font-semibold border-l-2 border-rhea-500 rounded-l-none'
            : 'text-slate-400 hover:text-slate-200 hover:bg-space-850/60'
        )}
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="p-0.5 rounded hover:bg-space-750 text-slate-500 hover:text-slate-300 transition-colors"
            >
              <ChevronRight
                className={cn('h-3.5 w-3.5 transition-transform duration-200', isExpanded && 'rotate-90')}
              />
            </button>
          ) : (
            <div className="w-4" />
          )}

          {isExpanded && hasChildren ? (
            <FolderOpen
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: canvas.color || '#818cf8' }}
            />
          ) : (
            <Folder
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: canvas.color || '#818cf8' }}
            />
          )}

          <span className="truncate">{canvas.title}</span>
        </div>

        {/* Hover action buttons */}
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
          <button
            onClick={handleAddChild}
            title="Add nested canvas"
            className="p-1 rounded hover:bg-space-700 text-slate-400 hover:text-slate-200"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            onClick={handleToggleFavorite}
            title={canvas.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={cn(
              'p-1 rounded hover:bg-space-700 transition-colors',
              canvas.isFavorite ? 'text-amber-400 opacity-100' : 'text-slate-500 hover:text-amber-400'
            )}
          >
            <Star className={cn('h-3 w-3', canvas.isFavorite && 'fill-amber-400')} />
          </button>
        </div>
      </div>

      {isExpanded && hasChildren && (
        <div className="flex flex-col space-y-0.5 mt-0.5">
          {children.map((child) => (
            <TreeNode
              key={child.id}
              canvas={child}
              allCanvases={allCanvases}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const WorkspaceTree: React.FC = () => {
  const allCanvases = useLiveQuery(() => db.canvases.toArray(), []) || [];
  const rootCanvases = allCanvases.filter((c) => c.parentId === null);
  const openModal = useUIStore((s) => s.openModal);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        <span className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-rhea-400" />
          Workspace Tree
        </span>
        <button
          onClick={() => openModal('quick-create', { type: 'canvas' })}
          title="Create Root Canvas"
          className="p-1 rounded-md hover:bg-space-800 text-slate-400 hover:text-slate-200 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {rootCanvases.length === 0 ? (
        <div className="px-3 py-2 text-xs text-slate-500 italic">No canvases yet</div>
      ) : (
        <div className="space-y-0.5">
          {rootCanvases.map((canvas) => (
            <TreeNode
              key={canvas.id}
              canvas={canvas}
              allCanvases={allCanvases}
              depth={0}
            />
          ))}
        </div>
      )}
    </div>
  );
};
