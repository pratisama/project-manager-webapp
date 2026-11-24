import { db } from '../db';
import type { Canvas } from '@/types/entities';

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

  async delete(id: string): Promise<void> {
    await db.transaction('rw', [db.canvases, db.canvasNodes], async () => {
      // Find all children recursively to prevent orphaned nested canvases
      const allCanvases = await db.canvases.toArray();
      const idsToDelete = new Set<string>([id]);
      
      let addedMore = true;
      while (addedMore) {
        addedMore = false;
        for (const c of allCanvases) {
          if (c.parentId && idsToDelete.has(c.parentId) && !idsToDelete.has(c.id)) {
            idsToDelete.add(c.id);
            addedMore = true;
          }
        }
      }

      for (const deleteId of idsToDelete) {
        await db.canvases.delete(deleteId);
        await db.canvasNodes.where('canvasId').equals(deleteId).delete();
      }
    });
  },
};
