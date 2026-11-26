import React from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { Layers } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface GroupFrameNodeData {
  title?: string;
  color?: string;
  isLocked?: boolean;
}

export const GroupFrameNode: React.FC<NodeProps> = ({
  id: _id,
  data,
  selected,
}) => {
  const nodeData = data as unknown as GroupFrameNodeData;

  return (
    <div
      className={cn(
        'relative h-full w-full rounded-2xl border-2 border-dashed border-line-strong/60 bg-surface/20 p-3 transition-colors',
        selected && 'border-accent ring-1 ring-accent'
      )}
    >
      <NodeResizer
        isVisible={selected && !nodeData.isLocked}
        minWidth={300}
        minHeight={200}
        lineClassName="border-accent"
        handleClassName="h-2 w-2 rounded bg-accent border-2 border-panel"
      />

      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-panel border border-line-subtle text-content-secondary text-[11px] font-medium w-fit pointer-events-none select-none">
        <Layers className="h-3 w-3 text-accent" />
        <span>{nodeData.title || 'Group Frame'}</span>
      </div>
    </div>
  );
};
