import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { StatCard } from './StatCard';
import { RecentCanvasesCard } from './RecentCanvasesCard';
import { ActiveProjectsCard } from './ActiveProjectsCard';
import { DueTasksCard } from './DueTasksCard';
import { QuickCaptureCard } from './QuickCaptureCard';
import {
  Layers,
  FolderGit2,
  CheckSquare,
  Lightbulb,
  Compass,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  // Live reactive IndexedDB queries
  const canvases = useLiveQuery(() => db.canvases.toArray(), []) || [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) || [];
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) || [];
  const ideas = useLiveQuery(() => db.ideas.toArray(), []) || [];
  const resources = useLiveQuery(() => db.resources.toArray(), []) || [];

  // Metrics
  const activeProjects = projects.filter((p) => p.status === 'active' || p.status === 'planning');
  const pendingTasks = tasks.filter((t) => t.status !== 'done');
  const recentCanvases = [...canvases]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-space-800/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
            <span>Welcome to Your Universe</span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rhea-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rhea-500"></span>
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Organise non-linear programming projects, exploratory ideas, and technology learning.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-400 bg-white dark:bg-space-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-space-800 shadow-sm">
          <Compass className="h-3.5 w-3.5 text-stellar-500" />
          <span>Local-First Workspace</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Canvases"
          value={canvases.length}
          subtitle="Hierarchical workspaces"
          icon={<Layers className="h-5 w-5" />}
          color="#6366f1"
        />
        <StatCard
          title="Active Projects"
          value={activeProjects.length}
          subtitle={`${projects.length} total projects`}
          icon={<FolderGit2 className="h-5 w-5" />}
          color="#0ea5e9"
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasks.length}
          subtitle={`${tasks.filter((t) => t.status === 'done').length} completed`}
          icon={<CheckSquare className="h-5 w-5" />}
          color="#10b981"
        />
        <StatCard
          title="Ideas & Sparks"
          value={ideas.length}
          subtitle={`${resources.length} resources saved`}
          icon={<Lightbulb className="h-5 w-5" />}
          color="#f59e0b"
        />
      </div>

      {/* Quick Capture Bar */}
      <QuickCaptureCard />

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Recent Canvases */}
        <div className="lg:col-span-1">
          <RecentCanvasesCard canvases={recentCanvases} />
        </div>

        {/* Center column: Active Projects */}
        <div className="lg:col-span-1">
          <ActiveProjectsCard projects={activeProjects.slice(0, 4)} tasks={tasks} />
        </div>

        {/* Right column: Due Tasks */}
        <div className="lg:col-span-1">
          <DueTasksCard tasks={pendingTasks.slice(0, 5)} />
        </div>
      </div>
    </div>
  );
};
