import { db } from '../db';
import type { Project } from '@/types/entities';

export const projectRepository = {
  async getAll(): Promise<Project[]> {
    return db.projects.toArray();
  },

  async getByCanvasId(canvasId: string): Promise<Project[]> {
    return db.projects.where('canvasId').equals(canvasId).toArray();
  },

  async getActive(): Promise<Project[]> {
    return db.projects.filter(p => p.status === 'active' || p.status === 'planning').toArray();
  },

  async getById(id: string): Promise<Project | undefined> {
    return db.projects.get(id);
  },

  async create(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Project> {
    const now = Date.now();
    const id = data.id || `proj-${crypto.randomUUID()}`;
    const newProject: Project = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };

    await db.projects.add(newProject);
    return newProject;
  },

  async update(id: string, updates: Partial<Omit<Project, 'id' | 'createdAt'>>): Promise<void> {
    await db.projects.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  async delete(id: string): Promise<void> {
    await db.transaction('rw', [db.projects, db.tasks, db.canvasNodes], async () => {
      await db.projects.delete(id);
      // Clean up project references in tasks without deleting canvas tasks
      await db.tasks.where('projectId').equals(id).modify({ projectId: undefined });
      await db.canvasNodes.where('entityId').equals(id).delete();
    });
  },
};
