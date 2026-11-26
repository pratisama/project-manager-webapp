import React, { useState, useRef, useEffect } from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { canvasNodeRepository } from '@/database/repositories/canvasNodeRepository';
import { Lock, Edit3 } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface TextNoteNodeData {
  title?: string;
  content?: string;
  color?: string;
  isLocked?: boolean;
}

export const TextNoteNode: React.FC<NodeProps> = ({
  id,
  data,
  selected,
}) => {
  const nodeData = data as unknown as TextNoteNodeData;
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(nodeData.title || '');
  const [content, setContent] = useState(nodeData.content || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTitle(nodeData.title || '');
    setContent(nodeData.content || '');
  }, [nodeData.title, nodeData.content]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const handleSave = async () => {
    setIsEditing(false);
    await canvasNodeRepository.update(id, {
      visualData: {
        ...nodeData,
        title: title.trim(),
        content: content.trim(),
      },
    });
  };

  return (
    <div
      onDoubleClick={() => !nodeData.isLocked && setIsEditing(true)}
      className={cn(
        'group relative flex flex-col h-full w-full rounded-xl border border-line-subtle bg-panel p-3.5 shadow-subtle transition-all select-none',
        selected && 'ring-2 ring-accent border-accent',
        nodeData.isLocked && 'border-amber-600/40'
      )}
    >
      <NodeResizer
        isVisible={selected && !nodeData.isLocked}
        minWidth={180}
        minHeight={100}
        lineClassName="border-accent"
        handleClassName="h-2 w-2 rounded bg-accent border-2 border-panel"
      />

      {/* Header */}
      <div className="flex items-center justify-between pb-1.5 border-b border-line-subtle/60 gap-2 shrink-0">
        {isEditing ? (
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note Title..."
            className="nodrag nopan w-full bg-transparent text-xs font-semibold text-content-primary focus:outline-none"
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') textareaRef.current?.focus();
            }}
          />
        ) : (
          <span className="text-xs font-semibold text-content-primary truncate">
            {title || 'Quick Note'}
          </span>
        )}

        <div className="flex items-center gap-1 shrink-0">
          {nodeData.isLocked ? (
            <span title="Locked" className="text-amber-500">
              <Lock className="h-3 w-3" />
            </span>
          ) : (
            <button
              onClick={() => setIsEditing(!isEditing)}
              title={isEditing ? 'Save note' : 'Edit note'}
              className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
            >
              <Edit3 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Content Body */}
      <div className="flex-1 min-h-0 pt-2 overflow-y-auto">
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleSave}
            placeholder="Write your thoughts..."
            rows={4}
            className="nodrag nopan w-full h-full resize-none bg-transparent text-xs text-content-secondary leading-relaxed focus:outline-none"
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Escape') handleSave();
            }}
          />
        ) : (
          <p className="text-xs text-content-secondary whitespace-pre-wrap leading-relaxed">
            {content || <span className="italic text-content-muted">Double click to add notes...</span>}
          </p>
        )}
      </div>
    </div>
  );
};
