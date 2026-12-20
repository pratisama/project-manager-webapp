export const DB_NAME = 'RheaDatabase';
export const DB_VERSION = 4;

export const TABLE_NAMES = {
  CANVASES: 'canvases',
  CANVAS_VIEWPORTS: 'canvasViewports',
  CANVAS_NODES: 'canvasNodes',
  KANBAN_BOARDS: 'kanbanBoards',
  KANBAN_COLUMNS: 'kanbanColumns',
  KANBAN_CARDS: 'kanbanCards',
  PROJECTS: 'projects',
  TASKS: 'tasks',
  IDEAS: 'ideas',
  NOTES: 'notes',
  RESOURCES: 'resources',
} as const;
