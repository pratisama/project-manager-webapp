import { db } from '../db';
import type { Idea } from '@/types/entities';

export const ideaRepository = {
  async getAll(): Promise<Idea[]> {
    return db.ideas.toArray();
  },

  async getByCanvasId(canvasId: string): Promise<Idea[]> {
    return db.ideas.where('canvasId').equals(canvasId).toArray();
  },

  async getRecent(limit = 5): Promise<Idea[]> {
    const all = await db.ideas.toArray();
    return all.sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
  },

  async getById(id: string): Promise<Idea | undefined> {
    return db.ideas.get(id);
  },

  async create(data: Omit<Idea, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Idea> {
    const now = Date.now();
    const id = data.id || `idea-${crypto.randomUUID()}`;
    const newIdea: Idea = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };

    await db.ideas.add(newIdea);
    return newIdea;
  },

  async update(id: string, updates: Partial<Omit<Idea, 'id' | 'createdAt'>>): Promise<void> {
    await db.ideas.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  async delete(id: string): Promise<void> {
    await db.transaction('rw', [db.ideas, db.canvasNodes], async () => {
      await db.ideas.delete(id);
      await db.canvasNodes.where('entityId').equals(id).delete();
    });
  },
};
