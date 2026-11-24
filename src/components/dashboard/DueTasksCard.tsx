import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { taskRepository } from '@/database/repositories/taskRepository';
import type { Task } from '@/types/entities';
import { CheckSquare, Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

interface DueTasksCardProps {
  tasks: Task[];
}

export const DueTasksCard: React.FC<DueTasksCardProps> = ({ tasks }) => {
  const handleToggle = async (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await taskRepository.toggleStatus(taskId);
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="danger" size="sm">High</Badge>;
      case 'medium':
        return <Badge variant="warning" size="sm">Med</Badge>;
      default:
        return <Badge variant="default" size="sm">Low</Badge>;
    }
  };

  const formatDueDate = (ts?: number) => {
    if (!ts) return null;
    const date = new Date(ts);
    const now = new Date();
    const isOverdue = ts < now.getTime();
    const formatted = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return { formatted, isOverdue };
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <CheckSquare className="h-4 w-4 text-aurora-500" />
            Upcoming & Due Tasks
          </CardTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Pending deliverables across projects</p>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-2">
        {tasks.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 italic">
            All caught up! No pending tasks due.
          </div>
        ) : (
          tasks.map((task) => {
            const dueInfo = formatDueDate(task.dueDate);
            const isDone = task.status === 'done';

            return (
              <div
                key={task.id}
                onClick={(e) => handleToggle(task.id, e)}
                className={cn(
                  'group flex items-center justify-between p-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-slate-100/90 dark:border-space-800/80 dark:bg-space-850/40 dark:hover:bg-space-800/80 cursor-pointer transition-all duration-150',
                  isDone && 'opacity-50'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    onClick={(e) => handleToggle(task.id, e)}
                    className={cn(
                      'h-4 w-4 rounded border flex items-center justify-center transition-colors shrink-0',
                      isDone
                        ? 'bg-aurora-500 border-aurora-500 text-white'
                        : 'border-slate-300 dark:border-space-600 hover:border-rhea-400 bg-white dark:bg-space-800'
                    )}
                  >
                    {isDone && <CheckSquare className="h-3 w-3" />}
                  </button>

                  <span
                    className={cn(
                      'text-xs font-medium text-slate-900 dark:text-slate-200 truncate',
                      isDone && 'line-through text-slate-400 dark:text-slate-500'
                    )}
                  >
                    {task.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-2">
                  {dueInfo && (
                    <span
                      className={cn(
                        'flex items-center gap-1 text-[10px] font-mono',
                        dueInfo.isOverdue ? 'text-flare-500 font-semibold' : 'text-slate-500 dark:text-slate-400'
                      )}
                    >
                      {dueInfo.isOverdue ? (
                        <AlertCircle className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {dueInfo.formatted}
                    </span>
                  )}
                  {getPriorityBadge(task.priority)}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};
