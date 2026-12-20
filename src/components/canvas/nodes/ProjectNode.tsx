import React from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { FolderKanban, Lock, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface EntityNodeData {
  title?: string;
  content?: string;
  entityId?: string | null;
  isLocked?: boolean;
}

const STATUS_BADGE: Record<string, string> = {
  planning: 'bg-surface text-content-secondary',
  active: 'bg-emerald-500/15 text-emerald-500',
  paused: 'bg-amber-500/15 text-amber-500',
  completed: 'bg-blue-500/15 text-blue-500',
  archived: 'bg-surface text-content-muted',
};

export const ProjectNode: React.FC<NodeProps> = ({ data, selected }) => {
  const nodeData = data as unknown as EntityNodeData;
  const selectEntity = useUIStore((s) => s.selectEntity);

  const project = useLiveQuery(
    () => (nodeData.entityId ? db.projects.get(nodeData.entityId) : undefined),
    [nodeData.entityId]
  );

  const title = project?.title ?? nodeData.title ?? 'Untitled Project';
  const description = project?.description ?? nodeData.content;
  const status = project?.status ?? 'planning';
  const priority = project?.priority ?? 'medium';

  const handleOpenInspector = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.entityId) {
      selectEntity({ type: 'project', id: nodeData.entityId });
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
        minWidth={220}
        minHeight={110}
        lineClassName="border-accent"
        handleClassName="h-2 w-2 rounded bg-accent border-2 border-panel"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="p-1.5 rounded-md bg-surface text-accent shrink-0 border border-line-subtle">
            <FolderKanban className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-content-primary truncate tracking-tight">
              {title}
            </span>
            <span className="text-[10px] text-content-muted font-mono">Project</span>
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
            title="Inspect project"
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
        <span className={cn('px-1.5 py-0.5 rounded font-medium capitalize', STATUS_BADGE[status] || STATUS_BADGE.planning)}>
          {status}
        </span>
        <span className="text-content-muted font-mono capitalize">{priority}</span>
      </div>
    </div>
  );
};
