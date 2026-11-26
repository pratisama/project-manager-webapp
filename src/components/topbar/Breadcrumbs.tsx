import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import type { Canvas } from '@/types/entities';
import { ChevronRight, LayoutGrid, Folder } from 'lucide-react';

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  // Extract canvas ID if on `/canvas/:id`
  const canvasMatch = path.match(/^\/canvas\/([^/]+)/);
  const currentCanvasId = canvasMatch ? canvasMatch[1] : null;

  // Extract board ID if on `/board/:id`
  const boardMatch = path.match(/^\/board\/([^/]+)/);
  const currentBoardId = boardMatch ? boardMatch[1] : null;

  // Retrieve board & parent canvas if on board route
  const boardInfo = useLiveQuery(async () => {
    if (!currentBoardId) return null;
    const board = await db.kanbanBoards.get(currentBoardId);
    if (!board) return null;
    const parent = board.canvasId ? await db.canvases.get(board.canvasId) : undefined;
    return { board, parent };
  }, [currentBoardId]);

  // Retrieve canvas chain from DB if on canvas route
  const breadcrumbChain = useLiveQuery(async () => {
    if (!currentCanvasId) return [];

    const chain: Canvas[] = [];
    let currentId: string | null = currentCanvasId;

    while (currentId) {
      const c: Canvas | undefined = await db.canvases.get(currentId);
      if (!c) break;
      chain.unshift(c);
      currentId = c.parentId;
    }

    return chain;
  }, [currentCanvasId]) || [];

  return (
    <nav className="flex items-center space-x-1 text-xs text-content-muted overflow-x-auto py-0.5 select-none no-scrollbar">
      <Link
        to="/"
        className="flex items-center gap-1.5 px-1.5 py-0.5 rounded text-content-secondary hover:text-content-primary hover:bg-surface transition-colors shrink-0"
      >
        <LayoutGrid className="h-3 w-3 text-content-muted" />
        <span>Workspace</span>
      </Link>

      {/* Canvas route chain */}
      {breadcrumbChain.length > 0 &&
        breadcrumbChain.map((canvas, idx) => {
          const isLast = idx === breadcrumbChain.length - 1;
          return (
            <React.Fragment key={canvas.id}>
              <ChevronRight className="h-3 w-3 text-content-muted shrink-0 opacity-50" />
              {isLast ? (
                <span className="font-medium text-content-primary px-1.5 py-0.5 rounded bg-surface shrink-0">
                  {canvas.title}
                </span>
              ) : (
                <Link
                  to={`/canvas/${canvas.id}`}
                  className="px-1.5 py-0.5 rounded text-content-secondary hover:text-content-primary hover:bg-surface transition-colors shrink-0"
                >
                  {canvas.title}
                </Link>
              )}
            </React.Fragment>
          );
        })}

      {/* Board route chain */}
      {boardInfo && (
        <>
          {boardInfo.parent && (
            <>
              <ChevronRight className="h-3 w-3 text-content-muted shrink-0 opacity-50" />
              <Link
                to={`/canvas/${boardInfo.parent.id}`}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded text-content-secondary hover:text-content-primary hover:bg-surface transition-colors shrink-0"
              >
                <Folder className="h-3 w-3 text-amber-500" />
                <span>{boardInfo.parent.title}</span>
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3 text-content-muted shrink-0 opacity-50" />
          <span className="font-medium text-content-primary px-1.5 py-0.5 rounded bg-surface shrink-0 flex items-center gap-1">
            <LayoutGrid className="h-3 w-3 text-accent" />
            <span>{boardInfo.board.title}</span>
          </span>
        </>
      )}
    </nav>
  );
};
