import React from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { Folder, ExternalLink, Lock } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SubCanvasNodeData {
  title: string;
  content?: string;
  color?: string;
  childCount?: number;
  targetCanvasId: string;
  isLocked?: boolean;
}

export const SubCanvasNode: React.FC<NodeProps> = ({
  id: _id,
  data,
  selected,
}) => {
  const nodeData = data as unknown as SubCanvasNodeData;
  const navigate = useNavigate();
  const { openTab, setActiveTab } = useUIStore();

  const liveSubItemCount = useLiveQuery(async () => {
    if (!nodeData.targetCanvasId) return undefined;
    const [nodesCount, childCanvasCount] = await Promise.all([
      db.canvasNodes.where('canvasId').equals(nodeData.targetCanvasId).count(),
      db.canvases.where('parentId').equals(nodeData.targetCanvasId).count(),
    ]);
    return Math.max(nodesCount, childCanvasCount);
  }, [nodeData.targetCanvasId]);

  const displayCount = liveSubItemCount ?? nodeData.childCount;

  const handleOpenWorkspace = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.targetCanvasId) {
      openTab({ id: nodeData.targetCanvasId, title: nodeData.title });
      setActiveTab(nodeData.targetCanvasId);
      navigate(`/canvas/${nodeData.targetCanvasId}`);
    }
  };

  return (
    <div
      onDoubleClick={handleOpenWorkspace}
      className={cn(
        'group relative flex flex-col justify-between h-full w-full rounded-xl border border-line-subtle bg-panel p-3.5 shadow-subtle transition-all select-none',
        selected && 'ring-2 ring-accent border-accent',
        nodeData.isLocked && 'border-amber-600/40'
      )}
    >
      <NodeResizer
        isVisible={selected && !nodeData.isLocked}
        minWidth={200}
        minHeight={90}
        lineClassName="border-accent"
        handleClassName="h-2 w-2 rounded bg-accent border-2 border-panel"
      />

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="p-1.5 rounded-md bg-surface text-amber-500 shrink-0 border border-line-subtle">
            <Folder className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-content-primary truncate tracking-tight">
              {nodeData.title}
            </span>
            <span className="text-[10px] text-content-muted font-mono">
              Nested Canvas
            </span>
          </div>
        </div>

        {/* Lock indicator or Open icon */}
        <div className="flex items-center gap-1 shrink-0">
          {nodeData.isLocked && (
            <span title="Locked position" className="text-amber-500 p-0.5">
              <Lock className="h-3 w-3" />
            </span>
          )}
          <button
            onClick={handleOpenWorkspace}
            title="Open as Tab"
            className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Body / Description */}
      {nodeData.content && (
        <p className="text-[11px] text-content-secondary line-clamp-2 my-1 leading-relaxed">
          {nodeData.content}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-line-subtle/60 mt-auto">
        <span className="text-[10px] text-content-muted font-mono">
          {displayCount !== undefined
            ? `${displayCount} ${displayCount === 1 ? 'sub-item' : 'sub-items'}`
            : 'Workspace'}
        </span>
        <button
          onClick={handleOpenWorkspace}
          className="nodrag text-[10px] font-medium text-accent hover:underline flex items-center gap-1"
        >
          <span>Open tab</span>
          <span aria-hidden="true">&rarr;</span>
        </button>
      </div>
    </div>
  );
};
