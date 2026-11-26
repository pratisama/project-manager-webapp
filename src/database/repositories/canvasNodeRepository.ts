import { db } from '../db';
import type { CanvasNode } from '@/types/canvas';

export const canvasNodeRepository = {
  async getByCanvasId(canvasId: string): Promise<CanvasNode[]> {
    return db.canvasNodes.where('canvasId').equals(canvasId).toArray();
  },

  async getById(id: string): Promise<CanvasNode | undefined> {
    return db.canvasNodes.get(id);
  },

  async create(data: Omit<CanvasNode, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<CanvasNode> {
    const now = Date.now();
    const id = data.id || `node-${crypto.randomUUID()}`;
    const newNode: CanvasNode = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };
    await db.canvasNodes.add(newNode);
    return newNode;
  },

  async update(id: string, updates: Partial<CanvasNode>): Promise<void> {
    await db.canvasNodes.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  async batchUpdatePositions(
    updates: Array<{
      id: string;
      position: { x: number; y: number };
      width?: number;
      height?: number;
      zIndex?: number;
    }>
  ): Promise<void> {
    const now = Date.now();
    await db.transaction('rw', db.canvasNodes, async () => {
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
        await db.canvasNodes.update(item.id, patch);
      }
    });
  },

  async delete(id: string): Promise<void> {
    await db.canvasNodes.delete(id);
  },

  async deleteMany(ids: string[]): Promise<void> {
    await db.canvasNodes.bulkDelete(ids);
  },

  async deleteByCanvasId(canvasId: string): Promise<void> {
    await db.canvasNodes.where('canvasId').equals(canvasId).delete();
  },
};
