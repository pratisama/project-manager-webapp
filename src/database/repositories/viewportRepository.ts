import { db } from '../db';
import type { CanvasViewportRecord } from '@/types/canvas';

export const viewportRepository = {
  async getViewport(canvasId: string): Promise<CanvasViewportRecord | undefined> {
    return db.canvasViewports.get(canvasId);
  },

  async saveViewport(
    canvasId: string,
    viewport: { x: number; y: number; zoom: number }
  ): Promise<void> {
    await db.canvasViewports.put({
      canvasId,
      x: viewport.x,
      y: viewport.y,
      zoom: viewport.zoom,
      updatedAt: Date.now(),
    });
  },

  async deleteViewport(canvasId: string): Promise<void> {
    await db.canvasViewports.delete(canvasId);
  },
};
