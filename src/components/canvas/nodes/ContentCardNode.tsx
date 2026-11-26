import React from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { Badge } from '@/components/ui/badge';
import { FileText, Lock } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ContentCardNodeData {
  title: string;
  content?: string;
  tags?: string[];
  color?: string;
  isLocked?: boolean;
}

export const ContentCardNode: React.FC<NodeProps> = ({
  id: _id,
  data,
  selected,
}) => {
  const nodeData = data as unknown as ContentCardNodeData;

  return (
    <div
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

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-3.5 w-3.5 text-accent shrink-0" />
            <h4 className="text-xs font-semibold text-content-primary truncate">
              {nodeData.title || 'Untitled Card'}
            </h4>
          </div>
          {nodeData.isLocked && <Lock className="h-3 w-3 text-amber-500 shrink-0" />}
        </div>

        {nodeData.content && (
          <p className="text-xs text-content-secondary line-clamp-3 leading-relaxed">
            {nodeData.content}
          </p>
        )}
      </div>

      {nodeData.tags && nodeData.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-line-subtle/50">
          {nodeData.tags.map((tag, idx) => (
            <Badge key={idx} variant="default" size="sm">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};
