import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { canvasRepository } from '@/database/repositories/canvasRepository';
import { useUIStore } from '@/stores/uiStore';
import { TreeContextMenu, type ContextMenuPosition } from './TreeContextMenu';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { Canvas } from '@/types/entities';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  Plus,
  MoreHorizontal,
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
  const { openModal, openTab, setActiveTab, closeTab } = useUIStore();
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [isRenaming, setIsRenaming] = useState<boolean>(false);
  const [renameValue, setRenameValue] = useState<string>(canvas.title);
  const [contextMenuPos, setContextMenuPos] = useState<ContextMenuPosition | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const renameInputRef = useRef<HTMLInputElement>(null);

  const children = allCanvases.filter((c) => c.parentId === canvas.id);
  const hasChildren = children.length > 0;
  const isActive = location.pathname === `/canvas/${canvas.id}`;

  useEffect(() => {
    if (isRenaming && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [isRenaming]);

  const handleSelect = () => {
    openTab({ id: canvas.id, title: canvas.title });
    setActiveTab(canvas.id);
    navigate(`/canvas/${canvas.id}`);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
  };

  const handleAddChild = (e: React.MouseEvent) => {
    e.stopPropagation();
    openModal('quick-create', { type: 'canvas', canvasId: canvas.id });
    setIsExpanded(true);
  };

  const handleSaveRename = async () => {
    if (renameValue.trim() && renameValue.trim() !== canvas.title) {
      await canvasRepository.update(canvas.id, { title: renameValue.trim() });
    }
    setIsRenaming(false);
  };

  const handleDelete = async () => {
    const snapshot = await canvasRepository.delete(canvas.id);
    if (snapshot) {
      snapshot.canvases.forEach((c) => closeTab(c.id));
      snapshot.kanbanBoards.forEach((b) => closeTab(b.id));
      const deletedCurrent =
        isActive || snapshot.canvases.some((c) => location.pathname === `/canvas/${c.id}`);
      if (deletedCurrent) navigate('/');
    } else {
      closeTab(canvas.id);
      if (isActive) navigate('/');
    }
  };

  return (
    <div className="select-none">
      <div
        onClick={handleSelect}
        onContextMenu={handleContextMenu}
        className={cn(
          'group flex items-center justify-between py-1 px-1.5 rounded-md text-xs cursor-pointer transition-colors duration-100',
          isActive
            ? 'bg-surface-active text-content-primary font-medium'
            : 'text-content-secondary hover:text-content-primary hover:bg-surface-hover'
        )}
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="p-0.5 rounded text-content-muted hover:text-content-primary hover:bg-surface transition-colors"
            >
              <ChevronRight
                className={cn('h-3 w-3 transition-transform duration-150', isExpanded && 'rotate-90')}
              />
            </button>
          ) : (
            <div className="w-3.5" />
          )}

          {isExpanded && hasChildren ? (
            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          ) : (
            <Folder className="h-3.5 w-3.5 shrink-0 text-amber-500/90" />
          )}

          {isRenaming ? (
            <input
              ref={renameInputRef}
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={handleSaveRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveRename();
                if (e.key === 'Escape') setIsRenaming(false);
              }}
              onClick={(e) => e.stopPropagation()}
              className="h-5 px-1 bg-surface border border-accent rounded text-xs text-content-primary focus:outline-none flex-1 min-w-0"
            />
          ) : (
            <span className="truncate">{canvas.title}</span>
          )}
        </div>

        {/* Hover action buttons */}
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity">
          <button
            onClick={handleAddChild}
            title="Add sub-canvas"
            className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setContextMenuPos({ x: e.clientX, y: e.clientY });
            }}
            title="Options"
            className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface"
          >
            <MoreHorizontal className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Nested Indent Guide Lines */}
      {isExpanded && hasChildren && (
        <div className="flex flex-col space-y-0.5 mt-0.5 ml-3 pl-2 border-l border-line-subtle">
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

      {/* Floating Context Menu */}
      {contextMenuPos && (
        <TreeContextMenu
          position={contextMenuPos}
          onClose={() => setContextMenuPos(null)}
          onNewSubCanvas={() => openModal('quick-create', { type: 'canvas', canvasId: canvas.id })}
          onRename={() => setIsRenaming(true)}
          onDelete={() => setIsDeleteConfirmOpen(true)}
        />
      )}

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDelete}
        title={`Delete "${canvas.title}"?`}
        description="This will remove the canvas, its child workspaces, and any linked nodes."
        confirmLabel="Delete Canvas"
      />
    </div>
  );
};

export const WorkspaceTree: React.FC = () => {
  const allCanvases = useLiveQuery(() => db.canvases.toArray(), []) || [];
  const canvasIds = new Set(allCanvases.map((c) => c.id));
  const rootCanvases = allCanvases.filter((c) => c.parentId === null || !canvasIds.has(c.parentId));
  const openModal = useUIStore((s) => s.openModal);

  return (
    <div className="space-y-1">
      {rootCanvases.length === 0 ? (
        <div className="px-3 py-6 text-center text-xs text-content-muted">
          <p>No canvases created yet.</p>
          <button
            onClick={() => openModal('quick-create', { type: 'canvas' })}
            className="mt-2 text-accent hover:underline text-xs"
          >
            + Create First Canvas
          </button>
        </div>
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
