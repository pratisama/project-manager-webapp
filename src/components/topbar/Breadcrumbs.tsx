import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import type { Canvas } from '@/types/entities';
import { ChevronRight, Home, Sparkles } from 'lucide-react';

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  // Extract canvas ID if on `/canvas/:id`
  const canvasMatch = path.match(/^\/canvas\/([^/]+)/);
  const currentCanvasId = canvasMatch ? canvasMatch[1] : null;

  // Retrieve canvas chain from DB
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
    <nav className="flex items-center space-x-1.5 text-xs text-slate-400 overflow-x-auto py-1">
      <Link
        to="/"
        className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-space-800 hover:text-slate-200 transition-colors shrink-0"
      >
        <Home className="h-3.5 w-3.5 text-rhea-400" />
        <span className="font-medium">Universe</span>
      </Link>

      {breadcrumbChain.length > 0 &&
        breadcrumbChain.map((canvas, idx) => {
          const isLast = idx === breadcrumbChain.length - 1;
          return (
            <React.Fragment key={canvas.id}>
              <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
              {isLast ? (
                <span className="flex items-center gap-1.5 font-semibold text-slate-200 bg-space-800/80 px-2 py-0.5 rounded-md border border-space-700/60 shrink-0">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: canvas.color || '#6366f1' }}
                  />
                  {canvas.title}
                </span>
              ) : (
                <Link
                  to={`/canvas/${canvas.id}`}
                  className="px-2 py-0.5 rounded-md hover:bg-space-800 hover:text-slate-200 transition-colors shrink-0"
                >
                  {canvas.title}
                </Link>
              )}
            </React.Fragment>
          );
        })}

      {!currentCanvasId && path === '/' && (
        <>
          <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
          <span className="flex items-center gap-1.5 font-semibold text-slate-200 bg-space-800/60 px-2 py-0.5 rounded-md shrink-0">
            <Sparkles className="h-3 w-3 text-stellar-400" />
            Dashboard
          </span>
        </>
      )}
    </nav>
  );
};
