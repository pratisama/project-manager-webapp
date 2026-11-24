import React, { useEffect, useRef } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export interface ContextMenuPosition {
  x: number;
  y: number;
}

interface TreeContextMenuProps {
  position: ContextMenuPosition;
  onClose: () => void;
  onNewSubCanvas: () => void;
  onRename: () => void;
  onDelete: () => void;
}

export const TreeContextMenu: React.FC<TreeContextMenuProps> = ({
  position,
  onClose,
  onNewSubCanvas,
  onRename,
  onDelete,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      style={{
        top: `${Math.min(position.y, window.innerHeight - 120)}px`,
        left: `${Math.min(position.x, window.innerWidth - 160)}px`,
      }}
      className="fixed z-50 min-w-[150px] rounded-md border border-line-strong bg-panel p-1 shadow-dropdown text-xs animate-fade-in select-none"
    >
      <button
        onClick={() => {
          onNewSubCanvas();
          onClose();
        }}
        className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded text-content-primary hover:bg-surface-hover text-left transition-colors"
      >
        <Plus className="h-3.5 w-3.5 text-content-muted" />
        <span>New Sub-Canvas</span>
      </button>

      <button
        onClick={() => {
          onRename();
          onClose();
        }}
        className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded text-content-primary hover:bg-surface-hover text-left transition-colors"
      >
        <Edit2 className="h-3.5 w-3.5 text-content-muted" />
        <span>Rename</span>
      </button>

      <div className="h-px bg-line-subtle my-1" />

      <button
        onClick={() => {
          onDelete();
          onClose();
        }}
        className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded text-red-600 dark:text-red-400 hover:bg-red-500/10 text-left transition-colors"
      >
        <Trash2 className="h-3.5 w-3.5 text-red-500" />
        <span>Delete</span>
      </button>
    </div>
  );
};
