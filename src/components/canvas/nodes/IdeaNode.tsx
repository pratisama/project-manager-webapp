import React from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { Lightbulb, Lock, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { EntityNodeData } from './ProjectNode';

export const IdeaNode: React.FC<NodeProps> = ({ data, selected }) => {
  const nodeData = data as unknown as EntityNodeData;
  const selectEntity = useUIStore((s) => s.selectEntity);

  const idea = useLiveQuery(
    () => (nodeData.entityId ? db.ideas.get(nodeData.entityId) : undefined),
    [nodeData.entityId]
  );

  const title = idea?.title ?? nodeData.title ?? 'Untitled Idea';
  const description = idea?.description ?? nodeData.content;
  const tags = idea?.tags ?? [];

  const handleOpenInspector = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.entityId) {
      selectEntity({ type: 'idea', id: nodeData.entityId });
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
        minHeight={100}
        lineClassName="border-accent"
        handleClassName="h-2 w-2 rounded bg-accent border-2 border-panel"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="p-1.5 rounded-md bg-surface text-amber-500 shrink-0 border border-line-subtle">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-content-primary truncate tracking-tight">
              {title}
            </span>
            <span className="text-[10px] text-content-muted font-mono">Idea</span>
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
            title="Inspect idea"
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

      <div className="flex items-center gap-1 flex-wrap pt-2 border-t border-line-subtle/60 mt-auto">
        {tags.length > 0 ? (
          tags.slice(0, 3).map((tag) => (
            <span key={tag} className="px-1.5 py-0.5 rounded bg-surface text-[10px] text-content-secondary">
              {tag}
            </span>
          ))
        ) : (
          <span className="text-[10px] text-content-muted font-mono">Concept</span>
        )}
      </div>
    </div>
  );
};
