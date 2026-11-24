import { db } from '../db';
import type { Task, TaskStatus } from '@/types/entities';

export const taskRepository = {
  async getAll(): Promise<Task[]> {
    return db.tasks.toArray();
  },

  async getByCanvasId(canvasId: string): Promise<Task[]> {
    return db.tasks.where('canvasId').equals(canvasId).toArray();
  },

  async getByProjectId(projectId: string): Promise<Task[]> {
    return db.tasks.where('projectId').equals(projectId).toArray();
  },

  async getPending(): Promise<Task[]> {
    return db.tasks.filter(t => t.status !== 'done').toArray();
  },

  async getDueSoon(limit = 6): Promise<Task[]> {
    const pending = await db.tasks.filter(t => t.status !== 'done').toArray();
    // Sort by dueDate (earliest first, nulls last)
    return pending
      .sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate - b.dueDate;
      })
      .slice(0, limit);
  },

  async getById(id: string): Promise<Task | undefined> {
    return db.tasks.get(id);
  },

  async create(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Task> {
    const now = Date.now();
    const id = data.id || `task-${crypto.randomUUID()}`;
    const newTask: Task = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };

    await db.tasks.add(newTask);
    return newTask;
  },

  async update(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): Promise<void> {
    await db.tasks.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  async toggleStatus(id: string): Promise<TaskStatus> {
    const task = await db.tasks.get(id);
    if (!task) throw new Error('Task not found');

    const newStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    await db.tasks.update(id, {
      status: newStatus,
      updatedAt: Date.now(),
    });

    return newStatus;
  },

  async delete(id: string): Promise<void> {
    await db.transaction('rw', [db.tasks, db.canvasNodes], async () => {
      await db.tasks.delete(id);
      await db.canvasNodes.where('entityId').equals(id).delete();
    });
  },
};
