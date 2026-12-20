import { db } from '../db';
import type {
  Canvas,
  CanvasNode,
  CanvasViewportRecord,
  KanbanBoard,
  KanbanColumn,
  KanbanCard,
  Project,
  Task,
  Idea,
  Note,
  Resource,
} from '@/types/entities';

export interface CanvasSubtreeSnapshot {
  rootId: string;
  canvases: Canvas[];
  canvasNodes: CanvasNode[];
  referencingSubCanvasNodes: CanvasNode[];
  canvasViewports: CanvasViewportRecord[];
  kanbanBoards: KanbanBoard[];
  kanbanColumns: KanbanColumn[];
  kanbanCards: KanbanCard[];
  projects: Project[];
  tasks: Task[];
  ideas: Idea[];
  notes: Note[];
  resources: Resource[];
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
    const now = Date.now();
    await db.transaction('rw', [db.canvases, db.canvasNodes], async () => {
      await db.canvases.update(id, {
        ...updates,
        updatedAt: now,
      });

      // Keep referencing subCanvasNode titles synchronized when a canvas is renamed
      if (typeof updates.title === 'string') {
        const allNodes = await db.canvasNodes.toArray();
        const refs = allNodes.filter(
          (n) =>
            n.nodeType === 'subCanvasNode' &&
            (n.entityId === id || n.visualData?.targetCanvasId === id)
        );
        for (const ref of refs) {
          await db.canvasNodes.update(ref.id, {
            visualData: {
              ...ref.visualData,
              title: updates.title,
            },
            updatedAt: now,
          });
        }
      }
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
        ((typeof n.visualData?.targetCanvasId === 'string' &&
          idsToCollect.has(n.visualData.targetCanvasId)) ||
          (n.entityType === 'canvas' && typeof n.entityId === 'string' && idsToCollect.has(n.entityId)))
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

    const projects = (await db.projects.toArray()).filter((p) => idsToCollect.has(p.canvasId));
    const tasks = (await db.tasks.toArray()).filter((t) => idsToCollect.has(t.canvasId));
    const ideas = (await db.ideas.toArray()).filter((i) => idsToCollect.has(i.canvasId));
    const notes = (await db.notes.toArray()).filter((n) => idsToCollect.has(n.canvasId));
    const resources = (await db.resources.toArray()).filter((r) => idsToCollect.has(r.canvasId));

    return {
      rootId: id,
      canvases,
      canvasNodes,
      referencingSubCanvasNodes,
      canvasViewports,
      kanbanBoards,
      kanbanColumns,
      kanbanCards,
      projects,
      tasks,
      ideas,
      notes,
      resources,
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
        db.projects,
        db.tasks,
        db.ideas,
        db.notes,
        db.resources,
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
        const projectIds = snapshot.projects.map((p) => p.id);
        const taskIds = snapshot.tasks.map((t) => t.id);
        const ideaIds = snapshot.ideas.map((i) => i.id);
        const noteIds = snapshot.notes.map((n) => n.id);
        const resourceIds = snapshot.resources.map((r) => r.id);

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
        if (projectIds.length > 0) await db.projects.bulkDelete(projectIds);
        if (taskIds.length > 0) await db.tasks.bulkDelete(taskIds);
        if (ideaIds.length > 0) await db.ideas.bulkDelete(ideaIds);
        if (noteIds.length > 0) await db.notes.bulkDelete(noteIds);
        if (resourceIds.length > 0) await db.resources.bulkDelete(resourceIds);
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
        db.projects,
        db.tasks,
        db.ideas,
        db.notes,
        db.resources,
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
        if (snapshot.projects?.length > 0) {
          await db.projects.bulkPut(snapshot.projects);
        }
        if (snapshot.tasks?.length > 0) {
          await db.tasks.bulkPut(snapshot.tasks);
        }
        if (snapshot.ideas?.length > 0) {
          await db.ideas.bulkPut(snapshot.ideas);
        }
        if (snapshot.notes?.length > 0) {
          await db.notes.bulkPut(snapshot.notes);
        }
        if (snapshot.resources?.length > 0) {
          await db.resources.bulkPut(snapshot.resources);
        }
      }
    );
  },

  async delete(id: string): Promise<CanvasSubtreeSnapshot | null> {
    return this.deleteSubtree(id, { deleteReferencingSubCanvasNodes: true });
  },
};
