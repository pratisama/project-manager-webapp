import Dexie, { type Table } from 'dexie';
import type {
  Canvas,
  Project,
  Task,
  Idea,
  Note,
  Resource,
  CanvasNode,
} from '@/types/entities';

export class RheaDatabase extends Dexie {
  canvases!: Table<Canvas, string>;
  projects!: Table<Project, string>;
  tasks!: Table<Task, string>;
  ideas!: Table<Idea, string>;
  notes!: Table<Note, string>;
  resources!: Table<Resource, string>;
  canvasNodes!: Table<CanvasNode, string>;

  constructor() {
    super('RheaDatabase');

    // Schema definition version 1
    this.version(1).stores({
      canvases: 'id, parentId, title, isFavorite, updatedAt, createdAt',
      projects: 'id, canvasId, status, priority, title, dueDate, updatedAt, createdAt',
      tasks: 'id, canvasId, projectId, status, priority, title, dueDate, updatedAt, createdAt',
      ideas: 'id, canvasId, title, updatedAt, createdAt',
      notes: 'id, canvasId, title, updatedAt, createdAt',
      resources: 'id, canvasId, type, title, updatedAt, createdAt',
      canvasNodes: 'id, canvasId, entityType, entityId',
    });
  }
}

export const db = new RheaDatabase();
