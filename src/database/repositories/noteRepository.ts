import { db } from '../db';
import type { Note } from '@/types/entities';

export const noteRepository = {
  async getAll(): Promise<Note[]> {
    return db.notes.toArray();
  },

  async getByCanvasId(canvasId: string): Promise<Note[]> {
    return db.notes.where('canvasId').equals(canvasId).toArray();
  },

  async getById(id: string): Promise<Note | undefined> {
    return db.notes.get(id);
  },

  async create(data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Note> {
    const now = Date.now();
    const id = data.id || `note-${crypto.randomUUID()}`;
    const newNote: Note = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };

    await db.notes.add(newNote);
    return newNote;
  },

  async update(id: string, updates: Partial<Omit<Note, 'id' | 'createdAt'>>): Promise<void> {
    await db.notes.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  async delete(id: string): Promise<void> {
    await db.transaction('rw', [db.notes, db.canvasNodes], async () => {
      await db.notes.delete(id);
      await db.canvasNodes.where('entityId').equals(id).delete();
    });
  },
};
