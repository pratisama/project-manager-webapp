import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { taskRepository } from '@/database/repositories/taskRepository';
import { useUIStore } from '@/stores/uiStore';
import { Button } from '@/components/ui/button';
import {
  Folder,
  Plus,
  Search,
  Star,
  Clock,
  ArrowRight,
  FolderKanban,
  CheckSquare,
  Square,
  Lightbulb,
  Bookmark,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const navigate = useNavigate();
  const { openModal, openTab, setActiveTab, selectEntity } = useUIStore();

  const allCanvases = useLiveQuery(() => db.canvases.toArray(), []) || [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) || [];
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) || [];
  const ideas = useLiveQuery(() => db.ideas.toArray(), []) || [];
  const resources = useLiveQuery(() => db.resources.toArray(), []) || [];

  const pendingTasks = tasks.filter((t) => t.status !== 'done').slice(0, 5);
  const activeProjects = projects.filter((p) => p.status !== 'archived').slice(0, 4);
  const hasEntities =
    projects.length > 0 || tasks.length > 0 || ideas.length > 0 || resources.length > 0;

  const recentCanvases = [...allCanvases]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 6);

  const favoriteCanvases = allCanvases.filter((c) => c.isFavorite);

  const handleOpenCanvas = (canvas: { id: string; title: string }) => {
    openTab({ id: canvas.id, title: canvas.title });
    setActiveTab(canvas.id);
    navigate(`/canvas/${canvas.id}`);
  };

  const getParentTitle = (parentId: string | null) => {
    if (!parentId) return null;
    const parent = allCanvases.find((c) => c.id === parentId);
    return parent ? parent.title : null;
  };

  const formatRelativeTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-6 space-y-10 animate-fade-in select-none">
      {/* Quiet Welcome Header */}
      <div className="space-y-3">
        <h1 className="text-2xl font-medium tracking-tight text-content-primary">
          Workspace
        </h1>
        <p className="text-xs text-content-secondary max-w-lg leading-relaxed">
          A quiet, visual environment for non-linear thoughts, codebases, and systems.
        </p>

        {/* Primary Actions */}
        <div className="flex items-center gap-2.5 pt-2">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => openModal('quick-create', { type: 'canvas' })}
          >
            <span>New Canvas</span>
          </Button>

          <Button
            variant="default"
            size="sm"
            leftIcon={<Search className="h-3.5 w-3.5 text-content-muted" />}
            onClick={() => openModal('search')}
          >
            <span>Search (Ctrl+K)</span>
          </Button>
        </div>
      </div>

      {/* Favorites Quick Access (if any exist) */}
      {favoriteCanvases.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted flex items-center gap-1.5">
            <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
            <span>Favorites</span>
          </h2>

          <div className="flex flex-wrap gap-2">
            {favoriteCanvases.map((canvas) => (
              <button
                key={canvas.id}
                onClick={() => handleOpenCanvas(canvas)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-line-subtle bg-panel hover:bg-surface hover:border-line-strong text-xs text-content-primary transition-colors shadow-subtle"
              >
                <Folder className="h-3.5 w-3.5 text-amber-500" />
                <span>{canvas.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Continue Working / Recent Canvases */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-1 border-b border-line-subtle">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted flex items-center gap-1.5">
            <Clock className="h-3 w-3" />
            <span>Continue Working</span>
          </h2>
          <span className="text-[11px] text-content-muted">
            {allCanvases.length} total {allCanvases.length === 1 ? 'canvas' : 'canvases'}
          </span>
        </div>

        {recentCanvases.length === 0 ? (
          <div className="py-12 text-center rounded-lg border border-dashed border-line-subtle text-xs text-content-muted">
            <p>No canvases yet.</p>
            <button
              onClick={() => openModal('quick-create', { type: 'canvas' })}
              className="mt-2 text-accent hover:underline text-xs"
            >
              + Create your first canvas
            </button>
          </div>
        ) : (
          <div className="divide-y divide-line-subtle rounded-lg border border-line-subtle bg-panel shadow-subtle overflow-hidden">
            {recentCanvases.map((canvas) => {
              const parentTitle = getParentTitle(canvas.parentId);

              return (
                <div
                  key={canvas.id}
                  onClick={() => handleOpenCanvas(canvas)}
                  className="group flex items-center justify-between px-4 py-3 hover:bg-surface cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Folder className="h-4 w-4 shrink-0 text-amber-500/90 group-hover:text-amber-500" />
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-content-primary truncate">
                          {canvas.title}
                        </span>
                        {parentTitle && (
                          <span className="text-[10px] text-content-muted font-mono truncate">
                            in {parentTitle}
                          </span>
                        )}
                      </div>
                      {canvas.description && (
                        <span className="text-[11px] text-content-secondary truncate">
                          {canvas.description}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className="text-[11px] text-content-muted font-mono">
                      {formatRelativeTime(canvas.updatedAt)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-content-muted group-hover:text-content-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Workspace Entities Overview (only shown when entities exist) */}
      {hasEntities && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-line-subtle">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
              Workspace Entities
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-content-muted font-mono">
              <span>{projects.length} projects</span>
              <span>{tasks.length} tasks</span>
              <span>{ideas.length} ideas</span>
              <span>{resources.length} resources</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeProjects.length > 0 && (
              <div className="rounded-lg border border-line-subtle bg-panel p-3.5 space-y-2 shadow-subtle">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                  <FolderKanban className="h-3.5 w-3.5 text-accent" />
                  <span>Projects</span>
                </div>
                <div className="divide-y divide-line-subtle/60">
                  {activeProjects.map((proj) => (
                    <button
                      key={proj.id}
                      onClick={() => {
                        const target = allCanvases.find((c) => c.id === proj.canvasId);
                        if (target) handleOpenCanvas(target);
                        selectEntity({ type: 'project', id: proj.id });
                      }}
                      className="w-full flex items-center justify-between py-1.5 text-left text-xs text-content-primary hover:text-accent transition-colors"
                    >
                      <span className="truncate">{proj.title}</span>
                      <span className="text-[10px] font-mono text-content-muted capitalize shrink-0 ml-2">
                        {proj.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {pendingTasks.length > 0 && (
              <div className="rounded-lg border border-line-subtle bg-panel p-3.5 space-y-2 shadow-subtle">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                  <CheckSquare className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Pending Tasks</span>
                </div>
                <div className="divide-y divide-line-subtle/60">
                  {pendingTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between py-1.5 text-xs"
                    >
                      <button
                        onClick={() => taskRepository.toggleStatus(task.id)}
                        className="flex items-center gap-2 min-w-0 flex-1 text-left text-content-primary hover:text-accent transition-colors"
                      >
                        <Square className="h-3.5 w-3.5 text-content-muted shrink-0" />
                        <span className="truncate">{task.title}</span>
                      </button>
                      <span className="text-[10px] font-mono text-content-muted capitalize shrink-0 ml-2">
                        {task.priority}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {ideas.length > 0 && (
              <div className="rounded-lg border border-line-subtle bg-panel p-3.5 space-y-2 shadow-subtle">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  <span>Recent Ideas</span>
                </div>
                <div className="divide-y divide-line-subtle/60">
                  {ideas.slice(0, 4).map((idea) => (
                    <button
                      key={idea.id}
                      onClick={() => {
                        const target = allCanvases.find((c) => c.id === idea.canvasId);
                        if (target) handleOpenCanvas(target);
                        selectEntity({ type: 'idea', id: idea.id });
                      }}
                      className="w-full flex items-center justify-between py-1.5 text-left text-xs text-content-primary hover:text-accent transition-colors"
                    >
                      <span className="truncate">{idea.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {resources.length > 0 && (
              <div className="rounded-lg border border-line-subtle bg-panel p-3.5 space-y-2 shadow-subtle">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                  <Bookmark className="h-3.5 w-3.5 text-blue-500" />
                  <span>Resources</span>
                </div>
                <div className="divide-y divide-line-subtle/60">
                  {resources.slice(0, 4).map((res) => (
                    <button
                      key={res.id}
                      onClick={() => {
                        const target = allCanvases.find((c) => c.id === res.canvasId);
                        if (target) handleOpenCanvas(target);
                        selectEntity({ type: 'resource', id: res.id });
                      }}
                      className="w-full flex items-center justify-between py-1.5 text-left text-xs text-content-primary hover:text-accent transition-colors"
                    >
                      <span className="truncate">{res.title}</span>
                      <span className="text-[10px] font-mono text-content-muted capitalize shrink-0 ml-2">
                        {res.type}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
