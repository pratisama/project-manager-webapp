import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { ideaRepository } from '@/database/repositories/ideaRepository';
import { taskRepository } from '@/database/repositories/taskRepository';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Zap, Plus, Lightbulb, CheckSquare } from 'lucide-react';

export const QuickCaptureCard: React.FC = () => {
  const [content, setContent] = useState('');
  const [captureType, setCaptureType] = useState<'idea' | 'task'>('idea');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const canvases = useLiveQuery(() => db.canvases.toArray(), []) || [];

  const handleCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      const defaultCanvasId = canvases[0]?.id || 'canvas-programming';
      if (captureType === 'idea') {
        await ideaRepository.create({
          title: content.trim(),
          canvasId: defaultCanvasId,
          tags: ['quick-capture'],
        });
      } else {
        await taskRepository.create({
          title: content.trim(),
          canvasId: defaultCanvasId,
          status: 'todo',
          priority: 'medium',
          tags: ['quick-capture'],
        });
      }
      setContent('');
    } catch (err) {
      console.error('Failed to quick-capture:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-slate-200 dark:border-space-750/70 bg-gradient-to-r from-slate-100/90 via-white to-slate-100/90 dark:from-space-900 dark:via-space-850 dark:to-space-900">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Zap className="h-4 w-4 text-nebula-500" />
            Instant Universe Capture
          </CardTitle>
          <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-space-800/80 p-0.5 rounded-lg border border-slate-300/70 dark:border-space-700/60">
            <button
              type="button"
              onClick={() => setCaptureType('idea')}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                captureType === 'idea'
                  ? 'bg-white dark:bg-nebula-500/20 text-nebula-600 dark:text-nebula-300 font-semibold shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Lightbulb className="h-3 w-3" />
              Idea
            </button>
            <button
              type="button"
              onClick={() => setCaptureType('task')}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                captureType === 'task'
                  ? 'bg-white dark:bg-aurora-500/20 text-aurora-600 dark:text-aurora-300 font-semibold shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <CheckSquare className="h-3 w-3" />
              Task
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleCapture} className="flex gap-2">
          <Input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              captureType === 'idea'
                ? 'Capture an idea or prototype concept in seconds...'
                : 'Capture an actionable task or bug fix...'
            }
            className="flex-1 text-xs"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            disabled={!content.trim()}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Capture
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
