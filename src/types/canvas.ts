export type CanvasNodeType =
  | 'subCanvasNode'
  | 'textNoteNode'
  | 'cardNode'
  | 'kanbanBoardNode'
  | 'groupFrameNode'
  | 'projectNode'
  | 'taskNode'
  | 'ideaNode'
  | 'resourceNode';

export type DomainEntityType =
  | 'canvas'
  | 'kanbanBoard'
  | 'task'
  | 'project'
  | 'note'
  | 'idea'
  | 'resource'
  | 'none';

export interface CanvasViewportRecord {
  canvasId: string;
  x: number;
  y: number;
  zoom: number;
  updatedAt: number;
}

export interface CanvasNodeVisualData {
  title?: string;
  content?: string;
  color?: string;
  tags?: string[];
  childCount?: number;
  targetCanvasId?: string;
  [key: string]: unknown;
}

export interface CanvasNode {
  id: string;
  canvasId: string;
  nodeType: CanvasNodeType;
  entityType: DomainEntityType;
  entityId: string | null;
  position: { x: number; y: number };
  width?: number;
  height?: number;
  zIndex: number;
  isLocked: boolean;
  visualData: CanvasNodeVisualData;
  createdAt: number;
  updatedAt: number;
}
