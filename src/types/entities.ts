export type EntityType = 'canvas' | 'project' | 'task' | 'idea' | 'note' | 'resource';

export type ProjectStatus = 'planning' | 'active' | 'paused' | 'completed' | 'archived';

export type PriorityLevel = 'low' | 'medium' | 'high';

export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'done';

export interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
}

export interface Canvas {
  id: string;
  title: string;
  description?: string;
  parentId: string | null;
  icon?: string;
  color?: string;
  isFavorite?: boolean;
  createdAt: number;
  updatedAt: number;
  viewport?: CanvasViewport;
  layoutPrefs?: {
    grid?: boolean;
    snapToGrid?: boolean;
    zoom?: number;
    pan?: { x: number; y: number };
  };
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  canvasId: string;
  status: ProjectStatus;
  priority: PriorityLevel;
  technologies: string[];
  repositoryUrl?: string;
  startDate?: number;
  dueDate?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  canvasId: string;
  projectId?: string;
  status: TaskStatus;
  priority: PriorityLevel;
  dueDate?: number;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Idea {
  id: string;
  title: string;
  description?: string;
  canvasId: string;
  tags: string[];
  technologies?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  canvasId: string;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Resource {
  id: string;
  title: string;
  url?: string;
  content?: string;
  description?: string;
  type: string;
  canvasId: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface CanvasNode {
  id: string;
  canvasId: string;
  entityType: EntityType;
  entityId: string;
  position: { x: number; y: number };
  width?: number;
  height?: number;
  metadata?: Record<string, unknown>;
}
