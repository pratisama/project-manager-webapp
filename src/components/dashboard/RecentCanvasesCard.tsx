import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Canvas } from '@/types/entities';
import { Folder, ArrowRight, Sparkles } from 'lucide-react';

interface RecentCanvasesCardProps {
  canvases: Canvas[];
}

export const RecentCanvasesCard: React.FC<RecentCanvasesCardProps> = ({ canvases }) => {
  const navigate = useNavigate();

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-rhea-500" />
            Continue Where You Left Off
          </CardTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Recently active development canvases</p>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-2.5">
        {canvases.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 italic">
            No canvases created yet. Use Quick Create to start your universe!
          </div>
        ) : (
          canvases.map((canvas) => (
            <div
              key={canvas.id}
              onClick={() => navigate(`/canvas/${canvas.id}`)}
              className="group flex items-center justify-between p-3 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-slate-100/90 dark:border-space-800/80 dark:bg-space-850/40 dark:hover:bg-space-800/80 hover:border-rhea-500/30 cursor-pointer transition-all duration-200"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className="p-2 rounded-lg shrink-0 transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: `${canvas.color || '#6366f1'}15`,
                    color: canvas.color || '#6366f1',
                    border: `1px solid ${canvas.color || '#6366f1'}30`,
                  }}
                >
                  <Folder className="h-4 w-4" />
                </div>

                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-rhea-600 dark:group-hover:text-rhea-300 transition-colors truncate">
                    {canvas.title}
                  </span>
                  {canvas.description && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {canvas.description}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-3">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono hidden sm:inline-block">
                  {canvas.parentId ? 'nested' : 'root'}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-slate-400 group-hover:text-rhea-600 dark:group-hover:text-rhea-300 group-hover:translate-x-0.5 transition-transform"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
