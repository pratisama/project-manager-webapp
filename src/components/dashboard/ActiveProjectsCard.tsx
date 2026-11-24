import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Project, Task } from '@/types/entities';
import { FolderGit2 } from 'lucide-react';

interface ActiveProjectsCardProps {
  projects: Project[];
  tasks: Task[];
}

export const ActiveProjectsCard: React.FC<ActiveProjectsCardProps> = ({ projects, tasks }) => {
  const navigate = useNavigate();

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="danger" size="sm">High</Badge>;
      case 'medium':
        return <Badge variant="warning" size="sm">Medium</Badge>;
      default:
        return <Badge variant="default" size="sm">Low</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="primary" size="sm">Active</Badge>;
      case 'planning':
        return <Badge variant="info" size="sm">Planning</Badge>;
      case 'completed':
        return <Badge variant="success" size="sm">Completed</Badge>;
      default:
        return <Badge variant="subtle" size="sm">{status}</Badge>;
    }
  };

  const calculateProgress = (projectId: string) => {
    const projectTasks = tasks.filter((t) => t.projectId === projectId);
    if (projectTasks.length === 0) return null;
    const completed = projectTasks.filter((t) => t.status === 'done').length;
    return Math.round((completed / projectTasks.length) * 100);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <FolderGit2 className="h-4 w-4 text-stellar-500" />
            Active Projects
          </CardTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Underway and planning initiatives</p>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        {projects.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 italic">
            No active projects. Create one in your canvas!
          </div>
        ) : (
          projects.map((project) => {
            const progress = calculateProgress(project.id);
            return (
              <div
                key={project.id}
                onClick={() => navigate(`/canvas/${project.canvasId}`)}
                className="p-3 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-slate-100/90 dark:border-space-800/80 dark:bg-space-850/40 dark:hover:bg-space-800/80 hover:border-stellar-500/30 cursor-pointer transition-all duration-200 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">
                      {project.title}
                    </h4>
                    {project.description && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {project.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {getStatusBadge(project.status)}
                    {getPriorityBadge(project.priority)}
                  </div>
                </div>

                {/* Progress bar if tasks exist */}
                {progress !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-space-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-stellar-500 to-rhea-500 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Tech tags */}
                {project.technologies && project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-space-800 text-slate-600 dark:text-slate-400 border border-slate-300/60 dark:border-space-700/60"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};
