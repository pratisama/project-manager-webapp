import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { kanbanRepository } from '@/database/repositories/kanbanRepository';
import { useUIStore } from '@/stores/uiStore';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { KanbanCard, KanbanColumn } from '@/types/kanban';
import {
  Plus,
  ArrowLeft,
  MoreHorizontal,
  Move,
  Trash2,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const KanbanWorkspaceView: React.FC = () => {
  const { boardId } = useParams<{ boardId: string }>();
  const navigate = useNavigate();
  const { openTab, setActiveTab } = useUIStore();

  const board = useLiveQuery(() => (boardId ? db.kanbanBoards.get(boardId) : undefined), [boardId]);
  const parentCanvas = useLiveQuery(
    () => (board?.canvasId ? db.canvases.get(board.canvasId) : undefined),
    [board?.canvasId]
  );
  const columns = useLiveQuery(
    () => (boardId ? kanbanRepository.getColumns(boardId) : []),
    [boardId]
  ) || [];
  const cards = useLiveQuery(
    () => (boardId ? kanbanRepository.getCards(boardId) : []),
    [boardId]
  ) || [];

  // Active modal states
  const [editingCard, setEditingCard] = useState<KanbanCard | null>(null);
  const [isAddingCardColId, setIsAddingCardColId] = useState<string | null>(null);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardContent, setNewCardContent] = useState('');

  // Dragging state for freeform card movement
  const [activeDraggingCardId, setActiveDraggingCardId] = useState<string | null>(null);
  const dragStartRef = useRef<{ cardId: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [localCardPositions, setLocalCardPositions] = useState<Record<string, { x: number; y: number }>>({});

  // Sync tab state
  useEffect(() => {
    if (board) {
      openTab({ id: board.id, title: board.title });
      setActiveTab(board.id);
    }
  }, [board?.id, board?.title, openTab, setActiveTab]);

  // Keep local positions in sync with database cards
  useEffect(() => {
    const posMap: Record<string, { x: number; y: number }> = {};
    cards.forEach((c) => {
      posMap[c.id] = { ...c.position };
    });
    setLocalCardPositions(posMap);
  }, [cards]);

  if (!board) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-content-muted">
        <h3 className="text-sm font-semibold text-content-primary mb-1">Kanban Board Not Found</h3>
        <p className="text-xs mb-4">This board does not exist or was deleted.</p>
        <Button variant="outline" size="sm" onClick={() => navigate('/')}>
          Return to Dashboard
        </Button>
      </div>
    );
  }

  // Pointer drag handling for board-wide freeform card positioning
  const handlePointerDownCard = (e: React.PointerEvent, card: KanbanCard) => {
    if ((e.target as HTMLElement).closest('.no-card-drag')) return;
    e.stopPropagation();

    const currentPos = localCardPositions[card.id] || card.position;
    dragStartRef.current = {
      cardId: card.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: currentPos.x,
      origY: currentPos.y,
    };
    setActiveDraggingCardId(card.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMoveCard = (e: React.PointerEvent) => {
    if (!dragStartRef.current || !activeDraggingCardId) return;
    const deltaX = e.clientX - dragStartRef.current.startX;
    const deltaY = e.clientY - dragStartRef.current.startY;

    setLocalCardPositions((prev) => ({
      ...prev,
      [activeDraggingCardId]: {
        x: Math.max(10, Math.round(dragStartRef.current!.origX + deltaX)),
        y: Math.max(10, Math.round(dragStartRef.current!.origY + deltaY)),
      },
    }));
  };

  const handlePointerUpCard = async (e: React.PointerEvent) => {
    if (!dragStartRef.current || !activeDraggingCardId) return;
    const cardId = activeDraggingCardId;
    const finalPos = localCardPositions[cardId];

    dragStartRef.current = null;
    setActiveDraggingCardId(null);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (finalPos) {
      await kanbanRepository.updateCard(cardId, {
        position: finalPos,
        zIndex: (cards.find((c) => c.id === cardId)?.zIndex || 1) + 1,
      });
    }
  };

  // Add column
  const handleAddColumn = async () => {
    const title = prompt('Enter new column title:', 'Next Phase');
    if (title && title.trim()) {
      await kanbanRepository.createColumn(board.id, title.trim(), 'amber');
    }
  };

  // Create card
  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAddingCardColId || !newCardTitle.trim()) return;

    // Calculate initial position based on column order
    const colIndex = columns.findIndex((c) => c.id === isAddingCardColId);
    const colOffset = Math.max(0, colIndex) * 310 + 30;
    const existingInCol = cards.filter((c) => c.columnId === isAddingCardColId);
    const yOffset = 80 + existingInCol.length * 110;

    await kanbanRepository.createCard({
      boardId: board.id,
      columnId: isAddingCardColId,
      title: newCardTitle.trim(),
      content: newCardContent.trim() || undefined,
      position: { x: colOffset, y: yOffset },
      width: 270,
      height: 95,
    });

    setIsAddingCardColId(null);
    setNewCardTitle('');
    setNewCardContent('');
  };

  // Save edited card
  const handleSaveCardDetails = async () => {
    if (!editingCard) return;
    await kanbanRepository.updateCard(editingCard.id, {
      title: editingCard.title.trim(),
      content: editingCard.content?.trim() || undefined,
      columnId: editingCard.columnId,
    });
    setEditingCard(null);
  };

  const handleDeleteCard = async (cardId: string) => {
    if (confirm('Delete this card?')) {
      await kanbanRepository.deleteCard(cardId);
      setEditingCard(null);
    }
  };

  const handleDeleteColumn = async (col: KanbanColumn) => {
    if (confirm(`Delete column "${col.title}" and its cards?`)) {
      await kanbanRepository.deleteColumn(col.id);
    }
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-base select-none overflow-hidden animate-fade-in">
      {/* Top Header */}
      <div className="flex items-center justify-between h-12 px-5 border-b border-line-subtle bg-panel shrink-0 z-30">
        <div className="flex items-center gap-3">
          {parentCanvas && (
            <Link
              to={`/canvas/${parentCanvas.id}`}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-xs text-content-secondary hover:text-content-primary hover:bg-surface transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{parentCanvas.title}</span>
            </Link>
          )}

          <div className="h-4 w-px bg-line-subtle" />

          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-content-primary tracking-tight">
              {board.title}
            </h1>
            <Badge variant="primary" size="sm">
              Spatial Kanban
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="default"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={handleAddColumn}
          >
            <span>Add Column</span>
          </Button>
        </div>
      </div>

      {/* Main Board Spatial Canvas Area */}
      <div className="relative flex-1 overflow-auto canvas-grid-pattern p-6">
        {/* Fixed Column Visual Lanes */}
        <div className="flex gap-6 min-w-max pb-16">
          {columns.map((col) => {
            const colCards = cards.filter((c) => c.columnId === col.id);

            return (
              <div
                key={col.id}
                className="w-[290px] rounded-xl border border-line-subtle bg-panel/70 p-3.5 flex flex-col min-h-[550px] shadow-subtle shrink-0"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-line-subtle">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                    <h3 className="text-xs font-semibold text-content-primary truncate">
                      {col.title}
                    </h3>
                    <span className="text-[10px] font-mono text-content-muted bg-surface px-1.5 py-0.2 rounded">
                      {colCards.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setIsAddingCardColId(col.id)}
                      title="Add card"
                      className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteColumn(col)}
                      title="Delete Column"
                      className="p-1 rounded text-content-muted hover:text-red-500 hover:bg-surface"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Column Lane Placeholder Area */}
                <div className="flex-1 rounded-lg border border-dashed border-line-subtle/50 flex flex-col items-center justify-between p-2">
                  <span className="text-[10px] text-content-muted pt-2 font-mono">
                    Lane &bull; {col.title}
                  </span>

                  <button
                    onClick={() => setIsAddingCardColId(col.id)}
                    className="w-full py-1.5 rounded-lg border border-line-subtle/80 bg-surface/50 hover:bg-surface text-content-muted hover:text-content-primary text-xs font-medium flex items-center justify-center gap-1.5 transition-colors mt-auto"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add a task</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Freely Placed Spatial Cards (Board-Relative Coordinates) */}
        {cards.map((card) => {
          const pos = localCardPositions[card.id] || card.position;
          const isDragging = activeDraggingCardId === card.id;

          return (
            <div
              key={card.id}
              style={{
                transform: `translate(${pos.x}px, ${pos.y}px)`,
                width: `${card.width}px`,
                zIndex: isDragging ? 50 : card.zIndex || 1,
              }}
              onPointerDown={(e) => handlePointerDownCard(e, card)}
              onPointerMove={handlePointerMoveCard}
              onPointerUp={handlePointerUpCard}
              className={cn(
                'absolute top-0 left-0 rounded-xl border border-line-subtle bg-panel p-3 shadow-subtle cursor-grab transition-shadow select-none group',
                isDragging && 'cursor-grabbing shadow-dropdown ring-2 ring-accent border-accent'
              )}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-1.5 mb-1.5">
                <span className="text-xs font-semibold text-content-primary leading-tight line-clamp-2">
                  {card.title}
                </span>

                <div className="no-card-drag flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditingCard(card)}
                    title="Edit card"
                    className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface-hover"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Card Content Description */}
              {card.content && (
                <p className="text-[11px] text-content-secondary line-clamp-2 mb-2 leading-relaxed">
                  {card.content}
                </p>
              )}

              {/* Card Footer: Logical Column Badge & Drag Grip */}
              <div className="flex items-center justify-between pt-1.5 border-t border-line-subtle/60 text-[10px]">
                <div className="no-card-drag flex items-center gap-1">
                  <select
                    value={card.columnId}
                    onChange={async (e) => {
                      await kanbanRepository.moveCardToColumn(card.id, e.target.value);
                    }}
                    className="h-5 px-1 bg-surface border border-line-subtle rounded text-[10px] text-content-secondary focus:outline-none"
                    title="Change Column Status"
                  >
                    {columns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 text-content-muted" title="Drag to position freely on board">
                  <Move className="h-3 w-3" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Card Modal */}
      <Dialog
        isOpen={!!isAddingCardColId}
        onClose={() => setIsAddingCardColId(null)}
        title="Add Card"
        description="Creates a freely draggable card assigned to this column."
      >
        <form onSubmit={handleCreateCard} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-content-secondary mb-1">Title *</label>
            <Input
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="e.g. Implement schema migration"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-content-secondary mb-1">Description</label>
            <Textarea
              value={newCardContent}
              onChange={(e) => setNewCardContent(e.target.value)}
              placeholder="Add details, notes or steps..."
              rows={3}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-line-subtle">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsAddingCardColId(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create Card
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Edit Card Details Modal */}
      {editingCard && (
        <Dialog
          isOpen={!!editingCard}
          onClose={() => setEditingCard(null)}
          title="Edit Card"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-content-secondary mb-1">Title</label>
              <Input
                value={editingCard.title}
                onChange={(e) => setEditingCard({ ...editingCard, title: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-content-secondary mb-1">Logical Column</label>
              <select
                value={editingCard.columnId}
                onChange={(e) => setEditingCard({ ...editingCard, columnId: e.target.value })}
                className="flex h-8 w-full rounded-md border border-line-subtle bg-surface px-2.5 py-1 text-xs text-content-primary focus:outline-none"
              >
                {columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-content-secondary mb-1">Description</label>
              <Textarea
                value={editingCard.content || ''}
                onChange={(e) => setEditingCard({ ...editingCard, content: e.target.value })}
                rows={4}
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-line-subtle">
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Trash2 className="h-3 w-3" />}
                onClick={() => handleDeleteCard(editingCard.id)}
              >
                Delete
              </Button>

              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setEditingCard(null)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={handleSaveCardDetails}>
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};
