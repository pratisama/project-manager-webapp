import { db } from './db';
import type { Canvas, CanvasNode } from '@/types/entities';

export async function seedInitialDatabaseIfEmpty(): Promise<boolean> {
  const canvasCount = await db.canvases.count();
  if (canvasCount > 0) {
    return false; // Database already seeded or populated
  }

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // Root Canvases (warm amber palette, matching reference images)
  const rootCanvases: Canvas[] = [
    {
      id: 'canvas-programming',
      title: 'Programming',
      description: 'Languages, ecosystems, algorithms, and technical architecture.',
      parentId: null,
      icon: 'Folder',
      color: '#d97706',
      isFavorite: true,
      createdAt: now - dayMs * 14,
      updatedAt: now - dayMs * 1,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
    {
      id: 'canvas-engineering',
      title: 'Engineering',
      description: 'Frontend design systems, UI tokens, and component architecture.',
      parentId: null,
      icon: 'Folder',
      color: '#b45309',
      isFavorite: false,
      createdAt: now - dayMs * 10,
      updatedAt: now - dayMs * 2,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
    {
      id: 'canvas-research',
      title: 'Research & Ideas',
      description: 'Explorations in AI agents, database internals, and graphics.',
      parentId: null,
      icon: 'Folder',
      color: '#c2410c',
      isFavorite: true,
      createdAt: now - dayMs * 8,
      updatedAt: now - dayMs * 3,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
  ];

  // Nested Canvases under Programming (matches reference: Python > NumPy, Matplotlib)
  const nestedCanvases: Canvas[] = [
    {
      id: 'canvas-python',
      title: 'Python',
      description: 'FastAPI, asynchronous paradigms, PyTorch, and core tools.',
      parentId: 'canvas-programming',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: true,
      createdAt: now - dayMs * 12,
      updatedAt: now - dayMs * 0.5,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
    {
      id: 'canvas-numpy',
      title: 'NumPy',
      description: 'Vectorized computing, multi-dimensional array operations, and broadcasting.',
      parentId: 'canvas-python',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: false,
      createdAt: now - dayMs * 9,
      updatedAt: now - dayMs * 0.2,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
    {
      id: 'canvas-matplotlib',
      title: 'Matplotlib',
      description: 'Figure visualization, subplot layouts, custom plotting aesthetics.',
      parentId: 'canvas-python',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: false,
      createdAt: now - dayMs * 8,
      updatedAt: now - dayMs * 0.1,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
    {
      id: 'canvas-java',
      title: 'Java',
      description: 'JVM internals, concurrency primitives, and Spring Boot services.',
      parentId: 'canvas-programming',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: false,
      createdAt: now - dayMs * 11,
      updatedAt: now - dayMs * 5,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
    {
      id: 'canvas-cpp',
      title: 'C++',
      description: 'Low-level memory allocators, RAII, templates, and SIMD pipelines.',
      parentId: 'canvas-programming',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: false,
      createdAt: now - dayMs * 7,
      updatedAt: now - dayMs * 4,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
  ];

  // Nested under Engineering
  const engineeringNested: Canvas[] = [
    {
      id: 'canvas-design-system',
      title: 'Design System',
      description: 'Semantic tokens, accessible widgets, and warm neutral typography.',
      parentId: 'canvas-engineering',
      icon: 'Folder',
      color: '#b45309',
      isFavorite: true,
      createdAt: now - dayMs * 6,
      updatedAt: now - dayMs * 0.3,
      viewport: { x: 0, y: 0, zoom: 1 },
    },
  ];

  // Initial spatial canvas nodes for Milestone 2 preparation
  const initialNodes: CanvasNode[] = [
    {
      id: 'node-py-numpy',
      canvasId: 'canvas-python',
      entityType: 'canvas',
      entityId: 'canvas-numpy',
      position: { x: 120, y: 150 },
      width: 220,
      height: 90,
    },
    {
      id: 'node-py-matplotlib',
      canvasId: 'canvas-python',
      entityType: 'canvas',
      entityId: 'canvas-matplotlib',
      position: { x: 420, y: 150 },
      width: 220,
      height: 90,
    },
  ];

  await db.transaction('rw', [db.canvases, db.canvasNodes], async () => {
    await db.canvases.bulkAdd([...rootCanvases, ...nestedCanvases, ...engineeringNested]);
    await db.canvasNodes.bulkAdd(initialNodes);
  });

  return true;
}
