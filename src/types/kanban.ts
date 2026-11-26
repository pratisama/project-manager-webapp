export interface KanbanBoard {
  id: string;
  canvasId: string;
  title: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
}

export interface KanbanColumn {
  id: string;
  boardId: string;
  title: string;
  order: number;
  color?: string;
}

export interface KanbanCard {
  id: string;
  boardId: string;
  columnId: string; // Logical status / column membership
  title: string;
  content?: string;

  position: {
    x: number;
    y: number;
  }; // Board-relative coordinates

  width: number;
  height: number;
  zIndex: number;
  color?: string;
  tags?: string[];

  createdAt: number;
  updatedAt: number;
}
