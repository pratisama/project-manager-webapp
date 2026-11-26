import { db } from '../db';
import type { KanbanBoard, KanbanColumn, KanbanCard } from '@/types/kanban';

export const kanbanRepository = {
  // --- Boards ---
  async getBoard(boardId: string): Promise<KanbanBoard | undefined> {
    return db.kanbanBoards.get(boardId);
  },

  async getBoardsByCanvasId(canvasId: string): Promise<KanbanBoard[]> {
    return db.kanbanBoards.where('canvasId').equals(canvasId).toArray();
  },

  async createBoard(data: { canvasId: string; title: string; description?: string }): Promise<KanbanBoard> {
    const now = Date.now();
    const id = `board-${crypto.randomUUID()}`;
    const newBoard: KanbanBoard = {
      id,
      canvasId: data.canvasId,
      title: data.title,
      description: data.description,
      createdAt: now,
      updatedAt: now,
    };
    await db.kanbanBoards.add(newBoard);

    // Create default columns
    const defaultCols: Array<Omit<KanbanColumn, 'id'>> = [
      { boardId: id, title: 'Backlog', order: 0, color: 'slate' },
      { boardId: id, title: 'To Do', order: 1, color: 'amber' },
      { boardId: id, title: 'Doing', order: 2, color: 'blue' },
      { boardId: id, title: 'Done', order: 3, color: 'emerald' },
    ];

    for (const col of defaultCols) {
      await db.kanbanColumns.add({
        ...col,
        id: `col-${crypto.randomUUID()}`,
      });
    }

    return newBoard;
  },

  async deleteBoard(boardId: string): Promise<void> {
    await db.transaction('rw', [db.kanbanBoards, db.kanbanColumns, db.kanbanCards], async () => {
      await db.kanbanBoards.delete(boardId);
      await db.kanbanColumns.where('boardId').equals(boardId).delete();
      await db.kanbanCards.where('boardId').equals(boardId).delete();
    });
  },

  // --- Columns ---
  async getColumns(boardId: string): Promise<KanbanColumn[]> {
    const cols = await db.kanbanColumns.where('boardId').equals(boardId).toArray();
    return cols.sort((a, b) => a.order - b.order);
  },

  async createColumn(boardId: string, title: string, color?: string): Promise<KanbanColumn> {
    const existing = await this.getColumns(boardId);
    const order = existing.length;
    const newCol: KanbanColumn = {
      id: `col-${crypto.randomUUID()}`,
      boardId,
      title,
      order,
      color: color || 'amber',
    };
    await db.kanbanColumns.add(newCol);
    return newCol;
  },

  async updateColumn(columnId: string, updates: Partial<KanbanColumn>): Promise<void> {
    await db.kanbanColumns.update(columnId, updates);
  },

  async deleteColumn(columnId: string): Promise<void> {
    await db.transaction('rw', [db.kanbanColumns, db.kanbanCards], async () => {
      await db.kanbanColumns.delete(columnId);
      // Delete cards belonging to this column
      await db.kanbanCards.where('columnId').equals(columnId).delete();
    });
  },

  async reorderColumns(_boardId: string, columnIdsInOrder: string[]): Promise<void> {
    await db.transaction('rw', db.kanbanColumns, async () => {
      for (let i = 0; i < columnIdsInOrder.length; i++) {
        await db.kanbanColumns.update(columnIdsInOrder[i], { order: i });
      }
    });
  },

  // --- Cards ---
  async getCards(boardId: string): Promise<KanbanCard[]> {
    const cards = await db.kanbanCards.where('boardId').equals(boardId).toArray();
    return cards.sort((a, b) => a.zIndex - b.zIndex);
  },

  async createCard(data: {
    boardId: string;
    columnId: string;
    title: string;
    content?: string;
    position: { x: number; y: number };
    width?: number;
    height?: number;
    color?: string;
    tags?: string[];
  }): Promise<KanbanCard> {
    const now = Date.now();
    const id = `card-${crypto.randomUUID()}`;
    const newCard: KanbanCard = {
      id,
      boardId: data.boardId,
      columnId: data.columnId,
      title: data.title,
      content: data.content,
      position: data.position,
      width: data.width || 260,
      height: data.height || 100,
      zIndex: 1,
      color: data.color,
      tags: data.tags,
      createdAt: now,
      updatedAt: now,
    };
    await db.kanbanCards.add(newCard);
    return newCard;
  },

  async updateCard(cardId: string, updates: Partial<KanbanCard>): Promise<void> {
    await db.kanbanCards.update(cardId, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  async batchUpdateCardPositions(
    updates: Array<{
      id: string;
      position: { x: number; y: number };
      width?: number;
      height?: number;
      zIndex?: number;
    }>
  ): Promise<void> {
    const now = Date.now();
    await db.transaction('rw', db.kanbanCards, async () => {
      for (const item of updates) {
        const patch: {
          position: { x: number; y: number };
          updatedAt: number;
          width?: number;
          height?: number;
          zIndex?: number;
        } = {
          position: item.position,
          updatedAt: now,
        };
        if (item.width !== undefined) patch.width = item.width;
        if (item.height !== undefined) patch.height = item.height;
        if (item.zIndex !== undefined) patch.zIndex = item.zIndex;
        await db.kanbanCards.update(item.id, patch);
      }
    });
  },

  async moveCardToColumn(cardId: string, columnId: string): Promise<void> {
    await db.kanbanCards.update(cardId, {
      columnId,
      updatedAt: Date.now(),
    });
  },

  async deleteCard(cardId: string): Promise<void> {
    await db.kanbanCards.delete(cardId);
  },
};
