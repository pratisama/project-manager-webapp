import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { kanbanRepository } from '@/database/repositories/kanbanRepository';
import { useUIStore } from '@/stores/uiStore';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ConfirmDialog, PromptDialog } from '@/components/ui/confirm-dialog';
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
  const [isAddingColumnOpen, setIsAddingColumnOpen] = useState(false);
  const [pendingDeleteCardId, setPendingDeleteCardId] = useState<string | null>(null);
  const [pendingDeleteColumn, setPendingDeleteColumn] = useState<KanbanColumn | null>(null);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardContent, setNewCardContent] = useState('');

  // Dragging & always-on column snapping state
  const boardContainerRef = useRef<HTMLDivElement>(null);
  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [, setMeasuredTick] = useState(0);
  const [activeDraggingCardId, setActiveDraggingCardId] = useState<string | null>(null);
  const [hoveredColumnId, setHoveredColumnId] = useState<string | null>(null);
  const [snapPreview, setSnapPreview] = useState<{
    columnId: string;
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const dragStartRef = useRef<{
    cardId: string;
    cardWidth: number;
    cardHeight: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    currentX: number;
    currentY: number;
  } | null>(null);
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

  // Trigger one post-render measurement tick when cards change so actual DOM heights are reflected in column sizing
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setMeasuredTick((t) => t + 1);
    });
    return () => cancelAnimationFrame(raf);
  }, [cards.length, columns.length]);

  const getCardDimensions = useCallback((card: KanbanCard) => {
    const el = cardRefs.current[card.id];
    return {
      width: el?.offsetWidth || card.width || 250,
      height: el?.offsetHeight || card.height || 120,
    };
  }, []);

  // Compute hovered column and non-overlapping snap target in board coordinates
  const computeColumnSnap = useCallback(
    (cardId: string, boardX: number, boardY: number, cardWidth: number, cardHeight: number) => {
      const container = boardContainerRef.current;
      if (!container) return null;

      const containerRect = container.getBoundingClientRect();
      const cardCenterViewportX = containerRect.left - container.scrollLeft + boardX + cardWidth / 2;
      const cardTopViewportY = containerRect.top - container.scrollTop + boardY;

      let matchedCol: KanbanColumn | null = null;
      let matchedRect: DOMRect | null = null;

      for (const col of columns) {
        const el = columnRefs.current[col.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        // Match within column horizontal bounds (+12px half-gap tolerance) and above/inside lane
        if (
          cardCenterViewportX >= rect.left - 12 &&
          cardCenterViewportX <= rect.right + 12 &&
          cardTopViewportY >= rect.top - 40 &&
          cardTopViewportY <= rect.bottom + 40
        ) {
          matchedCol = col;
          matchedRect = rect;
          break;
        }
      }

      if (!matchedCol || !matchedRect) return null;

      const colContentLeft = matchedRect.left - containerRect.left + container.scrollLeft;
      const colContentTop = matchedRect.top - containerRect.top + container.scrollTop;
      const snapX = Math.round(colContentLeft + Math.max(0, (matchedRect.width - cardWidth) / 2));

      // Header + top padding offset inside column lane
      const laneTopY = Math.round(colContentTop + 56);
      const desiredY = Math.max(laneTopY, Math.round(boardY));
      const verticalGap = 12;

      // Sort sibling cards in target column by Y to find a non-overlapping slot near desiredY
      const siblings = cards
        .filter((c) => c.columnId === matchedCol!.id && c.id !== cardId)
        .map((c) => {
          const p = localCardPositions[c.id] || c.position || { x: snapX, y: laneTopY };
          const dims = getCardDimensions(c);
          return {
            y: Number.isFinite(p.y) ? p.y : laneTopY,
            h: dims.height,
          };
        })
        .sort((a, b) => a.y - b.y);

      const overlapsAny = (candidateY: number) =>
        siblings.some(
          (sib) =>
            candidateY < sib.y + sib.h + verticalGap &&
            candidateY + cardHeight + verticalGap > sib.y
        );

      let snapY = desiredY;
      if (overlapsAny(desiredY)) {
        const candidates: number[] = [];
        for (const sib of siblings) {
          const aboveY = sib.y - cardHeight - verticalGap;
          if (aboveY >= laneTopY) candidates.push(aboveY);
          candidates.push(sib.y + sib.h + verticalGap);
        }
        const validCandidates = candidates.filter((y) => y >= laneTopY && !overlapsAny(y));
        if (validCandidates.length > 0) {
          validCandidates.sort((a, b) => Math.abs(a - desiredY) - Math.abs(b - desiredY));
          snapY = validCandidates[0];
        } else if (siblings.length > 0) {
          const last = siblings[siblings.length - 1];
          snapY = Math.max(laneTopY, last.y + last.h + verticalGap);
        }
      }

      return {
        columnId: matchedCol.id,
        x: snapX,
        y: Math.round(snapY),
        width: cardWidth,
        height: cardHeight,
      };
    },
    [columns, cards, localCardPositions, getCardDimensions]
  );

  // Compute a non-overlapping slot at the bottom of a specific column
  const computeColumnBottomSlot = useCallback(
    (columnId: string, cardWidth: number, excludeCardId?: string) => {
      const container = boardContainerRef.current;
      const colEl = columnRefs.current[columnId];
      const colIndex = Math.max(0, columns.findIndex((c) => c.id === columnId));

      let snapX = colIndex * 314 + 44;
      let laneTopY = 80;

      if (container && colEl) {
        const containerRect = container.getBoundingClientRect();
        const colRect = colEl.getBoundingClientRect();
        const colContentLeft = colRect.left - containerRect.left + container.scrollLeft;
        const colContentTop = colRect.top - containerRect.top + container.scrollTop;
        snapX = Math.round(colContentLeft + Math.max(0, (colRect.width - cardWidth) / 2));
        laneTopY = Math.round(colContentTop + 56);
      }

      const verticalGap = 12;
      const siblings = cards.filter((c) => c.columnId === columnId && c.id !== excludeCardId);
      let nextY = laneTopY;
      for (const sib of siblings) {
        const p = localCardPositions[sib.id] || sib.position;
        if (!p || !Number.isFinite(p.y)) continue;
        const dims = getCardDimensions(sib);
        nextY = Math.max(nextY, Math.round(p.y + dims.height + verticalGap));
      }

      return { x: snapX, y: nextY };
    },
    [columns, cards, localCardPositions, getCardDimensions]
  );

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

  // Pointer drag handling for board-wide card positioning with always-on column snapping
  const handlePointerDownCard = (e: React.PointerEvent, card: KanbanCard) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('.no-card-drag')) return;
    e.stopPropagation();

    const rawPos = localCardPositions[card.id] || card.position || { x: 30, y: 80 };
    const origX = Number.isFinite(rawPos.x) ? rawPos.x : 30;
    const origY = Number.isFinite(rawPos.y) ? rawPos.y : 80;
    const { width: cardWidth, height: cardHeight } = getCardDimensions(card);

    dragStartRef.current = {
      cardId: card.id,
      cardWidth,
      cardHeight,
      startX: e.clientX,
      startY: e.clientY,
      origX,
      origY,
      currentX: origX,
      currentY: origY,
    };
    setActiveDraggingCardId(card.id);
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore if synthetic event
    }
  };

  const handlePointerMoveCard = (e: React.PointerEvent) => {
    const drag = dragStartRef.current;
    if (!drag) return;

    const deltaX = e.clientX - drag.startX;
    const deltaY = e.clientY - drag.startY;
    const nextX = Math.max(10, Math.round(drag.origX + deltaX));
    const nextY = Math.max(10, Math.round(drag.origY + deltaY));

    drag.currentX = nextX;
    drag.currentY = nextY;

    const cardId = drag.cardId;
    setLocalCardPositions((prev) => ({
      ...prev,
      [cardId]: { x: nextX, y: nextY },
    }));

    const snap = computeColumnSnap(cardId, nextX, nextY, drag.cardWidth, drag.cardHeight);
    if (snap) {
      setHoveredColumnId(snap.columnId);
      setSnapPreview(snap);
    } else {
      setHoveredColumnId(null);
      setSnapPreview(null);
    }
  };

  const handlePointerUpCard = async (e: React.PointerEvent) => {
    const drag = dragStartRef.current;
    if (!drag) return;

    const { cardId, cardWidth, cardHeight, currentX, currentY } = drag;
    dragStartRef.current = null;
    setActiveDraggingCardId(null);
    setHoveredColumnId(null);
    setSnapPreview(null);

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const snap = computeColumnSnap(cardId, currentX, currentY, cardWidth, cardHeight);
    const finalPos = snap ? { x: snap.x, y: snap.y } : { x: currentX, y: currentY };
    const existingCard = cards.find((c) => c.id === cardId);
    const nextColumnId = snap ? snap.columnId : existingCard?.columnId;

    setLocalCardPositions((prev) => ({
      ...prev,
      [cardId]: finalPos,
    }));

    await kanbanRepository.updateCard(cardId, {
      position: finalPos,
      ...(nextColumnId ? { columnId: nextColumnId } : {}),
      zIndex: (existingCard?.zIndex || 1) + 1,
    });
  };

  const handlePointerCancelCard = (e: React.PointerEvent) => {
    const drag = dragStartRef.current;
    if (!drag) return;

    const { cardId, origX, origY } = drag;
    dragStartRef.current = null;
    setActiveDraggingCardId(null);
    setHoveredColumnId(null);
    setSnapPreview(null);

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    setLocalCardPositions((prev) => ({
      ...prev,
      [cardId]: { x: origX, y: origY },
    }));
  };

  // Add column
  const handleAddColumn = async (title: string) => {
    await kanbanRepository.createColumn(board.id, title, 'amber');
  };

  // Create card
  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAddingCardColId || !newCardTitle.trim()) return;

    const cardWidth = 250;
    const position = computeColumnBottomSlot(isAddingCardColId, cardWidth);

    await kanbanRepository.createCard({
      boardId: board.id,
      columnId: isAddingCardColId,
      title: newCardTitle.trim(),
      content: newCardContent.trim() || undefined,
      position,
      width: cardWidth,
      height: 120,
    });

    setIsAddingCardColId(null);
    setNewCardTitle('');
    setNewCardContent('');
  };

  // Save edited card
  const handleSaveCardDetails = async () => {
    if (!editingCard) return;
    const originalCard = cards.find((c) => c.id === editingCard.id);
    const columnChanged = originalCard && originalCard.columnId !== editingCard.columnId;
    const nextPos = columnChanged
      ? computeColumnBottomSlot(
          editingCard.columnId,
          getCardDimensions(originalCard).width,
          editingCard.id
        )
      : undefined;

    await kanbanRepository.updateCard(editingCard.id, {
      title: editingCard.title.trim(),
      content: editingCard.content?.trim() || undefined,
      columnId: editingCard.columnId,
      ...(nextPos ? { position: nextPos } : {}),
    });
    setEditingCard(null);
  };

  const handleDeleteCard = async (cardId: string) => {
    await kanbanRepository.deleteCard(cardId);
    setEditingCard(null);
  };

  const handleDeleteColumn = async (col: KanbanColumn) => {
    await kanbanRepository.deleteColumn(col.id);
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
            onClick={() => setIsAddingColumnOpen(true)}
          >
            <span>Add Column</span>
          </Button>
        </div>
      </div>

      {/* Main Board Spatial Canvas Area */}
      <div ref={boardContainerRef} className="relative flex-1 overflow-auto canvas-grid-pattern p-6">
        {/* Fixed Column Visual Lanes */}
        <div className="flex gap-6 min-w-max pb-16">
          {columns.map((col) => {
            const colCards = cards.filter((c) => c.columnId === col.id);
            const isHovered = hoveredColumnId === col.id;

            // Dynamically extend column height so cards never overflow or cover the "Add a task" footer
            let maxCardBottom = 0;
            for (const c of colCards) {
              if (c.id === activeDraggingCardId && hoveredColumnId !== col.id) continue;
              const p = localCardPositions[c.id] || c.position;
              if (!p || !Number.isFinite(p.y)) continue;
              const dims = getCardDimensions(c);
              maxCardBottom = Math.max(maxCardBottom, p.y + dims.height);
            }
            if (snapPreview && snapPreview.columnId === col.id) {
              maxCardBottom = Math.max(maxCardBottom, snapPreview.y + snapPreview.height);
            }
            const columnTopOffset = 24; // p-6 container padding
            const bottomFooterReserve = 76;
            const dynamicMinHeight = Math.max(
              550,
              Math.ceil(maxCardBottom - columnTopOffset + bottomFooterReserve)
            );

            return (
              <div
                key={col.id}
                ref={(el) => {
                  columnRefs.current[col.id] = el;
                }}
                style={{ minHeight: `${dynamicMinHeight}px` }}
                className={cn(
                  'w-[290px] rounded-xl border p-3.5 flex flex-col shadow-subtle shrink-0 transition-colors duration-150',
                  isHovered
                    ? 'border-accent/70 bg-accent/5 ring-1 ring-accent/25'
                    : 'border-line-subtle bg-panel/70'
                )}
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
                      onClick={() => setPendingDeleteColumn(col)}
                      title="Delete Column"
                      className="p-1 rounded text-content-muted hover:text-red-500 hover:bg-surface"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Column Lane Placeholder Area */}
                <div
                  className={cn(
                    'flex-1 rounded-lg border border-dashed flex flex-col items-center justify-between p-2 transition-colors duration-150',
                    isHovered ? 'border-accent/60 bg-accent/5' : 'border-line-subtle/50'
                  )}
                >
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

        {/* Snap Destination Preview Ghost */}
        {snapPreview && (
          <div
            style={{
              transform: `translate(${snapPreview.x}px, ${snapPreview.y}px)`,
              width: `${snapPreview.width}px`,
              height: `${snapPreview.height}px`,
            }}
            className="pointer-events-none absolute top-0 left-0 rounded-xl border-2 border-dashed border-accent/60 bg-accent/10 z-20 transition-transform duration-100 ease-out"
          />
        )}

        {/* Freely Placed Spatial Cards (Board-Relative Coordinates) */}
        {cards.map((card) => {
          const pos = localCardPositions[card.id] || card.position;
          const isDragging = activeDraggingCardId === card.id;

          return (
            <div
              key={card.id}
              ref={(el) => {
                cardRefs.current[card.id] = el;
              }}
              style={{
                transform: `translate(${pos.x}px, ${pos.y}px)`,
                width: `${card.width}px`,
                zIndex: isDragging ? 50 : card.zIndex || 1,
              }}
              onPointerDown={(e) => handlePointerDownCard(e, card)}
              onPointerMove={handlePointerMoveCard}
              onPointerUp={handlePointerUpCard}
              onPointerCancel={handlePointerCancelCard}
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
                      const targetColId = e.target.value;
                      const dims = getCardDimensions(card);
                      const nextPos = computeColumnBottomSlot(targetColId, dims.width, card.id);
                      setLocalCardPositions((prev) => ({
                        ...prev,
                        [card.id]: nextPos,
                      }));
                      await kanbanRepository.updateCard(card.id, {
                        columnId: targetColId,
                        position: nextPos,
                      });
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
                onClick={() => setPendingDeleteCardId(editingCard.id)}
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

      {/* Add Column Dialog */}
      <PromptDialog
        isOpen={isAddingColumnOpen}
        onClose={() => setIsAddingColumnOpen(false)}
        onSubmit={handleAddColumn}
        title="Add Column"
        description="Create a new lane on this Kanban board."
        label="Column Title"
        placeholder="e.g. Review"
        defaultValue="Next Phase"
        submitLabel="Add Column"
      />

      {/* Confirm Delete Card */}
      <ConfirmDialog
        isOpen={!!pendingDeleteCardId}
        onClose={() => setPendingDeleteCardId(null)}
        onConfirm={() => (pendingDeleteCardId ? handleDeleteCard(pendingDeleteCardId) : undefined)}
        title="Delete Card"
        description="This card will be permanently removed from the board."
        confirmLabel="Delete Card"
      />

      {/* Confirm Delete Column */}
      <ConfirmDialog
        isOpen={!!pendingDeleteColumn}
        onClose={() => setPendingDeleteColumn(null)}
        onConfirm={() => (pendingDeleteColumn ? handleDeleteColumn(pendingDeleteColumn) : undefined)}
        title={`Delete "${pendingDeleteColumn?.title || 'Column'}"?`}
        description="This will remove the column and all cards assigned to it."
        confirmLabel="Delete Column"
      />
    </div>
  );
};
