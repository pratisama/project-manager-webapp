import React from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { taskRepository } from '@/database/repositories/taskRepository';
import { useUIStore } from '@/stores/uiStore';
import { CheckSquare, Square, Lock, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { EntityNodeData } from './ProjectNode';

export const TaskNode: React.FC<NodeProps> = ({ data, selected }) => {
  const nodeData = data as unknown as EntityNodeData;
  const selectEntity = useUIStore((s) => s.selectEntity);

  const task = useLiveQuery(
    () => (nodeData.entityId ? db.tasks.get(nodeData.entityId) : undefined),
    [nodeData.entityId]
  );

  const title = task?.title ?? nodeData.title ?? 'Untitled Task';
  const description = task?.description ?? nodeData.content;
  const status = task?.status ?? 'todo';
  const isDone = status === 'done';
  const priority = task?.priority ?? 'medium';

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.entityId) {
      await taskRepository.toggleStatus(nodeData.entityId);
    }
  };

  const handleOpenInspector = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.entityId) {
      selectEntity({ type: 'task', id: nodeData.entityId });
    }
  };

  return (
    <div
      onDoubleClick={handleOpenInspector}
      className={cn(
        'group relative flex flex-col justify-between h-full w-full rounded-xl border border-line-subtle bg-panel p-3.5 shadow-subtle transition-all select-none',
        selected && 'ring-2 ring-accent border-accent',
        nodeData.isLocked && 'border-amber-600/40'
      )}
    >
      <NodeResizer
        isVisible={selected && !nodeData.isLocked}
        minWidth={200}
        minHeight={95}
        lineClassName="border-accent"
        handleClassName="h-2 w-2 rounded bg-accent border-2 border-panel"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0 flex-1">
          <button
            onClick={handleToggle}
            title={isDone ? 'Mark as todo' : 'Mark as done'}
            className="nodrag mt-0.5 text-content-muted hover:text-accent transition-colors shrink-0"
          >
            {isDone ? (
              <CheckSquare className="h-4 w-4 text-emerald-500" />
            ) : (
              <Square className="h-4 w-4" />
            )}
          </button>
          <div className="flex flex-col min-w-0">
            <span
              className={cn(
                'text-xs font-semibold text-content-primary line-clamp-2 leading-tight tracking-tight',
                isDone && 'line-through text-content-muted'
              )}
            >
              {title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {nodeData.isLocked && (
            <span title="Locked position" className="text-amber-500 p-0.5">
              <Lock className="h-3 w-3" />
            </span>
          )}
          <button
            onClick={handleOpenInspector}
            title="Inspect task"
            className="nodrag p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {description && (
        <p className="text-[11px] text-content-secondary line-clamp-2 my-1.5 leading-relaxed">
          {description}
        </p>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-line-subtle/60 mt-auto text-[10px]">
        <span className="px-1.5 py-0.5 rounded bg-surface text-content-secondary capitalize">
          {status.replace('-', ' ')}
        </span>
        <span className="text-content-muted font-mono capitalize">{priority}</span>
      </div>
    </div>
  );
};
