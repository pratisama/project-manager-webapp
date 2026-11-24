import { db } from './db';
import type { Canvas, Project, Task, Idea, Resource, CanvasNode } from '@/types/entities';

export async function seedInitialDatabaseIfEmpty(): Promise<boolean> {
  const canvasCount = await db.canvases.count();
  if (canvasCount > 0) {
    return false; // Database already seeded or populated
  }

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // Root Canvases
  const rootCanvases: Canvas[] = [
    {
      id: 'canvas-programming',
      title: 'Programming & Languages',
      description: 'Central hub for programming languages, algorithms, and technical mastery.',
      parentId: null,
      icon: 'Code2',
      color: '#6366f1',
      isFavorite: true,
      createdAt: now - dayMs * 14,
      updatedAt: now - dayMs * 2,
    },
    {
      id: 'canvas-data-ai',
      title: 'AI & Data Science',
      description: 'Machine learning models, neural networks, agents, and data analysis pipelines.',
      parentId: null,
      icon: 'Brain',
      color: '#f59e0b',
      isFavorite: true,
      createdAt: now - dayMs * 10,
      updatedAt: now - dayMs * 1,
    },
    {
      id: 'canvas-system-arch',
      title: 'System Architecture & Ideas',
      description: 'Distributed systems, database internals, and experimental product prototypes.',
      parentId: null,
      icon: 'Cpu',
      color: '#38bdf8',
      isFavorite: false,
      createdAt: now - dayMs * 8,
      updatedAt: now - dayMs * 3,
    },
  ];

  // Nested Canvases under Programming
  const nestedCanvases: Canvas[] = [
    {
      id: 'canvas-python',
      title: 'Python Ecosystem',
      description: 'FastAPI, PyTorch, NumPy, and async programming paradigms.',
      parentId: 'canvas-programming',
      icon: 'Terminal',
      color: '#38bdf8',
      isFavorite: true,
      createdAt: now - dayMs * 12,
      updatedAt: now - dayMs * 1,
    },
    {
      id: 'canvas-web-dev',
      title: 'Modern Web & React',
      description: 'React, TypeScript, Tailwind CSS, Vite, and component design systems.',
      parentId: 'canvas-programming',
      icon: 'Layout',
      color: '#34d399',
      isFavorite: true,
      createdAt: now - dayMs * 11,
      updatedAt: now - dayMs * 0.5,
    },
    {
      id: 'canvas-cpp',
      title: 'C++ & Low Level',
      description: 'Competitive programming, memory allocators, and hardware acceleration.',
      parentId: 'canvas-programming',
      icon: 'Binary',
      color: '#a855f7',
      isFavorite: false,
      createdAt: now - dayMs * 7,
      updatedAt: now - dayMs * 4,
    },
  ];

  // Projects
  const initialProjects: Project[] = [
    {
      id: 'proj-rhea',
      title: 'Rhea Visual Workspace',
      description: 'Personal visual development universe with infinite nested canvases, Dexie persistence, and desktop-first UI.',
      canvasId: 'canvas-web-dev',
      status: 'active',
      priority: 'high',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Dexie.js', 'Vite'],
      repositoryUrl: 'https://github.com/rhea-workspace/rhea',
      startDate: now - dayMs * 3,
      dueDate: now + dayMs * 14,
      createdAt: now - dayMs * 3,
      updatedAt: now,
    },
    {
      id: 'proj-async-pipeline',
      title: 'FastAPI Stream Processing Engine',
      description: 'High-throughput event consumer with asyncio worker pools and backpressure control.',
      canvasId: 'canvas-python',
      status: 'active',
      priority: 'medium',
      technologies: ['Python', 'FastAPI', 'Redis', 'Docker'],
      startDate: now - dayMs * 7,
      dueDate: now + dayMs * 10,
      createdAt: now - dayMs * 7,
      updatedAt: now - dayMs * 2,
    },
    {
      id: 'proj-local-agent',
      title: 'Local LLM Code Reviewer',
      description: 'Autonomous terminal assistant that runs local Ollama models to audit git diffs for security risks.',
      canvasId: 'canvas-data-ai',
      status: 'planning',
      priority: 'high',
      technologies: ['Python', 'LangChain', 'Ollama', 'Llama 3'],
      startDate: now - dayMs * 1,
      dueDate: now + dayMs * 21,
      createdAt: now - dayMs * 1,
      updatedAt: now - dayMs * 1,
    },
  ];

  // Tasks
  const initialTasks: Task[] = [
    {
      id: 'task-1',
      title: 'Implement Milestone 1 Foundation (Dexie + Theme + Layout)',
      description: 'Set up Vite, Tailwind theme tokens, indexedDB schema, and navigation shell.',
      canvasId: 'canvas-web-dev',
      projectId: 'proj-rhea',
      status: 'in-progress',
      priority: 'high',
      dueDate: now + dayMs * 1,
      tags: ['foundation', 'architecture', 'ui'],
      createdAt: now - dayMs * 2,
      updatedAt: now,
    },
    {
      id: 'task-2',
      title: 'Design node connection and magnetic snap geometry',
      description: 'Prepare mathematical coordinate transforms for React Flow node linking in Milestone 2.',
      canvasId: 'canvas-web-dev',
      projectId: 'proj-rhea',
      status: 'todo',
      priority: 'medium',
      dueDate: now + dayMs * 4,
      tags: ['canvas', 'math', 'ux'],
      createdAt: now - dayMs * 1,
      updatedAt: now - dayMs * 1,
    },
    {
      id: 'task-3',
      title: 'Benchmark batch ingestion throughput on 10k events/sec',
      description: 'Profile memory footprint and event loop latency under synthetic load.',
      canvasId: 'canvas-python',
      projectId: 'proj-async-pipeline',
      status: 'todo',
      priority: 'medium',
      dueDate: now + dayMs * 2,
      tags: ['performance', 'python', 'async'],
      createdAt: now - dayMs * 4,
      updatedAt: now - dayMs * 2,
    },
    {
      id: 'task-4',
      title: 'Configure local quantization parameters for Q4_K_M',
      description: 'Validate inference speed vs accuracy tradeoff on 8B parameter checkpoint.',
      canvasId: 'canvas-data-ai',
      projectId: 'proj-local-agent',
      status: 'backlog',
      priority: 'low',
      dueDate: now + dayMs * 7,
      tags: ['llm', 'quantization'],
      createdAt: now - dayMs * 2,
      updatedAt: now - dayMs * 2,
    },
  ];

  // Ideas
  const initialIdeas: Idea[] = [
    {
      id: 'idea-1',
      title: 'Tree-sitter AST syntax dependency explorer',
      description: 'Generate interactive force-directed graph of cross-module import dependencies.',
      canvasId: 'canvas-programming',
      tags: ['compiler', 'ast', 'visualization'],
      technologies: ['Rust', 'Tree-sitter', 'WebAssembly'],
      createdAt: now - dayMs * 5,
      updatedAt: now - dayMs * 5,
    },
    {
      id: 'idea-2',
      title: 'Offline vector similarity search in IndexedDB with WebAssembly',
      description: 'Embed small nomic-embed models directly in browser client for instant semantic note retrieval.',
      canvasId: 'canvas-data-ai',
      tags: ['vector-search', 'wasm', 'local-first'],
      technologies: ['Transformers.js', 'ONNX', 'Dexie'],
      createdAt: now - dayMs * 3,
      updatedAt: now - dayMs * 3,
    },
  ];

  // Resources
  const initialResources: Resource[] = [
    {
      id: 'res-1',
      title: 'React Flow Official Documentation',
      url: 'https://reactflow.dev/docs',
      description: 'High-performance interactive node-based UIs and custom node renderers.',
      type: 'documentation',
      canvasId: 'canvas-web-dev',
      tags: ['react', 'flow', 'nodes'],
      createdAt: now - dayMs * 10,
      updatedAt: now - dayMs * 10,
    },
    {
      id: 'res-2',
      title: 'Dexie.js API Reference & Best Practices',
      url: 'https://dexie.org/docs/Tutorial/React',
      description: 'Minimalistic IndexedDB wrapper with reactive hooks and live queries.',
      type: 'documentation',
      canvasId: 'canvas-web-dev',
      tags: ['dexie', 'indexeddb', 'database'],
      createdAt: now - dayMs * 8,
      updatedAt: now - dayMs * 8,
    },
  ];

  // Canvas visual nodes for canvas-web-dev
  const initialNodes: CanvasNode[] = [
    {
      id: 'node-proj-rhea',
      canvasId: 'canvas-web-dev',
      entityType: 'project',
      entityId: 'proj-rhea',
      position: { x: 120, y: 100 },
      width: 320,
      height: 180,
    },
    {
      id: 'node-task-1',
      canvasId: 'canvas-web-dev',
      entityType: 'task',
      entityId: 'task-1',
      position: { x: 500, y: 80 },
      width: 280,
      height: 140,
    },
    {
      id: 'node-task-2',
      canvasId: 'canvas-web-dev',
      entityType: 'task',
      entityId: 'task-2',
      position: { x: 500, y: 260 },
      width: 280,
      height: 140,
    },
    {
      id: 'node-res-1',
      canvasId: 'canvas-web-dev',
      entityType: 'resource',
      entityId: 'res-1',
      position: { x: 120, y: 340 },
      width: 300,
      height: 120,
    },
  ];

  await db.transaction(
    'rw',
    [db.canvases, db.projects, db.tasks, db.ideas, db.resources, db.canvasNodes],
    async () => {
      await db.canvases.bulkAdd([...rootCanvases, ...nestedCanvases]);
      await db.projects.bulkAdd(initialProjects);
      await db.tasks.bulkAdd(initialTasks);
      await db.ideas.bulkAdd(initialIdeas);
      await db.resources.bulkAdd(initialResources);
      await db.canvasNodes.bulkAdd(initialNodes);
    }
  );

  return true;
}
