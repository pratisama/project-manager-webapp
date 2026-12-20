import React from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { Bookmark, ExternalLink, Lock, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { EntityNodeData } from './ProjectNode';

export const ResourceNode: React.FC<NodeProps> = ({ data, selected }) => {
  const nodeData = data as unknown as EntityNodeData;
  const selectEntity = useUIStore((s) => s.selectEntity);

  const resource = useLiveQuery(
    () => (nodeData.entityId ? db.resources.get(nodeData.entityId) : undefined),
    [nodeData.entityId]
  );

  const title = resource?.title ?? nodeData.title ?? 'Untitled Resource';
  const description = resource?.description ?? nodeData.content;
  const resourceType = resource?.type ?? 'link';
  const url = resource?.url;

  const handleOpenInspector = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.entityId) {
      selectEntity({ type: 'resource', id: nodeData.entityId });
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
          <div className="p-1.5 rounded-md bg-surface text-blue-500 shrink-0 border border-line-subtle">
            <Bookmark className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-content-primary truncate tracking-tight">
              {title}
            </span>
            <span className="text-[10px] text-content-muted font-mono capitalize">{resourceType}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {nodeData.isLocked && (
            <span title="Locked position" className="text-amber-500 p-0.5">
              <Lock className="h-3 w-3" />
            </span>
          )}
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              title="Open resource URL"
              className="nodrag p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            onClick={handleOpenInspector}
            title="Inspect resource"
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
        <span className="text-content-muted truncate max-w-[190px]">
          {url ? url : 'Reference item'}
        </span>
      </div>
    </div>
  );
};
