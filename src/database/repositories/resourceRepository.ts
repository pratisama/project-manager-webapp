import { db } from '../db';
import type { Resource } from '@/types/entities';

export const resourceRepository = {
  async getAll(): Promise<Resource[]> {
    return db.resources.toArray();
  },

  async getByCanvasId(canvasId: string): Promise<Resource[]> {
    return db.resources.where('canvasId').equals(canvasId).toArray();
  },

  async getById(id: string): Promise<Resource | undefined> {
    return db.resources.get(id);
  },

  async create(data: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Resource> {
    const now = Date.now();
    const id = data.id || `res-${crypto.randomUUID()}`;
    const newResource: Resource = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };

    await db.resources.add(newResource);
    return newResource;
  },

  async update(id: string, updates: Partial<Omit<Resource, 'id' | 'createdAt'>>): Promise<void> {
    await db.resources.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  async delete(id: string): Promise<void> {
    await db.transaction('rw', [db.resources, db.canvasNodes], async () => {
      await db.resources.delete(id);
      await db.canvasNodes.where('entityId').equals(id).delete();
    });
  },
};
