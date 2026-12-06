import { db } from '../db';
import type { Canvas, CanvasNode, CanvasViewportRecord, KanbanBoard, KanbanColumn, KanbanCard } from '@/types/entities';

export interface CanvasSubtreeSnapshot {
  canvases: Canvas[];
  canvasNodes: CanvasNode[];
  referencingSubCanvasNodes: CanvasNode[];
  canvasViewports: CanvasViewportRecord[];
  kanbanBoards: KanbanBoard[];
  kanbanColumns: KanbanColumn[];
  kanbanCards: KanbanCard[];
}

export const canvasRepository = {
  async getAll(): Promise<Canvas[]> {
    return db.canvases.toArray();
  },

  async getRootCanvases(): Promise<Canvas[]> {
    return db.canvases.filter(c => c.parentId === null).toArray();
  },

  async getByParentId(parentId: string): Promise<Canvas[]> {
    return db.canvases.where('parentId').equals(parentId).toArray();
  },

  async getFavorites(): Promise<Canvas[]> {
    return db.canvases.filter(c => !!c.isFavorite).toArray();
  },

  async getById(id: string): Promise<Canvas | undefined> {
    return db.canvases.get(id);
  },

  async getBreadcrumbs(canvasId: string): Promise<Canvas[]> {
    const chain: Canvas[] = [];
    let currentId: string | null = canvasId;

    while (currentId) {
      const c: Canvas | undefined = await db.canvases.get(currentId);
      if (!c) break;
      chain.unshift(c);
      currentId = c.parentId;
    }

    return chain;
  },

  async create(data: Omit<Canvas, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Canvas> {
    const now = Date.now();
    const id = data.id || `canvas-${crypto.randomUUID()}`;
    const newCanvas: Canvas = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };

    await db.canvases.add(newCanvas);
    return newCanvas;
  },

  async update(id: string, updates: Partial<Omit<Canvas, 'id' | 'createdAt'>>): Promise<void> {
    await db.canvases.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  async toggleFavorite(id: string): Promise<boolean> {
    const canvas = await db.canvases.get(id);
    if (!canvas) return false;

    const isFavorite = !canvas.isFavorite;
    await db.canvases.update(id, {
      isFavorite,
      updatedAt: Date.now(),
    });

    return isFavorite;
  },

  async getSubtreeSnapshot(id: string): Promise<CanvasSubtreeSnapshot | null> {
    const root = await db.canvases.get(id);
    if (!root) return null;

    const allCanvases = await db.canvases.toArray();
    const idsToCollect = new Set<string>([id]);

    let addedMore = true;
    while (addedMore) {
      addedMore = false;
      for (const c of allCanvases) {
        if (c.parentId && idsToCollect.has(c.parentId) && !idsToCollect.has(c.id)) {
          idsToCollect.add(c.id);
          addedMore = true;
        }
      }
    }

    const canvases = allCanvases.filter((c) => idsToCollect.has(c.id));
    const allNodes = await db.canvasNodes.toArray();
    const canvasNodes = allNodes.filter((n) => idsToCollect.has(n.canvasId));
    const referencingSubCanvasNodes = allNodes.filter(
      (n) =>
        !idsToCollect.has(n.canvasId) &&
        n.nodeType === 'subCanvasNode' &&
        typeof n.visualData?.targetCanvasId === 'string' &&
        idsToCollect.has(n.visualData.targetCanvasId)
    );

    const idList = Array.from(idsToCollect);
    const canvasViewports = (await db.canvasViewports.bulkGet(idList)).filter(
      (v): v is CanvasViewportRecord => Boolean(v)
    );

    const allBoards = await db.kanbanBoards.toArray();
    const kanbanBoards = allBoards.filter((b) => idsToCollect.has(b.canvasId));
    const boardIds = new Set(kanbanBoards.map((b) => b.id));

    const allColumns = await db.kanbanColumns.toArray();
    const kanbanColumns = allColumns.filter((col) => boardIds.has(col.boardId));

    const allCards = await db.kanbanCards.toArray();
    const kanbanCards = allCards.filter((card) => boardIds.has(card.boardId));

    return {
      canvases,
      canvasNodes,
      referencingSubCanvasNodes,
      canvasViewports,
      kanbanBoards,
      kanbanColumns,
      kanbanCards,
    };
  },

  async deleteSubtree(
    id: string,
    options: { deleteReferencingSubCanvasNodes?: boolean } = {}
  ): Promise<CanvasSubtreeSnapshot | null> {
    const snapshot = await this.getSubtreeSnapshot(id);
    if (!snapshot) return null;

    await db.transaction(
      'rw',
      [
        db.canvases,
        db.canvasNodes,
        db.canvasViewports,
        db.kanbanBoards,
        db.kanbanColumns,
        db.kanbanCards,
      ],
      async () => {
        const canvasIds = snapshot.canvases.map((c) => c.id);
        const nodeIds = snapshot.canvasNodes.map((n) => n.id);
        const refNodeIds = options.deleteReferencingSubCanvasNodes
          ? snapshot.referencingSubCanvasNodes.map((n) => n.id)
          : [];
        const boardIds = snapshot.kanbanBoards.map((b) => b.id);
        const colIds = snapshot.kanbanColumns.map((c) => c.id);
        const cardIds = snapshot.kanbanCards.map((c) => c.id);

        if (canvasIds.length > 0) {
          await db.canvases.bulkDelete(canvasIds);
          await db.canvasViewports.bulkDelete(canvasIds);
        }
        if (nodeIds.length > 0 || refNodeIds.length > 0) {
          await db.canvasNodes.bulkDelete([...nodeIds, ...refNodeIds]);
        }
        if (boardIds.length > 0) await db.kanbanBoards.bulkDelete(boardIds);
        if (colIds.length > 0) await db.kanbanColumns.bulkDelete(colIds);
        if (cardIds.length > 0) await db.kanbanCards.bulkDelete(cardIds);
      }
    );

    return snapshot;
  },

  async restoreSubtree(
    snapshot: CanvasSubtreeSnapshot,
    options: { restoreReferencingSubCanvasNodes?: boolean } = {}
  ): Promise<void> {
    await db.transaction(
      'rw',
      [
        db.canvases,
        db.canvasNodes,
        db.canvasViewports,
        db.kanbanBoards,
        db.kanbanColumns,
        db.kanbanCards,
      ],
      async () => {
        if (snapshot.canvases.length > 0) {
          await db.canvases.bulkPut(snapshot.canvases);
        }
        if (snapshot.canvasViewports.length > 0) {
          await db.canvasViewports.bulkPut(snapshot.canvasViewports);
        }
        const nodesToRestore = options.restoreReferencingSubCanvasNodes
          ? [...snapshot.canvasNodes, ...snapshot.referencingSubCanvasNodes]
          : snapshot.canvasNodes;
        if (nodesToRestore.length > 0) {
          await db.canvasNodes.bulkPut(nodesToRestore);
        }
        if (snapshot.kanbanBoards.length > 0) {
          await db.kanbanBoards.bulkPut(snapshot.kanbanBoards);
        }
        if (snapshot.kanbanColumns.length > 0) {
          await db.kanbanColumns.bulkPut(snapshot.kanbanColumns);
        }
        if (snapshot.kanbanCards.length > 0) {
          await db.kanbanCards.bulkPut(snapshot.kanbanCards);
        }
      }
    );
  },

  async delete(id: string): Promise<CanvasSubtreeSnapshot | null> {
    return this.deleteSubtree(id, { deleteReferencingSubCanvasNodes: true });
  },
};
