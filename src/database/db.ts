import Dexie, { type Table } from 'dexie';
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

export class RheaDatabase extends Dexie {
  canvases!: Table<Canvas, string>;
  canvasViewports!: Table<CanvasViewportRecord, string>;
  canvasNodes!: Table<CanvasNode, string>;
  kanbanBoards!: Table<KanbanBoard, string>;
  kanbanColumns!: Table<KanbanColumn, string>;
  kanbanCards!: Table<KanbanCard, string>;

  // Preserved domain tables
  projects!: Table<Project, string>;
  tasks!: Table<Task, string>;
  ideas!: Table<Idea, string>;
  notes!: Table<Note, string>;
  resources!: Table<Resource, string>;

  constructor() {
    super('RheaDatabase');

    // Schema definition version 1 (initial foundation)
    this.version(1).stores({
      canvases: 'id, parentId, title, isFavorite, updatedAt, createdAt',
      projects: 'id, canvasId, status, priority, title, dueDate, updatedAt, createdAt',
      tasks: 'id, canvasId, projectId, status, priority, title, dueDate, updatedAt, createdAt',
      ideas: 'id, canvasId, title, updatedAt, createdAt',
      notes: 'id, canvasId, title, updatedAt, createdAt',
      resources: 'id, canvasId, type, title, updatedAt, createdAt',
      canvasNodes: 'id, canvasId, entityType, entityId',
    });

    // Schema definition version 2 (Milestone 1.5 refinement)
    this.version(2).stores({
      canvases: 'id, parentId, title, isFavorite, updatedAt, createdAt',
      canvasNodes: 'id, canvasId, entityType, entityId',
      projects: 'id, canvasId, status, priority, title, dueDate, updatedAt, createdAt',
      tasks: 'id, canvasId, projectId, status, priority, title, dueDate, updatedAt, createdAt',
      ideas: 'id, canvasId, title, updatedAt, createdAt',
      notes: 'id, canvasId, title, updatedAt, createdAt',
      resources: 'id, canvasId, type, title, updatedAt, createdAt',
    });

    // Schema definition version 3 (Milestone 2: Advanced Canvas Engine & Spatial Kanban)
    // NOTE: Only scalar properties are indexed. Objects like 'position' or 'visualData' are NOT indexed.
    this.version(3).stores({
      canvases: 'id, parentId, title, canvasType, isFavorite, updatedAt, createdAt',
      canvasViewports: 'canvasId, updatedAt',
      canvasNodes: 'id, canvasId, nodeType, entityType, entityId, isLocked, zIndex, updatedAt',
      kanbanBoards: 'id, canvasId, title, updatedAt, createdAt',
      kanbanColumns: 'id, boardId, order',
      kanbanCards: 'id, boardId, columnId, zIndex, updatedAt, createdAt',
      projects: 'id, canvasId, status, priority, title, dueDate, updatedAt, createdAt',
      tasks: 'id, canvasId, projectId, status, priority, title, dueDate, updatedAt, createdAt',
      ideas: 'id, canvasId, title, updatedAt, createdAt',
      notes: 'id, canvasId, title, updatedAt, createdAt',
      resources: 'id, canvasId, type, title, updatedAt, createdAt',
    }).upgrade(async (tx) => {
      // Safe non-destructive migration: populate canvasViewports from existing canvases if available
      const canvases = await tx.table('canvases').toArray();
      const viewportRecords: CanvasViewportRecord[] = [];
      for (const c of canvases) {
        if (c.viewport) {
          viewportRecords.push({
            canvasId: c.id,
            x: c.viewport.x ?? 0,
            y: c.viewport.y ?? 0,
            zoom: c.viewport.zoom ?? 1,
            updatedAt: c.updatedAt || Date.now(),
          });
        }
      }
      if (viewportRecords.length > 0) {
        await tx.table('canvasViewports').bulkPut(viewportRecords);
      }
    });
  }
}

export const db = new RheaDatabase();
