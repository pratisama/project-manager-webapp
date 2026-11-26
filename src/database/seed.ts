import { db } from './db';
import type {
  Canvas,
  CanvasNode,
  CanvasViewportRecord,
  KanbanBoard,
  KanbanColumn,
  KanbanCard,
} from '@/types/entities';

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
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: true,
      createdAt: now - dayMs * 14,
      updatedAt: now - dayMs * 1,
    },
    {
      id: 'canvas-engineering',
      title: 'Engineering',
      description: 'Frontend design systems, UI tokens, and component architecture.',
      parentId: null,
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#b45309',
      isFavorite: false,
      createdAt: now - dayMs * 10,
      updatedAt: now - dayMs * 2,
    },
    {
      id: 'canvas-research',
      title: 'Research & Ideas',
      description: 'Explorations in AI agents, database internals, and graphics.',
      parentId: null,
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#c2410c',
      isFavorite: true,
      createdAt: now - dayMs * 8,
      updatedAt: now - dayMs * 3,
    },
  ];

  // Nested Canvases under Programming
  const nestedCanvases: Canvas[] = [
    {
      id: 'canvas-python',
      title: 'Python',
      description: 'FastAPI, asynchronous paradigms, PyTorch, and core tools.',
      parentId: 'canvas-programming',
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: true,
      createdAt: now - dayMs * 12,
      updatedAt: now - dayMs * 0.5,
    },
    {
      id: 'canvas-numpy',
      title: 'NumPy',
      description: 'Vectorized computing, multi-dimensional array operations, and broadcasting.',
      parentId: 'canvas-python',
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: false,
      createdAt: now - dayMs * 9,
      updatedAt: now - dayMs * 0.2,
    },
    {
      id: 'canvas-matplotlib',
      title: 'Matplotlib',
      description: 'Figure visualization, subplot layouts, custom plotting aesthetics.',
      parentId: 'canvas-python',
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: false,
      createdAt: now - dayMs * 8,
      updatedAt: now - dayMs * 0.1,
    },
    {
      id: 'canvas-java',
      title: 'Java',
      description: 'JVM internals, concurrency primitives, and Spring Boot services.',
      parentId: 'canvas-programming',
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: false,
      createdAt: now - dayMs * 11,
      updatedAt: now - dayMs * 5,
    },
    {
      id: 'canvas-cpp',
      title: 'C++',
      description: 'Low-level memory allocators, RAII, templates, and SIMD pipelines.',
      parentId: 'canvas-programming',
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#d97706',
      isFavorite: false,
      createdAt: now - dayMs * 7,
      updatedAt: now - dayMs * 4,
    },
    {
      id: 'canvas-design-system',
      title: 'Design System',
      description: 'Semantic tokens, accessible widgets, and warm neutral typography.',
      parentId: 'canvas-engineering',
      canvasType: 'freeform',
      icon: 'Folder',
      color: '#b45309',
      isFavorite: true,
      createdAt: now - dayMs * 6,
      updatedAt: now - dayMs * 0.3,
    },
  ];

  // Initial Viewports
  const initialViewports: CanvasViewportRecord[] = [
    { canvasId: 'canvas-programming', x: 0, y: 0, zoom: 1, updatedAt: now },
    { canvasId: 'canvas-python', x: 40, y: 40, zoom: 0.95, updatedAt: now },
    { canvasId: 'canvas-numpy', x: 0, y: 0, zoom: 1, updatedAt: now },
    { canvasId: 'canvas-matplotlib', x: 0, y: 0, zoom: 1, updatedAt: now },
  ];

  // Sample Kanban Board (from reference: maximising.png)
  const pythonLearningBoard: KanbanBoard = {
    id: 'board-python-learning',
    canvasId: 'canvas-python',
    title: 'Python Learning Board',
    description: 'Track mastery across libraries, async paradigms, and backend tooling.',
    createdAt: now - dayMs * 5,
    updatedAt: now - dayMs * 0.5,
  };

  const boardColumns: KanbanColumn[] = [
    { id: 'col-backlog', boardId: 'board-python-learning', title: 'Backlog', order: 0, color: 'slate' },
    { id: 'col-doing', boardId: 'board-python-learning', title: 'Doing', order: 1, color: 'amber' },
    { id: 'col-done', boardId: 'board-python-learning', title: 'Done', order: 2, color: 'emerald' },
  ];

  // Board-relative cards (freeform placement)
  const boardCards: KanbanCard[] = [
    {
      id: 'card-asyncio',
      boardId: 'board-python-learning',
      columnId: 'col-doing',
      title: 'Asyncio Event Loop',
      content: 'Deep dive into task scheduling, coroutines, and asyncio.gather() vs TaskGroup.',
      position: { x: 330, y: 70 },
      width: 250,
      height: 90,
      zIndex: 1,
      color: 'amber',
      tags: ['Concurrency', 'Core'],
      createdAt: now - dayMs * 2,
      updatedAt: now - dayMs * 1,
    },
    {
      id: 'card-pydantic',
      boardId: 'board-python-learning',
      columnId: 'col-doing',
      title: 'Pydantic V2 Migration',
      content: 'Benchmarking Rust core validation speed and custom serializers.',
      position: { x: 330, y: 180 },
      width: 250,
      height: 90,
      zIndex: 2,
      color: 'blue',
      tags: ['FastAPI', 'Validation'],
      createdAt: now - dayMs * 3,
      updatedAt: now - dayMs * 1,
    },
    {
      id: 'card-typing',
      boardId: 'board-python-learning',
      columnId: 'col-done',
      title: 'Modern Type Hinting',
      content: 'Generic protocols, TypeVar, Self type, and static analysis with mypy.',
      position: { x: 620, y: 70 },
      width: 250,
      height: 90,
      zIndex: 1,
      color: 'emerald',
      tags: ['Typing'],
      createdAt: now - dayMs * 5,
      updatedAt: now - dayMs * 2,
    },
    {
      id: 'card-profiling',
      boardId: 'board-python-learning',
      columnId: 'col-backlog',
      title: 'Memory Profiling with tracemalloc',
      content: 'Identify object leaks and garbage collection bottlenecks in long-running services.',
      position: { x: 40, y: 70 },
      width: 250,
      height: 90,
      zIndex: 1,
      color: 'slate',
      tags: ['Performance'],
      createdAt: now - dayMs * 4,
      updatedAt: now - dayMs * 4,
    },
  ];

  // Spatial Canvas Nodes on canvas-python (Freeform workspace)
  const pythonNodes: CanvasNode[] = [
    // Sub-Canvas Node: NumPy
    {
      id: 'node-py-numpy',
      canvasId: 'canvas-python',
      nodeType: 'subCanvasNode',
      entityType: 'canvas',
      entityId: 'canvas-numpy',
      position: { x: 80, y: 80 },
      width: 260,
      height: 110,
      zIndex: 1,
      isLocked: false,
      visualData: {
        title: 'NumPy',
        content: 'Vectorized computing and multi-dimensional ndarray operations.',
        color: '#d97706',
        childCount: 4,
        targetCanvasId: 'canvas-numpy',
      },
      createdAt: now - dayMs * 5,
      updatedAt: now - dayMs * 1,
    },
    // Sub-Canvas Node: Matplotlib
    {
      id: 'node-py-matplotlib',
      canvasId: 'canvas-python',
      nodeType: 'subCanvasNode',
      entityType: 'canvas',
      entityId: 'canvas-matplotlib',
      position: { x: 380, y: 80 },
      width: 260,
      height: 110,
      zIndex: 1,
      isLocked: false,
      visualData: {
        title: 'Matplotlib',
        content: 'Figure visualization, subplot layouts, custom plotting aesthetics.',
        color: '#d97706',
        childCount: 2,
        targetCanvasId: 'canvas-matplotlib',
      },
      createdAt: now - dayMs * 5,
      updatedAt: now - dayMs * 1,
    },
    // OneNote-style Sticky Note Block
    {
      id: 'node-py-note-1',
      canvasId: 'canvas-python',
      nodeType: 'textNoteNode',
      entityType: 'none',
      entityId: null,
      position: { x: 680, y: 80 },
      width: 280,
      height: 180,
      zIndex: 2,
      isLocked: false,
      visualData: {
        title: 'Architecture Reflections',
        content:
          'Keep asynchronous worker pipelines separated from computational vector routines.\n\nUse multiprocessing or C++ extensions for CPU-bound tasks, asyncio for high-throughput I/O.',
        color: 'amber',
      },
      createdAt: now - dayMs * 3,
      updatedAt: now - dayMs * 1,
    },
    // Embedded Kanban Board Node (directly implements maximising.png preview)
    {
      id: 'node-py-kanban-board',
      canvasId: 'canvas-python',
      nodeType: 'kanbanBoardNode',
      entityType: 'kanbanBoard',
      entityId: 'board-python-learning',
      position: { x: 80, y: 260 },
      width: 880,
      height: 380,
      zIndex: 1,
      isLocked: false,
      visualData: {
        title: 'Python Learning Board',
        boardId: 'board-python-learning',
      },
      createdAt: now - dayMs * 4,
      updatedAt: now - dayMs * 1,
    },
  ];

  await db.transaction(
    'rw',
    [
      db.canvases,
      db.canvasViewports,
      db.canvasNodes,
      db.kanbanBoards,
      db.kanbanColumns,
      db.kanbanCards,
    ],
    async () => {
      await db.canvases.bulkAdd([...rootCanvases, ...nestedCanvases]);
      await db.canvasViewports.bulkAdd(initialViewports);
      await db.kanbanBoards.add(pythonLearningBoard);
      await db.kanbanColumns.bulkAdd(boardColumns);
      await db.kanbanCards.bulkAdd(boardCards);
      await db.canvasNodes.bulkAdd(pythonNodes);
    }
  );

  return true;
}
