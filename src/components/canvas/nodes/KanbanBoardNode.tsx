import React from 'react';
import { type NodeProps, NodeResizer } from '@xyflow/react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { LayoutGrid, Maximize2, Layers } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface KanbanBoardNodeData {
  title: string;
  boardId: string;
  isLocked?: boolean;
}

export const KanbanBoardNode: React.FC<NodeProps> = ({
  id: _id,
  data,
  selected,
}) => {
  const nodeData = data as unknown as KanbanBoardNodeData;
  const navigate = useNavigate();
  const { openTab, setActiveTab } = useUIStore();

  const board = useLiveQuery(
    () => (nodeData.boardId ? db.kanbanBoards.get(nodeData.boardId) : undefined),
    [nodeData.boardId]
  );
  const columns = useLiveQuery(
    () =>
      nodeData.boardId
        ? db.kanbanColumns.where('boardId').equals(nodeData.boardId).sortBy('order')
        : [],
    [nodeData.boardId]
  ) || [];
  const cards = useLiveQuery(
    () =>
      nodeData.boardId
        ? db.kanbanCards.where('boardId').equals(nodeData.boardId).toArray()
        : [],
    [nodeData.boardId]
  ) || [];

  const handleMaximise = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.boardId) {
      const boardTitle = board?.title || nodeData.title || 'Kanban Board';
      openTab({ id: nodeData.boardId, title: boardTitle });
      setActiveTab(nodeData.boardId);
      navigate(`/board/${nodeData.boardId}`);
    }
  };

  return (
    <div
      onDoubleClick={handleMaximise}
      className={cn(
        'group relative flex flex-col h-full w-full rounded-2xl border border-line-subtle bg-panel p-4 shadow-subtle select-none overflow-hidden',
        selected && 'ring-2 ring-accent border-accent'
      )}
    >
      <NodeResizer
        isVisible={selected && !nodeData.isLocked}
        minWidth={480}
        minHeight={260}
        lineClassName="border-accent"
        handleClassName="h-2.5 w-2.5 rounded bg-accent border-2 border-panel"
      />

      {/* Board Header (Matching maximising.png) */}
      <div className="flex items-center justify-between pb-3 border-b border-line-subtle gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-surface text-amber-500 border border-line-subtle">
            <LayoutGrid className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-content-primary tracking-tight">
              {board?.title || nodeData.title || 'Kanban Board'}
            </h3>
            <span className="text-[10px] text-content-muted font-mono">
              Embedded board preview &bull; {cards.length} cards
            </span>
          </div>
        </div>

        <button
          onClick={handleMaximise}
          title="Maximise to open full workspace"
          className="nodrag p-1.5 rounded-md text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Columns Preview Area */}
      <div className="flex-1 flex gap-3 py-3 overflow-x-auto no-scrollbar min-h-0">
        {columns.map((col) => {
          const colCards = cards.filter((c) => c.columnId === col.id);

          return (
            <div
              key={col.id}
              className="flex-1 min-w-[120px] rounded-lg bg-surface/40 border border-line-subtle/50 p-2 flex flex-col"
            >
              <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-line-subtle/40">
                <span className="text-[11px] font-medium text-content-secondary truncate">
                  {col.title}
                </span>
                <span className="text-[10px] font-mono text-content-muted">
                  {colCards.length}
                </span>
              </div>

              <div className="flex-1 space-y-1.5 overflow-y-auto no-scrollbar">
                {colCards.slice(0, 3).map((card) => (
                  <div
                    key={card.id}
                    className="p-1.5 rounded bg-panel border border-line-subtle text-[10px] text-content-primary truncate shadow-subtle"
                  >
                    {card.title}
                  </div>
                ))}
                {colCards.length > 3 && (
                  <span className="text-[9px] text-content-muted block text-center">
                    +{colCards.length - 3} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Maximise Call to Action (as in maximising.png) */}
      <div className="pt-2 border-t border-line-subtle/60 flex items-center justify-between">
        <span className="text-[10px] text-content-muted flex items-center gap-1 font-mono">
          <Layers className="h-3 w-3" />
          Interactive preview
        </span>
        <button
          onClick={handleMaximise}
          className="nodrag px-2.5 py-1 rounded bg-accent/10 hover:bg-accent/20 text-accent font-medium text-[11px] border border-accent/20 transition-colors flex items-center gap-1.5"
        >
          <Maximize2 className="h-3 w-3" />
          <span>Maximise to open full workspace</span>
        </button>
      </div>
    </div>
  );
};
